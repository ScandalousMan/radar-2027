import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { fr, norm, renderWithIntl } from '@/lib/test-utils';
import { ExemplarityPanel, type ExemplarityPanelProps } from './ExemplarityPanel';
import { candidat, CONDAMNATION, PROCEDURE, REQUIREMENTS, SOUTIEN } from './fixtures';

const m = fr.ui.exemplarityPanel;
const show = (props: Partial<ExemplarityPanelProps> = {}) => renderWithIntl(<ExemplarityPanel mode="results" candidates={[candidat('A')]} requirements={[]} blockUnanswered {...props} />);
const text = () => norm(document.body.textContent!);

describe('ExemplarityPanel', () => {
  it.each(['results', 'sheet'] as const)('%s : titre et phrase hors score toujours présents', (mode) => {
    show({ mode });
    expect(screen.getByRole('heading', { level: 2, name: 'Exemplarité' })).toBeInTheDocument();
    expect(text()).toContain("Cette rubrique n’entre pas dans le calcul de proximité à un candidat.");
  });

  it.each(['results', 'sheet'] as const)('%s : aucun fait, phrase datée, sans exigence répétée ni pli', (mode) => {
    show({ mode, candidates: [candidat('A', [], [[], []])], requirements: REQUIREMENTS, blockUnanswered: false });
    expect(text()).toContain('Aucun fait judiciaire relevé à la date du 12/01/2027.');
    expect(document.querySelector('details')).toBeNull();
    expect(text()).not.toContain('Vous avez jugé');
  });

  it('toute procédure en cours porte la présomption d’innocence, dans les faits et sous chaque exigence (SC-004)', () => {
    show({ candidates: [candidat('A', [CONDAMNATION, PROCEDURE, SOUTIEN], [[PROCEDURE.id], [CONDAMNATION.id]])], requirements: REQUIREMENTS, blockUnanswered: false });
    const mention = 'Présumé innocent : aucune condamnation définitive.';
    for (const id of [PROCEDURE.id]) {
      expect(norm(document.querySelector(`[data-element="${id}"]`)!.textContent!)).toContain(mention);
      expect(norm(document.querySelector(`[data-match="${id}"]`)!.textContent!)).toContain(mention);
    }
    for (const id of [CONDAMNATION.id, SOUTIEN.id]) expect(norm(document.querySelector(`[data-element="${id}"]`)!.textContent!)).not.toContain('innocent');
    expect(norm(document.querySelector(`[data-match="${CONDAMNATION.id}"]`)!.textContent!)).not.toContain('innocent');
  });

  it('élément : qualification, juridiction, date, stade, peine, annonce, force, source et vérification', () => {
    show({ mode: 'sheet', candidates: [candidat('A', [CONDAMNATION, PROCEDURE, SOUTIEN])] });
    const of = (id: string) => within(document.querySelector<HTMLElement>(`[data-element="${id}"]`)!);
    const textOf = (id: string) => norm(document.querySelector(`[data-element="${id}"]`)!.textContent!);
    expect(textOf(CONDAMNATION.id)).toMatch(/qualification fictive de la décision.*évidence forte.*Stade : Condamnation définitive.*Juridiction : Juridiction fictive.*Date : 14\/05\/2026.*Peine : peine fictive.*décision de justice.*Vérifié le 12\/01\/2027/);
    expect(of(CONDAMNATION.id).getByRole('link', { name: /Décision fictive/ })).toHaveAttribute('href', CONDAMNATION.sources[0]!.url);
    expect(textOf(PROCEDURE.id)).toMatch(/évidence faible.*Enquête annoncée officiellement.*Annonce officielle : par le parquet, le 14\/05\/2026/);
    expect(textOf(SOUTIEN.id)).toMatch(/évidence faible.*Propos du candidat, le 02\/09\/2026.*Citation fictive de soutien\..*Personne soutenue : Personne fictive.*Condamnation de cette personne : qualification fictive, Juridiction fictive, 04\/03\/2025/);
    for (const [i, h] of ['Condamnation définitive', 'Procédure en cours', 'Soutien public à une personne condamnée'].entries()) expect(screen.getAllByRole('heading', { level: 4 })[i]).toHaveTextContent(h);
  });

  it('exigences : intensité, principe, correspondances ou « aucun fait relevé pour ce critère »', () => {
    show({ mode: 'sheet', candidates: [candidat('A', [CONDAMNATION], [[CONDAMNATION.id], []])], requirements: REQUIREMENTS, blockUnanswered: false });
    const of = (i: number) => norm(document.querySelector(`[data-requirement="${i}"]`)!.textContent!);
    expect(of(0)).toMatch(/^Vous avez jugé très important : le premier principe fictif\.Condamnation définitive : qualification fictive de la décision, 14\/05\/2026\.$/);
    expect(of(1)).toBe('Vous avez jugé important : le second principe fictif.Aucun fait relevé pour ce critère.');
  });

  it('bloc non répondu : faits seuls, invitation et bouton ; bloc répondu : modification', async () => {
    const onAnswerBlock = vi.fn();
    const { unmount } = show({ candidates: [candidat('A', [CONDAMNATION])], onAnswerBlock });
    expect(document.querySelector('[data-requirement]')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: m.answer }));
    expect(onAnswerBlock).toHaveBeenCalledOnce();
    unmount();
    show({ blockUnanswered: false, onAnswerBlock });
    expect(screen.getByRole('button', { name: m.edit })).toBeInTheDocument();
    expect(text()).toContain(norm(m.noRequirement));
  });

  it('sans onAnswerBlock (ancien lien) : aucun bouton, faits annoncés comme actuels', () => {
    show({ currentFacts: true });
    expect(screen.queryByRole('button')).toBeNull();
    expect(text()).toContain(norm(m.currentFacts));
  });

  it('résultats : ordre reçu, noms seuls dans les plis, aucun compte affiché', () => {
    show({ candidates: [candidat('A', [CONDAMNATION, PROCEDURE]), candidat('B'), candidat('C', [SOUTIEN])] });
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(['Candidat A', 'Candidat B', 'Candidat C']);
    expect([...document.querySelectorAll('summary')].map((s) => s.textContent)).toEqual(['Candidat A', 'Candidat C']);
    for (const d of document.querySelectorAll('details')) expect(d.open).toBe(false);
    // Hors dates, qualifications et identifiants : aucun nombre, donc ni total ni note.
    expect(text().replace(/\d{2}\/\d{2}\/\d{4}/g, '')).not.toMatch(/\d/);
  });

  it('chaînes : ni éloge ni reproche', () => {
    const strings: string[] = [];
    const visit = (v: unknown) => (typeof v === 'string' ? strings.push(v) : Object.values(v as object).forEach(visit));
    [m, fr.questionnaire.exemplarity, fr.methodology.exemplarity].forEach(visit);
    expect(strings.length).toBeGreaterThan(60);
    for (const s of strings) expect(s).not.toMatch(/exemplaire|irréprochable|intègre|honnête|propre\b|scandale|sulfureu|soupçon|suspect|mis en cause|douteu|grave|hélas|bravo|coupable|délinquant|véreu|corrompu/i);
  });
});
