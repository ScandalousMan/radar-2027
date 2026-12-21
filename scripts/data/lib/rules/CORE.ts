// CORE (spec 010, FR-006, FR-009) : banque cœur `data/corpus/banque-coeur.yaml`.
// Ne s'exécute que si le fichier existe.
// Erreurs : question inconnue ou non active, inscrite deux fois, enjeu partagé, sortie sans motif
// (ou motif sans date), thème sous le minimum, taille hors bornes ; rapport
// `data/reports/banque-coeur.json` absent ou différent du calcul (rapport périmé : `pnpm data:core report`).
// L'atteinte de l'objectif de couverture n'est jamais une erreur (mesure d'avancement).
import { checkCoreBank, computeCoreReport, DEFAULT_CORE_PARAMS, serializeCoreReport, type CoreParams } from '../core-bank';
import { violation, type Rule, type RuleContext, type Violation } from './types';

const CODE = 'CORE';

export function runCore(ctx: RuleContext, params: CoreParams = DEFAULT_CORE_PARAMS): Violation[] {
  const entries = ctx.corpus.coreBank;
  if (!entries) return [];
  const out = checkCoreBank(ctx.corpus, entries, params).map((i) => violation(CODE, i.kind, i.id, i.message));
  const expected = serializeCoreReport(computeCoreReport(ctx.corpus, ctx.research));
  if (ctx.coreReport === undefined) out.push(violation(CODE, 'file', 'banque-coeur.json', 'rapport de la banque cœur absent : lancer pnpm data:core report'));
  else if (ctx.coreReport !== expected) out.push(violation(CODE, 'file', 'banque-coeur.json', 'rapport de la banque cœur périmé : lancer pnpm data:core report'));
  return out;
}

export const CORE: Rule = { code: CODE, run: (ctx) => runCore(ctx) };
