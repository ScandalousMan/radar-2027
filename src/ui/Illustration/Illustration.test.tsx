import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ILLUSTRATION_NAMES } from '@/core/dataset';
import { Illustration } from './Illustration';

describe('Illustration', () => {
  it.each(ILLUSTRATION_NAMES)('%s : dessin décoratif, posé au sol, trois couleurs d’illustration au plus', (name) => {
    const { container } = render(<Illustration name={name} />);
    const svg = container.querySelector('svg')!;
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg.querySelector('text, title, image')).toBeNull();
    expect(svg.children.length).toBeGreaterThan(1);
    expect(svg.lastElementChild).toHaveAttribute('d', 'M2 57h60');
    const colors = new Set(svg.innerHTML.match(/illus-\d(-soft)?/g));
    expect(colors.size).toBeGreaterThan(0);
    expect(colors.size).toBeLessThanOrEqual(3);
  });

  it('chaque nom a un dessin différent', () => {
    const drawings = ILLUSTRATION_NAMES.map((name) => render(<Illustration name={name} />).container.innerHTML);
    expect(new Set(drawings).size).toBe(ILLUSTRATION_NAMES.length);
  });

  it('sans trait de sol quand l’objet est répété', () => {
    const { container } = render(<Illustration name="piece" ground={false} />);
    expect(container.querySelector('[d="M2 57h60"]')).toBeNull();
  });

  it('taille donnée par la classe', () => {
    const { container } = render(<Illustration name="ville" className="size-6" />);
    expect(container.querySelector('svg')).toHaveClass('size-6');
  });
});
