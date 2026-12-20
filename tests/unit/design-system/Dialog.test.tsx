// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button } from '@renderer/design-system/Button';
import { Dialog } from '@renderer/design-system/Dialog';

afterEach(cleanup);

describe('Dialog', () => {
  it('traps focus and closes on Escape', () => {
    const onClose = vi.fn();
    render(
      <Dialog
        open
        onClose={onClose}
        title="Test Dialog"
        footer={<Button>Action</Button>}
      >
        <p>Dialog body</p>
      </Dialog>,
    );

    const dialog = screen.getByRole('dialog', { name: 'Test Dialog' });
    expect(dialog).toBeInTheDocument();

    const closeBtn = screen.getByRole('button', { name: 'Close dialog' });
    const actionBtn = screen.getByRole('button', { name: 'Action' });
    expect(document.activeElement).toBe(closeBtn);

    actionBtn.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(closeBtn);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
