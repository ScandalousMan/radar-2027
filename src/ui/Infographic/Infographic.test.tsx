import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { InfographicSchema, type PublishedInfographic } from '@/core/dataset';
import { fr, norm, renderWithIntl } from '@/lib/test-utils';
import * as F from './fixture';
import { Infographic } from './Infographic';

const L = fr.ui.infographic;
const draw = (infographic: PublishedInfographic) => {
  const { container } = renderWithIntl(<Infographic infographic={infographic} sources={F.SOURCES} />);
  return { container, scene: container.querySelector<HTMLElement>('figure > [aria-hidden]')!, text: norm(container.textContent!) };
};
const cells = () => screen.getAllByRole('row').slice(1).map((row) => norm(row.textContent!));

describe('cadre commun', () => {
  it.each(Object.entries(F.ALL))('%s : données valides, titre, phrase équivalente, scène masquée', (_, infographic) => {
    expect(InfographicSchema.safeParse(infographic).error).toBeUndefined();
    const { container, scene } = draw(infographic);
    expect(screen.getByRole('figure')).toBeInTheDocument();
    expect(container.querySelector('figcaption')).toHaveTextContent(infographic.title);
    expect(screen.getByText(norm(infographic.textEquivalent)).closest('[aria-hidden]')).toBeNull();
    expect(scene).toHaveAttribute('aria-hidden', 'true');
    expect(scene.querySelector('svg')).not.toBeNull();
  });

  it('source : périmètre, année, organisme, document et pages réunies', () => {
    expect(draw(F.FLUX).text).toContain('Données fictives, commune inventée, 2025. Source : Commune fictive, Bilan annuel (document fictif), p. 8 et 9.');
  });

  it('plusieurs documents, dont les termes d’un calcul', () => {
    const { text } = draw(F.EVOLUTION);
    expect(text).toContain('Commune fictive, Bilan annuel (document fictif), p. 8 ; Observatoire fictif, Comptes (document fictif), p. 2.');
  });

  it('valeur calculée : ses termes donnent la source', () => {
    const term = (value: number, source: string) => ({ value, unit: 'GWh', source, page: '3' });
    const origin = { object: 'ville' as const, label: 'part', value: { value: 60, unit: '%', computed: { op: 'part' as const, round: 0, terms: [term(6, 'comptes'), term(10, 'comptes')] } } };
    expect(draw({ ...F.FLUX, scenes: [{ ...F.FLUX.scenes[0]!, origins: [origin] }] }).text).toContain('Observatoire fictif, Comptes (document fictif), p. 3');
  });

  it('scène sans chiffre : ni tableau ni document inventé', () => {
    const { text } = draw(F.AVANT_APRES);
    expect(screen.queryByRole('table')).toBeNull();
    expect(text).toContain('commune inventée, 2025.');
    expect(text).not.toContain('Source');
  });

  it('tableau des chiffres pour les lecteurs d’écran', () => {
    draw(F.FLUX);
    expect(screen.getByRole('table', { name: L.tableCaption })).toBeInTheDocument();
    expect(cells()).toEqual(['nucléaire60 %', 'renouvelables30 %', 'gaz et autres10 %', 'consommés en un an12,5 GWh']);
  });

  it('options ouvertes : lues par tous, même contour en pointillé', () => {
    draw(F.OPTIONS);
    const items = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(items.map((i) => norm(i.textContent!))).toEqual(F.OPTIONS.openOptions.options.map((o) => o.label));
    expect(new Set(items.map((i) => i.className)).size).toBe(1);
    expect(items[0]).toHaveClass('border-dashed');
  });

  it('deux formes dans l’ordre', () => {
    const { scene } = draw(F.DEUX_FORMES);
    expect(scene.querySelector('[data-object] ~ [data-step], hr')).not.toBeNull();
    expect(cells()).toHaveLength(3);
  });
});

describe('flux', () => {
  const thickness = (scene: HTMLElement) => [...scene.querySelectorAll('[data-thickness]')].map((p) => Number(p.getAttribute('data-thickness')));
  it('un ruban par origine, d’une épaisseur qui suit la valeur', () => {
    const [a, b, c] = thickness(draw(F.FLUX).scene) as [number, number, number];
    expect(a / b).toBeCloseTo(2);
    expect(a / c).toBeCloseTo(6);
  });
});

describe('parcours', () => {
  it('même échelle partout, durée proposée encadrée une fois par ligne', () => {
    const { scene, text } = draw(F.PARCOURS);
    const lines = [...scene.querySelectorAll('ol')];
    expect(lines.map((l) => l.children.length)).toEqual([10, 10, 10]);
    for (const l of lines) expect([...l.querySelectorAll('[data-proposed]')].map((p) => p.textContent)).toEqual(['5']);
    const filled = lines.map((l) => [...l.children].reduce((n, p) => n + Number(p.getAttribute('data-filled')), 0));
    expect(filled).toEqual([0.25, 5, 10]);
    expect(text).toContain('Une page de calendrier représente 1 an.');
    expect(text).toContain('Durée proposée par la question : 5 ans');
  });
});

describe('mécanisme', () => {
  it('étapes dans l’ordre, une flèche entre deux', () => {
    const { scene } = draw(F.MECANISME);
    expect([...scene.querySelectorAll('[data-step] p')].map((p) => p.textContent)).toEqual(F.MECANISME.scenes[0]!.steps.map((s) => s.text));
    expect(scene.querySelectorAll('svg.rotate-90')).toHaveLength(2);
  });
});

describe('avant et après', () => {
  it('mêmes objets des deux côtés, seule la différence encadrée et écrite', () => {
    const { scene } = draw(F.AVANT_APRES);
    const [before, after] = [...scene.querySelectorAll('section')] as [HTMLElement, HTMLElement];
    const objects = (el: HTMLElement) => [...el.querySelectorAll('svg')].map((s) => s.innerHTML);
    expect(objects(before)).toEqual(objects(after));
    expect(before.querySelector('[data-changed]')).toBeNull();
    const changed = [...after.querySelectorAll('[data-changed]')];
    expect(changed).toHaveLength(1);
    expect(changed[0]).toHaveTextContent(`${L.changed}Aides socialesPossible`);
  });
});

describe('quantités', () => {
  const objects = (scene: HTMLElement) => [...scene.querySelectorAll('li')].map((g) => [...g.querySelectorAll('[data-object]')].reduce((n, o) => n + Number(o.getAttribute('data-object')), 0));
  it('nombre d’objets calculé, valeur d’un objet écrite', () => {
    const { scene, text } = draw(F.QUANTITES);
    expect(objects(scene)).toEqual([1, 10.5]);
    expect(text).toContain('Une pièce représente 4 €.');
  });
  it('sept pays, chacun avec son chiffre', () => {
    const { scene } = draw(F.SEPT_PAYS);
    expect(objects(scene).map((n) => Math.round(n * 5))).toEqual([57, 49, 48, 45, 51, 54, 43]);
    expect(cells()).toHaveLength(7);
  });
  it('pays sans donnée nommés, pour tous', () => {
    draw(F.PAYS_SANS_DONNEE);
    expect(screen.getByText('Sans donnée : Belgique et Pays-Bas.').closest('[aria-hidden]')).toBeNull();
  });
});

describe('évolution', () => {
  it('dates dans l’ordre, objectif de la loi encadré, raison de la période', () => {
    const { scene, text } = draw(F.EVOLUTION);
    expect([...scene.querySelectorAll('li')].map((l) => l.querySelector('p')!.textContent)).toEqual(['1990', '2010', '2025', '2030']);
    expect(scene.querySelectorAll('[data-legal]')).toHaveLength(1);
    expect(text).toContain('Depuis 1990, première année disponible.');
  });
  it('objectif facultatif', () => {
    expect(draw({ ...F.EVOLUTION, scenes: [{ ...F.EVOLUTION.scenes[0]!, legalTarget: undefined }] }).scene.querySelector('[data-legal]')).toBeNull();
  });
});
