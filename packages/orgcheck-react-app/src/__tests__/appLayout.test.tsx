import { fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import AppLayout from '@/appLayout';

vi.mock('@/context/OrgCheckContext', () => ({
  useOrgCheck: () => ({
    version: '1.0.0',
    salesforceApiVersion: 62,
    isLoading: false,
    usage: { accepted: true, needConfirmation: false, manuallyAccepted: false },
    orgInformation: { name: 'Test Org', type: 'Sandbox', theme: 'sandbox', hasApiAccessControlIssue: false },
    orgLimit: { hasInformation: false, usage: '', theme: '' },
    refreshCurrentPage: vi.fn(),
    needsAuth: false,
    authSource: 'oauth',
    logout: vi.fn(),
    initializing: false,
    recipeTitles: new Map(),
  }),
}));

vi.mock('@/components/orgcheck/Spinner', () => ({ default: () => null }));
vi.mock('@/components/orgcheck/Modal', () => ({ default: () => null }));
vi.mock('@/components/orgcheck/GlobalFilters', () => ({ default: () => null }));
vi.mock('@/components/orgcheck/TermsAcceptance', () => ({ default: () => null }));
vi.mock('@/components/orgcheck/OAuthLogin', () => ({ default: () => null }));

describe('AppLayout navigation menu toggle', () => {
  it('shows the navigation menu by default and hides/shows it with the same button', () => {
    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: <AppLayout />,
          children: [{ index: true, element: <div>Home Content</div> }],
        },
      ],
      { initialEntries: ['/'] }
    );

    const { container } = render(<RouterProvider router={router} />);

    const navPane = container.querySelector('#orgcheck-nav-pane');
    const toggleButton = screen.getByRole('button', { name: 'Hide navigation menu' });

    expect(navPane).not.toBeNull();
    expect(navPane).not.toHaveClass('orgcheck-nav-pane_hidden');
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(toggleButton);

    expect(navPane).toHaveClass('orgcheck-nav-pane_hidden');
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
    expect(toggleButton).toHaveAttribute('aria-label', 'Show navigation menu');

    fireEvent.click(toggleButton);

    expect(navPane).not.toHaveClass('orgcheck-nav-pane_hidden');
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
    expect(toggleButton).toHaveAttribute('aria-label', 'Hide navigation menu');
  });
});
