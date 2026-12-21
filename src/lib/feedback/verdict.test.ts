import { createTranslator } from 'next-intl';
import { describe, expect, it } from 'vitest';
import { MEASURE_STEPS } from '@/lib/measure/events';
import { site } from '@/lib/site';
import { fr } from '@/lib/test-utils';
import { verdictMailto, verdictStep, type Verdict, type VerdictTexts } from './verdict';

const t = createTranslator({ locale: 'fr', messages: fr, namespace: 'feedback.verdict' }) as unknown as VerdictTexts;

describe('verdict (012)', () => {
  it('chaque verdict a son étape dans le catalogue de mesure', () => {
    for (const verdict of ['oui', 'en-partie', 'non'] satisfies Verdict[]) {
      expect(MEASURE_STEPS).toContain(verdictStep(verdict));
    }
  });

  it.each([
    ['short', 'court'],
    ['full', 'complet'],
  ] as const)('e-mail en mode %s : objet seul, sans corps', (mode, word) => {
    const url = new URL(verdictMailto({ label: 'En partie', mode, version: 6 }, t));
    expect(url.pathname).toBe(site.contactEmail);
    expect([...url.searchParams.keys()]).toEqual(['subject']);
    expect(url.searchParams.get('subject')).toBe(`[radar-2027] Classement\u00a0: En partie (mode ${word}, v6)`);
  });
});
