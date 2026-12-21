import { createElement } from '@lwc/engine-dom';
import OrgcheckDependencyLink from '../orgcheckDependencyLink';

describe('c-orgcheck-dependency-link', () => {

  it('makes sure the component can be added in the document with no error and checks for its accessibility', async () => {
    let hadError = false;
    try {
      const element = createElement('c-orgcheck-dependency-link', {
        is: OrgcheckDependencyLink   
      });

      // Check if the component can be created
      expect(element).toBeDefined();
      document.body.appendChild(element);

      // Check accessibility
      // @ts-ignore
      await expect(element).toBeAccessible();

    } catch (e) {
      console.error(e);
      hadError = true;
    } finally {
      // Check if there is no erros while creating nor inserting the compoent in the dom
      expect(hadError).toBeFalsy();
    }
  });

  it('reactively updates when dependencies change after mount', async () => {
    const element = createElement('c-orgcheck-dependency-link', {
      is: OrgcheckDependencyLink
    });
    element.whatId = 'Name';
    element.whatName = 'Name';
    element.dependencies = { hadError: false, using: [], referenced: [] };
    document.body.appendChild(element);

    // Initially renders "No dependency" with no button
    expect(element.shadowRoot.querySelector('lightning-button')).toBeNull();
    expect(element.shadowRoot.textContent).toContain('No dependency');

    // Update dependencies after mount (simulating datatable row reuse on object switch / refresh)
    element.dependencies = {
      hadError: false,
      using: [],
      referenced: [
        { id: '00h000000000001', name: 'Account Layout', type: 'Layout', url: '/00h000000000001' },
        { id: '00N000000000001', name: 'Summary', type: 'CustomField', url: '/00N000000000001' }
      ]
    };
    await Promise.resolve();

    const button = element.shadowRoot.querySelector('lightning-button');
    expect(button).not.toBeNull();
    expect(button.label).toBe('Dependencies\u00A0(2)');

    // Update dependencies to error state
    element.dependencies = { hadError: true, using: [], referenced: [] };
    await Promise.resolve();

    const errorButton = element.shadowRoot.querySelector('lightning-button');
    expect(errorButton).not.toBeNull();
    expect(errorButton.label).toBe('Error');
  });
});