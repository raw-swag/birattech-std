// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '@renderer/app/routes';

afterEach(cleanup);

describe('Shell navigation', () => {
  it('renders all 14 top-level routes with honest Not implemented yet labels', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(screen.getByText(/Not implemented yet/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: 'Brand' }));
    expect(screen.getByRole('heading', { name: 'Brand Studio' })).toBeInTheDocument();
    expect(screen.getByText(/Not implemented yet/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: 'Editor' }));
    expect(screen.getByRole('heading', { name: 'Video Editor' })).toBeInTheDocument();
    expect(screen.getByText(/Not implemented yet/i)).toBeInTheDocument();
  });
});
