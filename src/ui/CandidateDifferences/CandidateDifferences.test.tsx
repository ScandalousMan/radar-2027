import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fr, renderWithIntl } from '@/lib/test-utils';
import { CandidateDifferences, type CandidateDifferencesProps } from './CandidateDifferences';

const L = fr.results.differences;
const options = [
  { id: 'a', name: 'Jeanne Dupont' },
  { id: 'b', name: 'Paul Martin' },
  { id: 'c', name: 'Louise Petit' },
];
const question = (i: number, detailState: 'loading' | 'ready' | 'error' = 'ready') => ({
  questionId: `q${i}`,
  text: `Énoncé ${i}`,
  answer: 1 as const,
  cells: [
    { candidateId: 'a', name: 'Jeanne Dupont', slot: 1 as const, position: 2 as const, evidence: 'programme' as const, quote: 'Citation A', detailState },
    { candidateId: 'b', name: 'Paul Martin', slot: 2 as const, position: -2 as const, evidence: 'programme' as const, quote: 'Citation B', detailState },
  ],
});

function mount(more: Partial<CandidateDifferencesProps> = {}) {
  const props: CandidateDifferencesProps = { options, pair: ['a', 'b'], onPairChange: vi.fn(), questions: [question(1), question(2)], state: 'gaps', detailState: 'ready', onNear: vi.fn(), onRetry: vi.fn(), ...more };
  return { ...renderWithIntl(<CandidateDifferences {...props} />), props };
}
const first = () => screen.getByRole('combobox', { name: L.first });
const second = () => screen.getByRole('combobox', { name: L.second });

afterEach(() => vi.unstubAllGlobals());

describe('CandidateDifferences', () => {
  it('titre avec les deux noms, nombre de questions, une entrée par question, sans mention d’accord', () => {
    const { container } = mount();
    expect(screen.getByRole('region', { name: 'Ce qui sépare Jeanne Dupont et Paul Martin' })).toBeInTheDocument();
    expect(container).toHaveTextContent('Voici les 2 questions où leurs positions sont les plus éloignées, parmi celles auxquelles vous avez répondu.');
    expect([...container.querySelectorAll('[data-question]')].map((li) => li.getAttribute('data-question'))).toEqual(['q1', 'q2']);
    for (const label of Object.values(fr.results.agreement)) expect(screen.queryByText(new RegExp(` · ${label}$`))).not.toBeInTheDocument();
  });

  it('une seule question : phrase au singulier', () => {
    expect(mount({ questions: [question(1)] }).container).toHaveTextContent('Voici la question où leurs positions sont les plus éloignées');
  });

  it('deux listes natives : tous les classés, dans l’ordre du classement', () => {
    mount();
    for (const list of [first(), second()]) expect(within(list).getAllByRole('option').map((o) => o.textContent)).toEqual(options.map((o) => o.name));
    expect(first()).toHaveValue('a');
    expect(second()).toHaveValue('b');
  });

  it('choisir un autre candidat ne change que sa place ; choisir celui de l’autre liste échange les deux', async () => {
    const { props } = mount();
    await userEvent.selectOptions(second(), 'c');
    expect(props.onPairChange).toHaveBeenLastCalledWith(['a', 'c']);
    await userEvent.selectOptions(first(), 'c');
    expect(props.onPairChange).toHaveBeenLastCalledWith(['c', 'b']);
    await userEvent.selectOptions(first(), 'b');
    expect(props.onPairChange).toHaveBeenLastCalledWith(['b', 'a']);
    await userEvent.selectOptions(second(), 'a');
    expect(props.onPairChange).toHaveBeenLastCalledWith(['b', 'a']);
  });

  it('mêmes positions et rien à comparer : une phrase, aucune liste ni message de chargement', () => {
    const same = mount({ state: 'same', questions: [], detailState: 'loading' });
    expect(same.container).toHaveTextContent('Jeanne Dupont et Paul Martin ont la même position sur toutes les questions que nous pouvons comparer.');
    expect(same.container.querySelector('[data-question]')).toBeNull();
    expect(screen.queryByText(fr.results.candidate.detailLoading)).not.toBeInTheDocument();
    same.unmount();
    const none = mount({ state: 'nothing-shared', questions: [], detailState: 'error' });
    expect(none.container).toHaveTextContent('Nous ne connaissons pas à la fois la position de Jeanne Dupont et celle de Paul Martin sur les questions auxquelles vous avez répondu.');
    expect(screen.queryByRole('button', { name: fr.results.candidate.detailRetry })).not.toBeInTheDocument();
  });

  it('positions visibles pendant le chargement et après un échec ; le bouton recharge', async () => {
    const loading = mount({ detailState: 'loading', questions: [question(1, 'loading')] });
    expect(screen.getByText(fr.results.candidate.detailLoading)).toBeInTheDocument();
    expect(screen.getByText(fr.ui.positionCard.value.plus2)).toBeInTheDocument();
    loading.unmount();
    const { props } = mount({ detailState: 'error', questions: [question(1, 'error')] });
    expect(screen.getByText(L.error)).toBeInTheDocument();
    expect(screen.getByText(fr.ui.positionCard.value.minus2)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: fr.results.candidate.detailRetry }));
    expect(props.onRetry).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('heading', { level: 2 })).toHaveFocus();
  });

  it('sans IntersectionObserver : onNear appelé dès l’affichage, une seule fois', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    const { props, rerender } = mount();
    expect(props.onNear).toHaveBeenCalledTimes(1);
    rerender(<CandidateDifferences {...props} pair={['b', 'a']} onNear={props.onNear} />);
    expect(props.onNear).toHaveBeenCalledTimes(1);
  });

  it('avec IntersectionObserver : onNear appelé à l’approche de la section, une seule fois', () => {
    let notify: (near: boolean) => void = () => {};
    const disconnect = vi.fn();
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: IntersectionObserverCallback) {
          notify = (isIntersecting) => act(() => callback([{ isIntersecting } as IntersectionObserverEntry], null as never));
        }
        observe() {}
        disconnect = disconnect;
      },
    );
    const { props } = mount();
    notify(false);
    expect(props.onNear).not.toHaveBeenCalled();
    notify(true);
    notify(true);
    expect(props.onNear).toHaveBeenCalledTimes(1);
    expect(disconnect).toHaveBeenCalled();
  });
});
