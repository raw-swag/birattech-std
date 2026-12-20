// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Tabs } from '@renderer/design-system/Tabs';

afterEach(cleanup);

describe('Tabs', () => {
  it('supports ArrowRight and ArrowLeft keyboard navigation', () => {
    render(
      <Tabs
        items={[
          { id: 'one', label: 'First', content: <div>First content</div> },
          { id: 'two', label: 'Second', content: <div>Second content</div> },
        ]}
      />,
    );

    const firstTab = screen.getByRole('tab', { name: 'First' });
    const secondTab = screen.getByRole('tab', { name: 'Second' });

    firstTab.focus();
    fireEvent.keyDown(firstTab, { key: 'ArrowRight' });
    expect(secondTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Second content')).toBeInTheDocument();

    fireEvent.keyDown(secondTab, { key: 'ArrowLeft' });
    expect(firstTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('First content')).toBeInTheDocument();
  });
});
