import { describe, expect, it } from 'vitest';
import { exceptionErrors, findWording, WORDING_EXCEPTIONS } from './wording';
import fr from './messages/fr.json';

describe('findWording', () => {
  it('trouve un mot écarté, avec sa clé, un extrait et le conseil', () => {
    const findings = findWording({ a: { b: 'Choisissez un thème.' } }, {});
    expect(findings).toEqual([{ key: 'a.b', excerpt: 'Choisissez un thème.', advice: ['« sujet » plutôt que « thème »'] }]);
  });

  it('donne une seule ligne par texte, avec tous ses conseils', () => {
    const [finding] = findWording({ a: 'La couverture des thèmes.' }, {});
    expect(finding!.advice).toHaveLength(2);
  });

  it('tronque un long texte autour du premier mot trouvé', () => {
    const [finding] = findWording({ a: `${'Une phrase claire. '.repeat(10)}Le plafond. ${'Une autre phrase. '.repeat(10)}` }, {});
    expect(finding!.excerpt).toContain('plafond');
    expect(finding!.excerpt.length).toBeLessThanOrEqual(82);
    expect(finding!.excerpt.startsWith('…')).toBe(true);
  });

  it('respecte une exception', () => {
    expect(findWording({ a: 'La couverture.', b: 'La couverture.' }, { a: 'gardé par le propriétaire' }).map((f) => f.key)).toEqual(['b']);
  });

  it('ne lit pas les noms des variables', () => {
    expect(findWording({ a: '{couverture} %, {bande, plural, one {# question} other {# questions}}' }, {})).toEqual([]);
  });

  it('lit les formes d’un pluriel', () => {
    expect(findWording({ a: '{n, plural, one {# thème} other {# thèmes}}' }, {})).toHaveLength(1);
  });

  it.each([
    'Vos priorités comptent.',
    'Deux enjeux différents.',
    'Vos affinités.',
    'Les scores sont non calculables.',
    'Trop peu de questions exploitables.',
    'Le score est plafonné.',
    'Les bandes d’alignement.',
    'Neutre / sans avis',
    'Ce n’est pas un jugement.',
    'Les données n’ont pas pu être chargées.',
    'Une idée ; puis une autre.',
    'Ni vos réponses, ni vos sujets, ni vos scores.',
  ])('signale « %s »', (text) => {
    expect(findWording({ a: text }, {})).toHaveLength(1);
  });

  it.each([
    'Vous êtes très aligné sur ce sujet.',
    'les résultats sont affichés ;',
    'La finition du lien partagé.',
    'Il n’envoie ni le titre ni la langue.',
  ])('ne signale pas « %s »', (text) => {
    expect(findWording({ a: text }, {})).toEqual([]);
  });

  it('ne réserve « message » qu’à la mesure d’audience', () => {
    expect(findWording({ privacy: { a: 'Un message est envoyé.' }, home: { a: 'Un message est envoyé.' } }, {}).map((f) => f.key)).toEqual(['privacy.a']);
  });
});

describe('exceptionErrors', () => {
  it('refuse une exception sans raison', () => {
    expect(exceptionErrors({ a: 'x' }, { a: '  ' })).toEqual(['exception sans raison : a']);
  });

  it('refuse une clé inconnue', () => {
    expect(exceptionErrors({ a: 'x' }, { 'b.c': 'raison' })).toEqual(['clé d’exception inconnue : b.c']);
  });

  it('les exceptions du dépôt sont valides et chacune sert', () => {
    expect(exceptionErrors(fr, WORDING_EXCEPTIONS)).toEqual([]);
    const flagged = new Set(findWording(fr, {}).map((f) => f.key));
    expect(Object.keys(WORDING_EXCEPTIONS).filter((key) => !flagged.has(key))).toEqual([]);
  });
});
