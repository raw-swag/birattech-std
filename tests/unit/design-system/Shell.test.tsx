// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '@renderer/app/routes';

afterEach(cleanup);

describe('Shell navigation', () => {
  it('renders top-level routes with honest Not implemented yet labels for unbuilt modules', () => {
    render(
      <MemoryRouter initialEntries={['/creative']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'Creative & AI Tools' })).toBeInTheDocument();
    expect(screen.getByText(/Not implemented yet/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: 'Templates' }));
    expect(screen.getByRole('heading', { name: 'Templates' })).toBeInTheDocument();
    expect(screen.getByText(/Not implemented yet/i)).toBeInTheDocument();
  });
});
