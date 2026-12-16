import { describe, it, expect } from '@jest/globals';
import { FormFactory } from 'src/ui/form/orgcheck-ui-form-factory';
import { ObjectFormDefinition } from 'src/ui/form/definitions/orgcheck-ui-formdef-object';

describe('tests.ui.unit.FormFactory', () => {

    const sampleObject = {
        apiname: 'Account',
        typeRef: { label: 'Standard Object' },
        package: '',
        label: 'Account',
        labelPlural: 'Accounts',
        description: 'Account standard object',
        keyPrefix: '001',
        isCustom: false,
        isFeedEnabled: true,
        isMostRecentEnabled: true,
        isSearchable: true,
        internalSharingModel: 'ReadWrite',
        externalSharingModel: 'Private',
        recordCount: 42,
        lastModifiedRecordDate: '2026-01-10T10:00:00.000+0000',
        lastModifiedDate: '2026-01-01T00:00:00.000+0000'
    };

    describe('create with ObjectFormDefinition', () => {

        it('creates decorated values for every object general information field', () => {
            const definition = new ObjectFormDefinition();
            const form = FormFactory.create('General information', definition, sampleObject);

            expect(form.name).toBe('General information');
            expect(form.definition).toBe(definition);
            expect(form.data).toHaveLength(definition.fields.length);

            const byLabel = new Map(definition.fields.map((f, i) => [f.label, form.data[i]]));
            expect(byLabel.get('API Name')).toEqual({ data: 'Account', typeoftext: true });
            expect(byLabel.get('Object Type')).toEqual({ data: 'Standard Object', typeoftext: true });
            expect(byLabel.get('Singular Label')).toEqual({ data: 'Account', typeoftext: true });
            expect(byLabel.get('Plural Label')).toEqual({ data: 'Accounts', typeoftext: true });
            expect(byLabel.get('Is Custom?')).toEqual({ data: false, typeofboolean: true });
            expect(byLabel.get('Feed Enable?')).toEqual({ data: true, typeofboolean: true });
            expect(byLabel.get('Record Count')).toEqual({ data: 42, typeofnumeric: true });
            expect(byLabel.get('Last Record Modified')).toEqual({ data: '2026-01-10T10:00:00.000+0000', typeofdatetime: true });
            expect(byLabel.get('Object Last Modified')).toEqual({ data: '2026-01-01T00:00:00.000+0000', typeofdatetime: true });
        });
    });

    describe('export', () => {

        it('exports label and scalar data for every field including falsy values', () => {
            const form = FormFactory.create('General information', new ObjectFormDefinition(), sampleObject);
            const exported = FormFactory.export(form);

            expect(exported.label).toBe('General information');
            expect(exported.columns).toEqual(['Label', 'Value']);
            const rowMap = new Map(exported.rows.map(([label, value]) => [label, value]));
            expect(rowMap.get('API Name')).toBe('Account');
            expect(rowMap.get('Object Type')).toBe('Standard Object');
            expect(rowMap.get('Is Custom?')).toBe('false');
            expect(rowMap.get('Feed Enable?')).toBe('true');
            expect(rowMap.get('Record Count')).toBe('42');
            expect(rowMap.get('Last Record Modified')).toBe('2026-01-10T10:00:00.000+0000');
        });
    });
});
