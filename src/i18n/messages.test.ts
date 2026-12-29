import { describe, expect, it } from 'vitest';
import { BANDS } from '@/core/types';
import { AGREEMENT_LEVELS } from '@/lib/results/types';
import fr from './messages/fr.json';

/** Clés requises par le socle (contracts/i18n-messages.md). */
const REQUIRED_KEYS = [
  'common.siteName',
  'common.skipToContent',
  'common.appearance.toggle',
  'common.appearance.light',
  'common.appearance.dark',
  'common.footer.methodology',
  'common.footer.label',
  'common.footer.legal',
  'common.footer.privacy',
  'common.footer.contact',
  'home.title',
  'home.lead',
  'home.privacy',
  'home.cta',
  'home.ctaSoon',
  'ui.likert.stronglyDisagree',
  'ui.likert.disagree',
  'ui.likert.neutral',
  'ui.likert.agree',
  'ui.likert.stronglyAgree',
  'ui.likert.skip',
  'ui.themePicker.counter',
  'ui.themePicker.maxReached',
  'ui.themePicker.minNotReached',
  'ui.scoreBar.undefined',
  'ui.scoreBar.unavailable',
  'ui.evidence.programme',
  'ui.evidence.livrePlateforme',
  'ui.evidence.declarationVote',
  // Fonctionnalité 002 : page Méthodologie et composants PositionCard / CoverageList.
  'methodology.title',
  'methodology.description',
  'methodology.intro',
  'methodology.rules.title',
  'methodology.rules.traceability',
  'methodology.rules.review',
  'methodology.rules.draft',
  'methodology.rules.versioned',
  'methodology.evidenceLevels.title',
  'methodology.themes.title',
  'methodology.themes.axis',
  'methodology.neutrality.title',
  'methodology.inclusion.title',
  'methodology.candidates.title',
  'methodology.withdrawn.title',
  'methodology.withdrawn.item',
  'methodology.version.title',
  'methodology.version.summary',
  'methodology.noVersion',
  'methodology.report.cta',
  'methodology.license',
  'methodology.backToList',
  'ui.positionCard.value.minus2',
  'ui.positionCard.value.minus1',
  'ui.positionCard.value.zero',
  'ui.positionCard.value.plus1',
  'ui.positionCard.value.plus2',
  'ui.positionCard.old',
  'ui.positionCard.quoteLabel',
  'ui.positionCard.justificationLabel',
  'ui.positionCard.sources',
  'ui.positionCard.publishedOn.day',
  'ui.positionCard.publishedOn.month',
  'ui.positionCard.publishedOn.year',
  'ui.positionCard.accessedOn',
  'ui.positionCard.report',
  'ui.positionCard.scaleLabel',
  'ui.coverageList.coverage',
  'ui.coverageList.coverageLabel',
  'ui.coverageList.status.declared',
  'ui.coverageList.viewPositions',
  // Fonctionnalité 004 : parcours questionnaire (contracts/i18n-messages.md).
  'home.resume.title',
  'home.resume.summary',
  'home.resume.versionChanged',
  'questionnaire.title',
  'questionnaire.loading',
  'questionnaire.noVersion',
  'questionnaire.loadError',
  'questionnaire.retry',
  'questionnaire.themes.title',
  'questionnaire.themes.legend',
  'questionnaire.themes.explain',
  'questionnaire.mode.title',
  'questionnaire.questions.progress',
  'questionnaire.questions.hint',
  'questionnaire.questions.storageUnavailable',
  'questionnaire.confirm.change.title',
  'questionnaire.confirm.restart.title',
  'questionnaire.confirm.clear.title',
  'questionnaire.confirm.cancel',
  'questionnaire.end.title',
  'questionnaire.end.totals',
  'questionnaire.end.warning.title',
  'questionnaire.end.warning.description',
  'questionnaire.end.results',
  'ui.modeChoice.questions',
  'ui.questionCard.answerLegend',
  'ui.questionCard.priorityTheme',
  'ui.resumeCard.summary',
  'ui.notice.info',
  'ui.notice.warning',
  'ui.answerSummary.counts',
  'ui.answerSummary.unreliable',
  'results.title',
  // Fonctionnalité 005 : résultats et partage (contracts/i18n-messages.md).
  'results.meta.title',
  'results.meta.description',
  'results.loading',
  'results.header.mode',
  'results.header.cap',
  'results.header.methodology',
  'results.ranking.title',
  'results.ranking.noneTitle',
  'results.ranking.noneBody',
  'results.ranking.answerMore',
  'results.insufficient.title',
  'results.compare.title',
  'results.compare.action',
  'results.compare.limit',
  'results.compare.added',
  'results.compare.removed',
  'results.candidate.back',
  'results.candidate.themes',
  'results.candidate.questions',
  'results.candidate.skipped',
  'results.candidate.unanswered',
  'results.candidate.insufficient',
  'results.candidate.detailError',
  'results.share.title',
  'results.modify.action',
  'results.modify.confirm.title',
  'results.modify.confirm.description',
  'results.modify.confirm.confirm',
  'results.modify.confirm.cancel',
  'results.prior.warning',
  'results.prior.withdrawn',
  'results.prior.redo',
  'results.withdrawn',
  'results.empty.title',
  'results.empty.start',
  'results.invalid.title',
  'results.invalid.body',
  'results.unknownVersion.title',
  'results.unknownVersion.reload',
  'results.error.title',
  'results.error.retry',
  'ui.resultsHeader.priorities',
  'ui.rankingList.rank',
  'ui.rankingList.tied',
  'ui.rankingList.open',
  'ui.rankingList.compare',
  'ui.rankingList.compareDisabled',
  'ui.insufficientList.status',
  'ui.insufficientList.reason.positions',
  'ui.insufficientList.reason.priorities',
  'ui.insufficientList.reason.noAnswer',
  // Fonctionnalité 017 : résumé par candidat.
  'ui.subjectSummary.priorities',
  'ui.subjectSummary.most',
  'ui.subjectSummary.least',
  'ui.subjectSummary.flat',
  'ui.subjectSummary.open',
  'ui.subjectSummary.openMissing',
  'results.candidate.alsoCounts',
  'results.differences.title',
  'results.differences.intro',
  'results.differences.first',
  'results.differences.second',
  'results.differences.same',
  'results.differences.nothingShared',
  'results.differences.error',
  'results.tight.title',
  'results.tight.body',
  'results.mixed.title',
  'results.mixed.body',
  'methodology.scoring.summaryTitle',
  'methodology.scoring.summary',
  'methodology.scoring.summaryTies',
  'methodology.scoring.differencesTitle',
  'methodology.scoring.differences',
  'methodology.scoring.tightTitle',
  'methodology.scoring.tight',
  'ui.themeScoreList.priorityTheme',
  'ui.themeScoreList.priorityMark',
  'ui.themeScoreList.others',
  'ui.themeScoreList.undefined',
  'ui.themeScoreList.coverage',
  'ui.questionDetail.yourAnswer',
  'ui.questionDetail.position',
  'ui.questionDetail.unknownNote',
  'ui.questionDetail.agreement',
  'ui.questionDetail.quoteMissing',
  'ui.questionDetail.source',
  'ui.questionDetail.newTab',
  'ui.questionDetail.skipped',
  'ui.comparisonTable.global',
  'ui.comparisonTable.insufficient',
  'ui.comparisonTable.remove',
  'ui.fairnessPrompt.question',
  'ui.fairnessPrompt.yes',
  'ui.fairnessPrompt.partly',
  'ui.fairnessPrompt.no',
  'ui.fairnessPrompt.thanks',
  'ui.fairnessPrompt.comment',
  'feedback.verdict.subject',
  'ui.sharePanel.copy',
  'ui.sharePanel.copied',
  'ui.sharePanel.manualHint',
  'ui.sharePanel.native',
  'ui.sharePanel.previewTitle',
  'ui.resumeCard.completeTitle',
  'ui.resumeCard.viewResults',
  // Fonctionnalité 018 : explication d'une question.
  'ui.explanation.open',
  'ui.explanation.back',
  'ui.explanation.loading',
  'ui.explanation.error',
  'ui.explanation.situation',
  'ui.explanation.disagree',
  'ui.explanation.agree',
  'ui.explanation.openPoints',
  'ui.explanation.skip',
  'ui.explanation.sources',
  'ui.explanation.agreed',
  'ui.explanation.debated',
  'ui.explanation.checkedAt',
  'ui.explanation.page',
  'methodology.explanations.title',
  'methodology.explanations.body',
  'methodology.explanations.criteria',
  'feedback.report.explanationTitle',
  'feedback.report.checkedAt',
];

type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = ''): Array<[string, string]> {
  return Object.entries(tree).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === 'string' ? [[path, value] as [string, string]] : flatten(value, path);
  });
}

const entries = flatten(fr as Tree);
const byKey = new Map(entries);

// Espace insécable (U+00A0) ou fine insécable (U+202F) attendue devant la ponctuation haute.
const NBSP = '[  ]';
const HIGH_PUNCTUATION = /[?!:;]/g;

describe('messages fr', () => {
  it('contient toutes les clés requises par le socle, non vides', () => {
    for (const key of REQUIRED_KEYS) {
      expect(byKey.has(key), `clé manquante : ${key}`).toBe(true);
      expect(byKey.get(key)?.trim().length, `valeur vide : ${key}`).toBeGreaterThan(0);
    }
  });

  it('n’a aucune valeur vide', () => {
    for (const [key, value] of entries) {
      expect(value.trim().length, `valeur vide : ${key}`).toBeGreaterThan(0);
    }
  });

  it('respecte la typographie française (insécable devant ? ! : ;)', () => {
    for (const [key, value] of entries) {
      for (const match of value.matchAll(HIGH_PUNCTUATION)) {
        const index = match.index ?? 0;
        const previous = value[index - 1] ?? '';
        const isAfterSpace = previous === ' ';
        const isAfterNbsp = new RegExp(`^${NBSP}$`).test(previous);
        expect(isAfterSpace, `${key} : espace sécable devant « ${match[0]} »`).toBe(false);
        if (index > 0 && !/[\w\d)}]/.test(previous)) {
          expect(isAfterNbsp, `${key} : « ${match[0]} » sans insécable`).toBe(true);
        }
      }
      // Une ponctuation haute précédée d'un caractère (ex. « vous ? ») doit avoir l'insécable.
      expect(value, `${key} : ponctuation haute collée ou mal espacée`).not.toMatch(
        new RegExp(`[A-Za-zÀ-ÿ][?!;]|[A-Za-zÀ-ÿ]:\\s`),
      );
    }
  });

  it('utilise les guillemets français et l’apostrophe typographique (sûre pour ICU)', () => {
    for (const [key, value] of entries) {
      expect(value, `${key} : guillemet droit`).not.toMatch(/"/);
      expect(value, `${key} : apostrophe droite (ambiguë en ICU MessageFormat)`).not.toMatch(/'/);
    }
  });
});

// Fonctionnalité 005 : listes fermées de libellés qualifiant la relation au candidat (FR-003,
// FR-015, FR-040) et retrait de la page de garde de la 004.
describe('messages fr — listes fermées de la 005', () => {
  it('results.band : exactement les valeurs de Band', () => {
    expect(Object.keys(fr.results.band).sort()).toEqual(BANDS.map((b) => b.band).sort());
  });

  it('results.agreement : exactement les valeurs d’AgreementLevel', () => {
    expect(Object.keys(fr.results.agreement).sort()).toEqual([...AGREEMENT_LEVELS].sort());
  });

  it('aucune clé de la page de garde ne subsiste', () => {
    expect(byKey.has('results.soon')).toBe(false);
    expect(byKey.has('results.backToQuestionnaire')).toBe(false);
  });
});
