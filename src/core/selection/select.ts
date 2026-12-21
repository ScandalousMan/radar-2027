// Sélection déterministe des questions (FR-018 → FR-027).
// Ne reçoit aucune réponse : même triplet (version, mode, sujets) ⇒ même liste, partout.
import { priorityIndicesOf, type BankVersion } from '../bank';
import { MODES, QUOTA_FLOOR, SHORT_PER_THEME, StateError, TARGET_COUNT, type Mode } from '../types';
import { byCoverage, byDiscriminant, fillQuotas, rotationOrder } from './fill';
import { fillCommon } from './fill-common';
import { fillQuotasBySubject } from './fill-subject';
import { roundRobin } from './order';
import { computeQuotas } from './quotas';
import type { Selection } from './types';

export function selectQuestions(bank: BankVersion, mode: Mode, priorities: readonly string[]): Selection {
  if (!MODES.includes(mode)) throw new StateError('bad-mode', String(mode));
  const priorityIndices = priorityIndicesOf(bank, priorities);
  // Règles 4 (013) : en mode court, même liste pour tous, `SHORT_PER_THEME` questions par thème. Les
  // sujets n'entrent pas dans le remplissage ; ils ne changent que l'ordre et la pondération du score.
  // Règles 5 (011) : exactement les règles 4, plus le bloc d'Exemplarité, indépendant du mode et des sujets.
  const exemplarity = bank.exemplarity.questions;
  if (bank.selectionRules >= 4 && mode === 'short') {
    const quotas = bank.themes.map(() => SHORT_PER_THEME);
    const picked = fillCommon(bank, SHORT_PER_THEME);
    return { mode, priorityIndices, quotas, items: roundRobin(picked, rotationOrder(bank.themes.length, priorityIndices)), exemplarity };
  }
  const quotas = computeQuotas(bank, mode, priorityIndices);
  // Règles versionnées avec la donnée (007 R1, 009 R1) : 1 = 003 inchangées, 2 = par enjeu et par
  // ancrage, 3 = idem avec la couverture comme premier critère de préférence dans un thème,
  // 4 et 5 = idem en mode complet.
  const target = TARGET_COUNT[mode];
  const picked =
    bank.selectionRules >= 3
      ? fillQuotasBySubject(bank, quotas, priorityIndices, target, byCoverage, QUOTA_FLOOR[mode])
      : bank.selectionRules === 2
        ? fillQuotasBySubject(bank, quotas, priorityIndices, target, byDiscriminant)
        : fillQuotas(bank, quotas, priorityIndices, target);
  const items = roundRobin(picked, rotationOrder(bank.themes.length, priorityIndices));
  return { mode, priorityIndices, quotas, items, exemplarity };
}
