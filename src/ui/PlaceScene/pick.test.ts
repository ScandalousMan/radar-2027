// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { PICK_REACH, pickTarget } from './pick';

const target = (item: string, x: number, radius = 4, depth = 10) => ({ item, x, y: 0, radius, depth });

describe('pickTarget', () => {
  it('cible de 24 px, même pour un petit point', () => {
    expect(pickTarget([target('a', 0)], { x: PICK_REACH, y: 0 })).toBe('a');
    expect(pickTarget([target('a', 0)], { x: PICK_REACH + 0.1, y: 0 })).toBeNull();
    expect(pickTarget([], { x: 0, y: 0 })).toBeNull();
  });

  it('un gros point répond sur toute sa surface', () => {
    expect(pickTarget([target('a', 0, 20)], { x: 19, y: 0 })).toBe('a');
  });

  it('points superposés à l’écran : celui de devant ; à égalité, le dernier dessiné', () => {
    expect(pickTarget([target('devant', 0, 4, 5), target('derrière', 1, 4, 9)], { x: 1, y: 0 })).toBe('devant');
    expect(pickTarget([target('a', 0), target('b', 0)], { x: 0, y: 0 })).toBe('b');
  });

  it('le point sous le pointeur l’emporte sur un voisin plus en avant ; sinon le plus proche', () => {
    expect(pickTarget([target('visé', 0, 4, 9), target('voisin', 9, 4, 1)], { x: 3, y: 0 })).toBe('visé');
    expect(pickTarget([target('a', 0), target('b', 18)], { x: 8, y: 0 })).toBe('a');
    expect(pickTarget([target('a', 0), target('b', 18)], { x: 10, y: 0 })).toBe('b');
  });
});
