import { readFileSync } from 'node:fs';
import { createTranslator } from 'next-intl';
import { describe, expect, it } from 'vitest';
import fr from '@/i18n/messages/fr.json';
import { site } from '@/lib/site';
import { buildExplanationReportUrl, buildReportUrl, type ReportedPosition } from './report';

const t = createTranslator({ locale: 'fr', messages: fr, namespace: 'feedback.report' });

const position: ReportedPosition = {
  questionId: 'travail-smic',
  statement: 'Le SMIC doit être augmenté au-delà de l’inflation & vite ?',
  candidateId: 'dupont',
  candidateName: 'Camille Dupont',
  value: 1,
  valueLabel: fr.ui.positionCard.value.plus1,
  sources: [
    { url: 'https://exemple.fr/p?a=1&b=2#c', date: '14 mars 2026' },
    { url: 'https://exemple.fr/e', date: 'mars 2026' },
  ],
  version: 6,
};

describe('buildReportUrl', () => {
  it('formulaire GitHub : modèle, titre et champs préremplis', () => {
    const url = new URL(buildReportUrl(position, t).github);
    expect(url.origin + url.pathname).toBe(`${site.repoUrl}/issues/new`);
    expect(url.hash).toBe('');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      template: 'signalement-position.yml',
      title: '[Signalement] Camille Dupont — travail-smic',
      question: 'travail-smic',
      enonce: position.statement,
      candidat: 'Camille Dupont (dupont)',
      valeur: 'Plutôt d’accord (+1)',
      source: 'https://exemple.fr/p?a=1&b=2#c — 14 mars 2026\nhttps://exemple.fr/e — mars 2026',
      version: '6',
    });
  });

  it('e-mail de secours : même contenu, correction et source à compléter', () => {
    const { email } = buildReportUrl(position, t);
    expect(email.startsWith(`mailto:${site.contactEmail}?subject=`)).toBe(true);
    const body = decodeURIComponent(email.split('&body=')[1]!);
    for (const part of [position.questionId, position.statement, 'Camille Dupont (dupont)', '(+1)', position.sources[0]!.url, '14 mars 2026', 'Correction proposée', 'Source à l’appui']) {
      expect(body).toContain(part);
    }
  });

  it('valeurs négative et nulle', () => {
    expect(new URL(buildReportUrl({ ...position, value: -2 }, t).github).searchParams.get('valeur')).toContain('(-2)');
    expect(new URL(buildReportUrl({ ...position, value: 0 }, t).github).searchParams.get('valeur')).toContain('(0)');
  });

  it('au plus 3 sources et moins de 8 000 caractères', () => {
    const sources = Array.from({ length: 12 }, (_, i) => ({ url: `https://exemple.fr/${i}/${'é'.repeat(200)}`, date: '2026' }));
    const links = buildReportUrl({ ...position, sources }, t);
    expect(new URL(links.github).searchParams.get('source')!.split('\n').length).toBeLessThanOrEqual(3);
    expect(links.github.length).toBeLessThan(8000);
    expect(links.email.length).toBeLessThan(8000);
  });

  it('aucune valeur du parcours : le lien ne dépend que des données publiées', () => {
    // Champs en trop d'une ligne de fiche (réponse, palier) : ignorés.
    const row = { ...position, answer: -2, agreement: 'opposite', rank: 4, percent: 37, priorities: ['economie'], fragment: '#1.abcdef' };
    const links = buildReportUrl(row, t);
    expect(links).toEqual(buildReportUrl(position, t));
    for (const forbidden of ['abcdef', 'opposite', 'economie']) {
      expect(links.github).not.toContain(forbidden);
      expect(links.email).not.toContain(forbidden);
    }
  });
});

describe('buildExplanationReportUrl (018)', () => {
  const explanation = { questionId: 'energie-nucleaire', statement: 'Il faut réduire la part du nucléaire.', checkedAt: '2026-12-28' };

  it('formulaire GitHub : identifiant, énoncé et date de vérification seulement', () => {
    const url = new URL(buildExplanationReportUrl(explanation, t).github);
    expect(url.origin + url.pathname).toBe(`${site.repoUrl}/issues/new`);
    expect(url.hash).toBe('');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      template: 'signalement-explication.yml',
      title: '[Signalement] Explication — energie-nucleaire',
      question: 'energie-nucleaire',
      enonce: explanation.statement,
      verification: '2026-12-28',
    });
  });

  it('e-mail : même contenu, correction et source à compléter, rien du parcours', () => {
    const { email } = buildExplanationReportUrl({ ...explanation, answer: -2, fragment: '#1.abcdef' } as typeof explanation, t);
    expect(email.startsWith(`mailto:${site.contactEmail}?subject=`)).toBe(true);
    const body = decodeURIComponent(email.split('&body=')[1]!);
    for (const part of [explanation.questionId, explanation.statement, '2026-12-28', 'Correction proposée', 'Source à l’appui']) expect(body).toContain(part);
    expect(email).toBe(buildExplanationReportUrl(explanation, t).email);
  });

  it('le formulaire a les champs préremplis', () => {
    const form = readFileSync('.github/ISSUE_TEMPLATE/signalement-explication.yml', 'utf8');
    for (const id of ['question', 'enonce', 'verification', 'correction', 'source-appui']) expect(form).toContain(`id: ${id}\n`);
  });
});
