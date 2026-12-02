// @vitest-environment node
// Audit exhaustif des critères de succès de 007 (SC-001 à SC-004, R8) sur la dernière version
// publiée en règles 2, épinglé sur la v4 (009 T004) pour rester valide après la v5 en règles 3 :
// les 12 444 combinaisons de 3 à 5 thèmes prioritaires parmi 18, dans les deux modes.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { bankFromDataset, type BankVersion } from '../bank';
import type { MainDataset } from '../dataset';
import { QUOTA_FLOOR, TARGET_COUNT, type Mode } from '../types';
import { computeQuotas } from './quotas';
import { rankedCandidates } from './coverage-audit';
import { selectQuestions } from './select';

const ROOT = process.cwd();

/** Dernière version publiée en règles 2 (007). */
const RULES2_VERSION = 4;

function loadVersion(v: number): BankVersion | null {
  const file = path.join(ROOT, `public/data/versions/${v}/main.json`);
  if (!existsSync(file)) return null;
  return bankFromDataset(JSON.parse(readFileSync(file, 'utf8')) as MainDataset);
}

function* combinations(n: number, sizes: readonly number[]): Generator<number[]> {
  for (const k of sizes) {
    const pick: number[] = [];
    function* rec(start: number): Generator<number[]> {
      if (pick.length === k) {
        yield [...pick];
        return;
      }
      for (let i = start; i < n; i++) {
        pick.push(i);
        yield* rec(i + 1);
        pick.pop();
      }
    }
    yield* rec(0);
  }
}

const bank = loadVersion(RULES2_VERSION);

describe.skipIf(bank === null)('audit exhaustif des règles 2 (SC-001 à SC-004)', () => {
  // ~2 s seul, mais dépasse les 5 s par défaut sous la charge parallèle de pnpm verify.
  it('12 444 combinaisons × 2 modes', { timeout: 120_000 }, () => {
    const b = bank!;
    expect(b.selectionRules).toBe(2);
    expect(b.themes).toHaveLength(18);
    let combos = 0;
    for (const prio of combinations(b.themes.length, [3, 4, 5])) {
      combos++;
      const ids = prio.map((i) => b.themes[i]!.id);
      for (const mode of ['full', 'short'] as Mode[]) {
        const s = selectQuestions(b, mode, ids);
        const tag = `${mode} ${ids.join('+')}`;
        // SC-004
        if (s.items.length !== TARGET_COUNT[mode]) throw new Error(`${tag} : ${s.items.length} questions`);
        // SC-001
        if (new Set(s.items.map((i) => i.question.subject)).size !== s.items.length) throw new Error(`${tag} : enjeu en double`);
        const anchored = b.themes.map((t) => s.items.filter((i) => i.anchorThemeIndex === t.index).length);
        // SC-002
        for (const t of b.themes) if (anchored[t.index]! < QUOTA_FLOOR[mode]) throw new Error(`${tag} : ${t.id} a ${anchored[t.index]} question(s) ancrée(s)`);
        // SC-003 : aucun thème au-dessus de son quota de plus d'une question, sauf si un autre n'a pas atteint le sien.
        const quotas = computeQuotas(b, mode, s.priorityIndices);
        const shortfall = b.themes.some((t) => anchored[t.index]! < quotas[t.index]!);
        if (!shortfall) for (const t of b.themes) if (anchored[t.index]! > quotas[t.index]! + 1) throw new Error(`${tag} : ${t.id} dépasse son quota`);
      }
    }
    expect(combos).toBe(12444);
  });
});

// 009 T044 : audit exhaustif de la dernière version en règles 3 (v5). Garanties de 007 (SC-003 de
// 009) sur les 12 444 combinaisons, et candidats classés pour un répondant qui répond à tout
// égaux aux chiffres exacts du rapport de couverture publié. L'atteinte de SC-001/SC-002 est
// constatée par le rapport et arbitrée par adrien (T042), jamais testée ici.
const RULES3_VERSION = 5;
const bank3 = loadVersion(RULES3_VERSION);
const reportFile = path.join(ROOT, `data/reports/couverture-v${RULES3_VERSION}.json`);

interface CoverageReportJson {
  ranked: {
    short: { min: number; median: number; max: number };
    full: { min: number; median: number; max: number };
    byTriple: { priorities: string[]; short: number; full: number }[];
  };
}

function stats(values: number[]) {
  const s = [...values].sort((a, b) => a - b);
  const mid = (s.length - 1) / 2;
  return { min: s[0]!, median: (s[Math.floor(mid)]! + s[Math.ceil(mid)]!) / 2, max: s.at(-1)! };
}

describe.skipIf(bank3 === null || !existsSync(reportFile))('audit exhaustif des règles 3 (v5)', () => {
  it('12 444 combinaisons × 2 modes : garanties de 007 et candidats classés du rapport', { timeout: 180_000 }, () => {
    const b = bank3!;
    const report = JSON.parse(readFileSync(reportFile, 'utf8')) as CoverageReportJson;
    expect(b.selectionRules).toBe(3);
    const values: Record<Mode, number[]> = { short: [], full: [] };
    const byTriple: CoverageReportJson['ranked']['byTriple'] = [];
    const subjects = new Set(b.questions.map((q) => q.subject)).size;
    const subjectsByTheme = b.themes.map((t) => new Set(b.questions.filter((q) => q.themeIndices.length === 1 && q.themeIndices[0] === t.index).map((q) => q.subject)).size);
    let combos = 0;
    for (const prio of combinations(b.themes.length, [3, 4, 5])) {
      combos++;
      const ids = prio.map((i) => b.themes[i]!.id);
      const counts = { short: 0, full: 0 };
      for (const mode of ['short', 'full'] as Mode[]) {
        const s = selectQuestions(b, mode, ids);
        const tag = `${mode} ${ids.join('+')}`;
        // Banque resserrée (~100 questions, R4) : la sélection prend au plus une question par enjeu, sans dépasser la cible ;
        // plancher = min(plancher, questions propres à un seul thème), comme la propriété de fill-subject.
        if (s.items.length !== Math.min(TARGET_COUNT[mode], subjects)) throw new Error(`${tag} : ${s.items.length} questions`);
        if (new Set(s.items.map((i) => i.question.subject)).size !== s.items.length) throw new Error(`${tag} : enjeu en double`);
        const anchored = b.themes.map((t) => s.items.filter((i) => i.anchorThemeIndex === t.index).length);
        for (const t of b.themes) if (anchored[t.index]! < Math.min(QUOTA_FLOOR[mode], subjectsByTheme[t.index]!)) throw new Error(`${tag} : ${t.id} a ${anchored[t.index]} question(s) ancrée(s)`);
        const quotas = computeQuotas(b, mode, s.priorityIndices);
        const shortfall = b.themes.some((t) => anchored[t.index]! < quotas[t.index]!);
        if (!shortfall) for (const t of b.themes) if (anchored[t.index]! > quotas[t.index]! + 1) throw new Error(`${tag} : ${t.id} dépasse son quota`);
        counts[mode] = rankedCandidates(b, s).length;
        values[mode].push(counts[mode]);
      }
      if (ids.length === 3) byTriple.push({ priorities: ids, ...counts });
    }
    expect(combos).toBe(12444);
    expect(stats(values.short)).toEqual(report.ranked.short);
    expect(stats(values.full)).toEqual(report.ranked.full);
    expect(byTriple).toEqual(report.ranked.byTriple);
    // US1 n° 3 : Économie, Immigration et Travail, mode court.
    expect(rankedCandidates(b, selectQuestions(b, 'short', ['economie', 'immigration', 'travail'])).length).toBeGreaterThanOrEqual(12);
  });
});
