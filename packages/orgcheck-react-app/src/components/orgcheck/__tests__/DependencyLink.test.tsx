import { fireEvent, render, screen } from '@testing-library/react';
import DependencyLink from '@/components/orgcheck/DependencyLink';

describe('DependencyLink', () => {
  it('reactively updates when dependencies change across rerenders', async () => {
    const onView = vi.fn();
    const { container, rerender } = render(
      <DependencyLink
        whatId="Name"
        whatName="Name"
        dependencies={{ hadError: false, using: [], referenced: [] }}
        onView={onView}
      />
    );

    expect(screen.getByText('No dependency')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    const populatedDeps = {
      hadError: false,
      using: [],
      referenced: [
        { id: '00h000000000001', name: 'Account Layout', type: 'Layout', url: '/00h000000000001' },
        { id: '00N000000000001', name: 'Summary', type: 'CustomField', url: '/00N000000000001' },
      ],
    };

    rerender(
      <DependencyLink
        whatId="Name"
        whatName="Name"
        dependencies={populatedDeps}
        onView={onView}
      />
    );

    const depButton = screen.getByRole('button', { name: /Dependencies \(2\)/ });
    expect(depButton).toBeInTheDocument();
    fireEvent.click(depButton);
    expect(onView).toHaveBeenCalledWith({
      whatId: 'Name',
      whatName: 'Name',
      dependencies: populatedDeps,
    });
    await expect(container).toBeAccessible();

    rerender(
      <DependencyLink
        whatId="Name"
        whatName="Name"
        dependencies={{ hadError: true, using: [], referenced: [] }}
        onView={onView}
      />
    );

    const errorButton = screen.getByRole('button', { name: /Error/ });
    expect(errorButton).toBeDisabled();
  });
});
