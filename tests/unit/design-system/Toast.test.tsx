// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ToastProvider, useToast } from '@renderer/design-system/Toast';

afterEach(cleanup);

function ToastTrigger() {
  const { pushToast } = useToast();
  return (
    <button type="button" onClick={() => pushToast('Saved project', 'success')}>
      Trigger
    </button>
  );
}

describe('Toast', () => {
  it('renders notifications in an aria-live region and allows dismissal', () => {
    render(
      <ToastProvider>
        <ToastTrigger />
      </ToastProvider>,
    );

    const region = screen.getByLabelText('Notifications');
    expect(region).toHaveAttribute('aria-live', 'polite');

    fireEvent.click(screen.getByRole('button', { name: 'Trigger' }));
    expect(screen.getByText('Saved project')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }));
    expect(screen.queryByText('Saved project')).not.toBeInTheDocument();
  });
});
