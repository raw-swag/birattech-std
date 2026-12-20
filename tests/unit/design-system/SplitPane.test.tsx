// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SplitPane } from '@renderer/design-system/SplitPane';

afterEach(cleanup);

describe('SplitPane', () => {
  it('clamps width within minLeftWidth and maxLeftWidth', () => {
    render(
      <SplitPane
        left={<div>Left</div>}
        right={<div>Right</div>}
        initialLeftWidth={200}
        minLeftWidth={180}
        maxLeftWidth={220}
      />,
    );

    const separator = screen.getByRole('separator');
    expect(separator).toHaveAttribute('aria-valuenow', '200');

    fireEvent.keyDown(separator, { key: 'ArrowLeft' });
    fireEvent.keyDown(separator, { key: 'ArrowLeft' });
    expect(separator).toHaveAttribute('aria-valuenow', '180');

    fireEvent.keyDown(separator, { key: 'ArrowRight' });
    fireEvent.keyDown(separator, { key: 'ArrowRight' });
    fireEvent.keyDown(separator, { key: 'ArrowRight' });
    expect(separator).toHaveAttribute('aria-valuenow', '220');
  });
});
