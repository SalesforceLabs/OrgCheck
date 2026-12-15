import { describe, it, expect } from '@jest/globals';
import { TableFactory } from 'src/ui/table/orgcheck-ui-table-factory';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';

const OBJECT_TYPES = new Set<DecorationType>([DecorationType.DEP, DecorationType.SCR, DecorationType.URL]);

/**
 * Builds a minimal table with a single column of the given type.
 * For object-shaped types (DEP, SCR, URL), each value is wrapped in `{ value }`.
 * For scalar and list types, each value is stored directly on `cell.data`.
 */
const buildTable = (type: DecorationType, values: unknown[]): any => {
    const isObjectType = OBJECT_TYPES.has(type);
    return {
        name: 'test',
        definition: {
            columns: [{ label: 'Col', type, data: { value: 'v' } }]
        },
        rows: values.map((value, i) => ({
            index: i + 1,
            isVisible: true,
            cells: [{ data: isObjectType ? { value } : value }]
        }))
    };
};

const sortedValues = (table: any): unknown[] => {
    const type = table.definition.columns[0].type as DecorationType;
    const isObjectType = OBJECT_TYPES.has(type);
    return table.rows.map((row: any) => isObjectType ? row.cells[0].data.value : row.cells[0].data);
};

describe('tests.ui.unit.TableFactory', () => {

    describe('sort on a numeric column', () => {

        it('places empty values last in ASC order', () => {
            const table = buildTable(DecorationType.NUM, [3, undefined, 0, 10, null]);
            TableFactory.sort(table, 0, SortOrder.ASC);
            const values = sortedValues(table);
            expect(values.slice(0, 3)).toEqual([0, 3, 10]);
            expect(values.slice(3).every((v) => v === undefined || v === null)).toBe(true);
        });

        it('places empty values last in DESC order', () => {
            const table = buildTable(DecorationType.NUM, [3, undefined, 0, 10, null]);
            TableFactory.sort(table, 0, SortOrder.DESC);
            const values = sortedValues(table);
            expect(values.slice(0, 3)).toEqual([10, 3, 0]);
            expect(values.slice(3).every((v) => v === undefined || v === null)).toBe(true);
        });

        it('keeps 0 as a real value (not treated as empty)', () => {
            const table = buildTable(DecorationType.NUM, [undefined, 0, 1]);
            TableFactory.sort(table, 0, SortOrder.DESC);
            expect(sortedValues(table)).toEqual([1, 0, undefined]);
        });

        it('assigns visible row indexes in the sorted order', () => {
            const table = buildTable(DecorationType.NUM, [3, undefined, 0, 10]);
            TableFactory.sort(table, 0, SortOrder.DESC);
            expect(table.rows.map((row: any) => row.index)).toEqual([1, 2, 3, 4]);
        });
    });

    describe('sort on a text column', () => {

        it('places empty values last in ASC order', () => {
            const table = buildTable(DecorationType.TXT, ['bravo', '', 'alpha', undefined]);
            TableFactory.sort(table, 0, SortOrder.ASC);
            const values = sortedValues(table);
            expect(values.slice(0, 2)).toEqual(['alpha', 'bravo']);
            expect(values.slice(2).every((v) => v === '' || v === undefined)).toBe(true);
        });

        it('places empty values last in DESC order', () => {
            const table = buildTable(DecorationType.TXT, ['bravo', '', 'alpha', undefined]);
            TableFactory.sort(table, 0, SortOrder.DESC);
            const values = sortedValues(table);
            expect(values.slice(0, 2)).toEqual(['bravo', 'alpha']);
            expect(values.slice(2).every((v) => v === '' || v === undefined)).toBe(true);
        });
    });

    describe('sort on a boolean column (see DecorationType.CHK)', () => {

        it('sorts false before true in ASC order, with empty values last', () => {
            const table = buildTable(DecorationType.CHK, [true, undefined, false, true, false]);
            TableFactory.sort(table, 0, SortOrder.ASC);
            expect(sortedValues(table)).toEqual([false, false, true, true, undefined]);
        });

        it('sorts true before false in DESC order, with empty values last', () => {
            const table = buildTable(DecorationType.CHK, [true, undefined, false, true, false]);
            TableFactory.sort(table, 0, SortOrder.DESC);
            expect(sortedValues(table)).toEqual([true, true, false, false, undefined]);
        });
    });

    describe('sort on a dependencies column (see DecorationType.DEP)', () => {

        const item = (id: string) => ({ id, name: id, type: 'Test', url: '' });
        const dependencies = (nbUsing: number, nbReferenced: number, hadError = false) => ({
            hadError,
            using: Array.from({ length: nbUsing }, (_, i) => item(`u${i}`)),
            referenced: Array.from({ length: nbReferenced }, (_, i) => item(`r${i}`)),
            referencedByTypes: {}
        });
        // Total dependency count of each sorted row, or null if the row has no dependency (or an error)
        const counts = (table: any): (number | null)[] => sortedValues(table).map((v: any) => {
            const count = (v?.using?.length ?? 0) + (v?.referenced?.length ?? 0);
            return count > 0 ? count : null;
        });
        const values = () => [
            dependencies(2, 1),        // 3
            dependencies(0, 0),        // none
            dependencies(1, 0),        // 1
            dependencies(0, 0, true),  // error
            undefined,                 // no value at all
            dependencies(4, 2)         // 6
        ];

        it('sorts by total number of dependencies in ASC order, with none/error rows last', () => {
            const table = buildTable(DecorationType.DEP, values());
            TableFactory.sort(table, 0, SortOrder.ASC);
            expect(counts(table)).toEqual([1, 3, 6, null, null, null]);
        });

        it('sorts by total number of dependencies in DESC order, with none/error rows last', () => {
            const table = buildTable(DecorationType.DEP, values());
            TableFactory.sort(table, 0, SortOrder.DESC);
            expect(counts(table)).toEqual([6, 3, 1, null, null, null]);
        });
    });

    describe('sort on list columns (TXTS, URLS, OBJS)', () => {

        it('sorts TXTS by array length in ASC and DESC order', () => {
            const table = buildTable(DecorationType.TXTS, [['a', 'b'], [], ['x', 'y', 'z'], ['one']]);
            TableFactory.sort(table, 0, SortOrder.ASC);
            expect((sortedValues(table) as unknown[][]).map((v) => v.length)).toEqual([0, 1, 2, 3]);

            TableFactory.sort(table, 0, SortOrder.DESC);
            expect((sortedValues(table) as unknown[][]).map((v) => v.length)).toEqual([3, 2, 1, 0]);
        });

        it('sorts URLS by array length in DESC order', () => {
            const table = buildTable(DecorationType.URLS, [
                [{ label: 'A', value: '/a' }],
                [],
                [{ label: 'B', value: '/b' }, { label: 'C', value: '/c' }]
            ]);
            TableFactory.sort(table, 0, SortOrder.DESC);
            expect((sortedValues(table) as unknown[][]).map((v) => v.length)).toEqual([2, 1, 0]);
        });

        it('sorts OBJS by array length in DESC order', () => {
            const table = buildTable(DecorationType.OBJS, [[{ a: 1 }, { a: 2 }], [], [{ a: 3 }]]);
            TableFactory.sort(table, 0, SortOrder.DESC);
            expect((sortedValues(table) as unknown[][]).map((v) => v.length)).toEqual([2, 1, 0]);
        });
    });

    describe('create with IDX column', () => {

        it('creates rows with an IDX column without throwing', () => {
            const definition: TableDefinition = {
                columns: [
                    { label: '#', type: DecorationType.IDX },
                    { label: 'Name', type: DecorationType.TXT, data: { value: 'name' } }
                ],
                orderIndex: 1,
                orderSort: SortOrder.ASC
            };
            const records = [
                { id: '00E000000000001', name: 'CEO', score: 0, badFields: [], badReasonIds: [] },
                { id: '00E000000000002', name: 'VP', score: 1, badFields: ['name'], badReasonIds: ['1'] }
            ];
            const table = TableFactory.create('User Roles', definition, records);
            expect(table.nbAllRows).toBe(2);
            expect(table.nbBadRows).toBe(1);
            expect(table.rows).toHaveLength(2);
            expect(table.rows[0].index).toBe(1);
            expect(table.rows[0].cells[0]['typeofindex']).toBe(true);
            expect(table.rows[0].cells[1]['data']).toBe('CEO');
            expect(table.rows[1].index).toBe(2);
            expect(table.rows[1].cells[0]['typeofindex']).toBe(true);
            expect(table.rows[1].cells[1]['data']).toBe('VP');
        });
    });

    describe('export on an Apex-class-like table', () => {

        const definition: TableDefinition = {
            columns: [
                { label: '#', type: DecorationType.IDX },
                { label: 'Score', type: DecorationType.SCR, data: { value: 'score', id: 'id', name: 'name' } },
                { label: 'Name', type: DecorationType.URL, data: { value: 'url', label: 'name' } },
                { label: 'API Version', type: DecorationType.NUM, data: { value: 'apiVersion' }, modifier: { valueIfEmpty: 'No version.' } },
                { label: 'Package', type: DecorationType.TXT, data: { value: 'package' } },
                { label: 'Class', type: DecorationType.CHK, data: { value: 'isClass' } },
                { label: 'Annotations', type: DecorationType.TXTS, data: { values: 'annotations', value: '.' } },
                { label: 'Related Tests', type: DecorationType.URLS, data: { values: 'relatedTestClassRefs', value: 'url', label: 'name' } },
                { label: 'IP Ranges', type: DecorationType.OBJS, data: { values: 'ipRanges', value: '.' }, modifier: { template: (r: any) => `${r.start}-${r.end}` } },
                { label: 'Dependencies', type: DecorationType.DEP, data: { value: 'dependencies', id: 'id', name: 'name' } }
            ],
            orderIndex: 1,
            orderSort: SortOrder.DESC
        };

        const records = [
            {
                id: '01p000000000001',
                name: 'MyClass',
                url: '/01p000000000001',
                score: 2,
                badFields: [],
                badReasonIds: [],
                apiVersion: 60,
                package: 'ns',
                isClass: true,
                annotations: ['AuraEnabled', 'ReadOnly'],
                relatedTestClassRefs: [
                    { name: 'MyClassTest', url: '/01p000000000002' }
                ],
                ipRanges: [
                    { start: '1.1.1.1', end: '2.2.2.2' }
                ],
                dependencies: {
                    hadError: false,
                    using: [{ id: '01pU1', name: 'Helper', type: 'ApexClass' }],
                    referenced: [{ id: '01pR1', name: 'Controller', type: 'ApexClass' }],
                    referencedByTypes: {}
                }
            },
            {
                id: '01p000000000003',
                name: 'EmptyClass',
                url: '/01p000000000003',
                score: 0,
                badFields: [],
                badReasonIds: [],
                apiVersion: undefined,
                package: '',
                isClass: false,
                annotations: [],
                relatedTestClassRefs: [],
                ipRanges: [],
                dependencies: {
                    hadError: false,
                    using: [],
                    referenced: [],
                    referencedByTypes: {}
                }
            }
        ];

        it('exports all column types cleanly without throwing', () => {
            const table = TableFactory.create('Apex Classes', definition, records);
            const exported = TableFactory.export(table);
            expect(exported.label).toBe('Apex Classes');
            expect(exported.columns).toEqual([
                '#',
                'Score', 'Reasons',
                'Name (label)', 'Name (URL)',
                'API Version',
                'Package',
                'Class',
                'Annotations',
                'Related Tests (label)', 'Related Tests (URL)',
                'IP Ranges',
                'List of used', 'List of referenced'
            ]);
            expect(exported.rows).toHaveLength(2);
            expect(exported.rows[0]).toEqual([
                '1',
                '2', '[]',
                'MyClass', '/01p000000000001',
                '60',
                'ns',
                'true',
                '["AuraEnabled","ReadOnly"]',
                '["MyClassTest"]', '["/01p000000000002"]',
                '["1.1.1.1-2.2.2.2"]',
                '["Helper (ApexClass - 01pU1)"]', '["Controller (ApexClass - 01pR1)"]'
            ]);
            expect(exported.rows[1]).toEqual([
                '2',
                '0', '[]',
                'EmptyClass', '/01p000000000003',
                '',
                '',
                'false',
                '[]',
                '[]', '[]',
                '[]',
                '[]', '[]'
            ]);
        });

        it('filters rows across scalar, URL, list, and decorated object cells', () => {
            const table = TableFactory.create('Apex Classes', definition, records);
            TableFactory.filter(table, 'AuraEnabled');
            expect(table.nbFilteredRows).toBe(1);
            expect(table.rows[0].isVisible).toBe(true);
            expect(table.rows[1].isVisible).toBe(false);

            TableFactory.filter(table, '1.1.1.1-2.2.2.2');
            expect(table.nbFilteredRows).toBe(1);
            expect(table.rows[0].isVisible).toBe(true);
            expect(table.rows[1].isVisible).toBe(false);

            TableFactory.filter(table, 'EmptyClass');
            expect(table.nbFilteredRows).toBe(1);
            expect(table.rows[0].isVisible).toBe(false);
            expect(table.rows[1].isVisible).toBe(true);
        });
    });
});
