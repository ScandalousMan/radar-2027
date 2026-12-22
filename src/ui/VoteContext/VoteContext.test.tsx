import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fr, renderWithIntl } from '@/lib/test-utils';
import { VOTE_FIXTURE } from './fixture';
import { VoteContext } from './VoteContext';

const L = fr.ui.voteContext;
/** Testing Library ramène les espaces insécables à des espaces dans ses recherches de texte. */
const text = (s: string) => s.replace(/\u00a0/g, ' ');

describe('VoteContext', () => {
  it('numéro, législature, date, objet, sens du vote et répartition du groupe', () => {
    renderWithIntl(<VoteContext vote={VOTE_FIXTURE} date="2 avril 2025" />);
    expect(screen.getByRole('region', { name: 'Scrutin n° 1234' })).toBeInTheDocument();
    expect(screen.getByText('Scrutin n° 1234, 17e législature, 2 avril 2025')).toBeInTheDocument();
    expect(screen.getByText(VOTE_FIXTURE.object, { exact: false })).toBeInTheDocument();
    expect(screen.getByText(L.sense.contre)).toBeInTheDocument();
    expect(screen.getByText(L.group)).toBeInTheDocument();
    expect(screen.getByText('Groupe fictif')).toBeInTheDocument();
    expect(screen.getByText('3 pour, 41 contre, 1 abstention', { exact: false })).toBeInTheDocument();
  });

  it('le vote du groupe est présenté comme un contexte, hors calcul', () => {
    renderWithIntl(<VoteContext vote={VOTE_FIXTURE} date="2 avril 2025" />);
    expect(screen.getByText(text(L.groupNote))).toBeInTheDocument();
  });

  it('décomptes nuls et pluriels', () => {
    renderWithIntl(<VoteContext vote={{ ...VOTE_FIXTURE, group: { name: 'G', pour: 0, contre: 2, abstention: 0 } }} date="d" />);
    expect(screen.getByText('aucun pour, 2 contre, aucune abstention', { exact: false })).toBeInTheDocument();
  });

  it('mise au point signalée, absente sinon', () => {
    const { rerender } = renderWithIntl(<VoteContext vote={VOTE_FIXTURE} date="d" />);
    expect(screen.queryByText(text(L.corrected), { exact: false })).toBeNull();
    rerender(<VoteContext vote={{ ...VOTE_FIXTURE, corrected: true }} date="d" />);
    expect(screen.getByText(text(L.corrected), { exact: false })).toBeInTheDocument();
  });
});
