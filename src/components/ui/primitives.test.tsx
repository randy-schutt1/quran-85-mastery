import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { EmptyState, ProgressBar } from './primitives';

describe('EmptyState', () => {
  it('renders title, body, and an action', () => {
    render(
      <EmptyState
        title="No content yet"
        action={<a href="/settings">Import a content pack</a>}
      >
        Import a private curriculum pack or explore the demo to begin.
      </EmptyState>,
    );
    expect(
      screen.getByRole('heading', { name: 'No content yet' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Import a private curriculum pack/),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Import a content pack' }),
    ).toHaveAttribute('href', '/settings');
  });

  it('renders without a body or action', () => {
    render(<EmptyState title="Nothing here" />);
    expect(
      screen.getByRole('heading', { name: 'Nothing here' }),
    ).toBeInTheDocument();
  });
});

describe('ProgressBar', () => {
  it('exposes an accessible clamped percentage', () => {
    render(<ProgressBar value={1.5} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '100');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
  });
});
