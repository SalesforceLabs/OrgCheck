import { describe, it, expect } from '@jest/globals';
import { DecorationValueFactory } from 'src/ui/decoration/orgcheck-ui-decoration-factory';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';
import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';

describe('tests.ui.unit.CellFactory', () => {
 
    describe('Test Cell Factory with only one index column type (see DecorationType.IDX)', () => {

        const column: TableColumn = { label: '#', type: DecorationType.IDX };

        const data: any[] = [ 
            { id: 'uyt' }, 
            { id: 'yuiii' }, 
            { id: 'tttttt' } 
        ];

        it('checks if create method works fine', () => {
            const tableRows = data.map((row, index) => {
                return DecorationValueFactory.create(column, row, index);
            });
            expect(tableRows).not.toBeNull();
            expect(tableRows.length).toBe(3);
            tableRows.forEach((row: any) => {
                expect(row).toBeDefined();
                expect(row?.value).toBeUndefined();
                expect(row?.typeofindex).toBeTruthy();
            });
        });
    });

    describe('Test Cell Factory with only one score column type (see DecorationType.SCR)', () => {

        const column: TableColumn = { label: 'Score', type: DecorationType.SCR, data: { value: 'score', id: 'id', name: 'label' }};
        
        const data: any[] = [ 
            { score: 0, id: 'iii', label: 'Label III' }, 
            { score: undefined, id: 'jjj', label: 'Label JJJ' },
            { score: 2, id: 'kkk', label: 'Label KKK' }
        ];
        it('checks if create method works fine', () => {
            const tableRows = data.map((row) => {
                return DecorationValueFactory.create(column, row);
            });
            expect(tableRows).not.toBeNull();
            expect(tableRows.length).toBe(3);
            tableRows.forEach((row: any, i) => {
                expect(row).toBeDefined();
                expect(row).toHaveProperty('data');
                expect(row).toHaveProperty('typeofscore');
                expect(row.data).toBeDefined();
                expect(typeof row.data).toBe('object');
                expect(row.data.value).toBe(data[i].score);
                expect(row.data.id).toBe(data[i].id);
                expect(row.data.name).toBe(data[i].label);
                expect(row.typeofscore).toBeTruthy();
            });
        });
    });

    describe('Test Cell Factory with only one url column type (see DecorationType.URL)', () => {

        const column: TableColumn = { label: 'Name', type: DecorationType.URL, data: { value: 'url', label: 'name' }};
        
        const data: any[] = [ 
            { score: 0, id: 'iii', name: 'Label III', url: '#.html' }, 
            { score: 1, id: 'jjj', name: 'Label JJJ', url: undefined },
            { score: 2, id: 'kkk', name: undefined, url: '#.html' }
        ];
        it('checks if create method works fine', () => {
            const tableRows = data.map((row) => {
                return DecorationValueFactory.create(column, row);
            });
            expect(tableRows).not.toBeNull();
            expect(tableRows.length).toBe(3);
            tableRows.forEach((row: any, i) => {
                expect(row).toBeDefined();
                expect(row).toHaveProperty('data');
                expect(row).toHaveProperty('typeofid');
                expect(row.data).toBeDefined();
                expect(typeof row.data).toBe('object');
                expect(row.data.value).toBe(data[i].url);
                expect(row.data.label).toBe(data[i].name);
                expect(row.typeofid).toBeTruthy();
            });
        });
    });
 
    describe('Test Cell Factory with only one numeric column type (see DecorationType.NUM)', () => {

        const column: TableColumn = { label: 'API Version', type: DecorationType.NUM, data: { value: 'apiVersion' }};
        
        const data: any[] = [ 
            { score: 0, id: 'iii', name: 'Label III', apiVersion: 6 }, 
            { score: 1, id: 'jjj', name: 'Label JJJ', apiVersion: undefined },
            { score: 2, id: 'kkk', name: 'Label KKK', apiVersion: '90' }
        ];
        it('checks if create method works fine', () => {
            const tableRows = data.map((row) => {
                return DecorationValueFactory.create(column, row);
            });
            expect(tableRows).not.toBeNull();
            expect(tableRows.length).toBe(3);
            tableRows.forEach((row: any, i) => {
                expect(row).toBeDefined();
                expect(row.data).toBe(data[i].apiVersion);
                expect(row.typeofnumeric).toBeTruthy();
            });
        });
    });
    
    describe('Test Cell Factory with only one text column type (see DecorationType.TXT)', () => {

        const column: TableColumn = { label: 'Package', type: DecorationType.TXT, data: { value: 'package' }};
        
        const data: any[] = [ 
            { score: 0, id: 'iii', name: 'Label III', package: undefined }, 
            { score: 1, id: 'jjj', name: 'Label JJJ', package: '' },
            { score: 2, id: 'kkk', name: 'Label KKK', package: 'test' }
        ];
        it('checks if create method works fine', () => {
            const tableRows = data.map((row) => {
                return DecorationValueFactory.create(column, row);
            });
            expect(tableRows).not.toBeNull();
            expect(tableRows.length).toBe(3);
            tableRows.forEach((row: any, i) => {
                expect(row).toBeDefined();
                expect(row.data).toBe(data[i].package);
                expect(row.typeoftext).toBeTruthy();
            });
        });
    });

    describe('Test Cell Factory with only one datatime column type (see DecorationType.DTM)', () => {

        const column: TableColumn = { label: 'Created date', type: DecorationType.DTM, data: { value: 'createdDate' }};
        
        const data: any[] = [ 
            { score: 0, id: 'iii', name: 'Label III', createdDate: undefined }, 
            { score: 1, id: 'jjj', name: 'Label JJJ', createdDate: Date.now() },
            { score: 2, id: 'kkk', name: 'Label KKK', createdDate: Date.now()-100000 }
        ];
        it('checks if create method works fine', () => {
            const tableRows = data.map((row) => {
                return DecorationValueFactory.create(column, row);
            });
            expect(tableRows).not.toBeNull();
            expect(tableRows.length).toBe(3);
            tableRows.forEach((row: any, i) => {
                expect(row).toBeDefined();
                expect(row.data).toBe(data[i].createdDate);
                expect(row.typeofdatetime).toBeTruthy();
            });
        });
    });

    describe('Test Cell Factory with only one dependencies column type (see DecorationType.DEP)', () => {

        const column: TableColumn = { label: 'Dependencies',  type: DecorationType.DEP, data: { value: 'dependencies', id: 'id', name: 'name' }};
        
        const data: any[] = [ 
            { score: 0, id: 'iii', name: 'Label III', dependencies: {} }, 
            { score: 1, id: 'jjj', name: 'Label JJJ', dependencies: {} },
            { score: 2, id: 'kkk', name: 'Label KKK', dependencies: {} }
        ];
        it('checks if create method works fine', () => {
            const tableRows = data.map((row) => {
                return DecorationValueFactory.create(column, row);
            });
            expect(tableRows).not.toBeNull();
            expect(tableRows.length).toBe(3);
            tableRows.forEach((row: any, i) => {
                expect(row).toBeDefined();
                expect(row).toHaveProperty('data');
                expect(row).toHaveProperty('typeofdependencies');
                expect(row.data).toBeDefined();
                expect(typeof row.data).toBe('object');
                expect(row.data.id).toBe(data[i].id);
                expect(row.data.name).toBe(data[i].name);
                expect(row.data.value).toBe(data[i].dependencies);
                expect(row.typeofdependencies).toBeTruthy();
            });
        });
    });

    describe('Test Cell Factory with only one percentage column type (see DecorationType.PRC)', () => {

        const column: TableColumn = { label: 'Used (%)', type: DecorationType.PRC, data: { value: 'usedPercentage' }};
        
        const data: any[] = [ 
            { score: 0, id: 'iii', name: 'Label III', usedPercentage:  9.89 }, 
            { score: 1, id: 'jjj', name: 'Label JJJ', usedPercentage: 87.01 },
            { score: 2, id: 'kkk', name: 'Label KKK', usedPercentage:  9.00 }
        ];
        it('checks if create method works fine', () => {
            const tableRows = data.map((row) => {
                return DecorationValueFactory.create(column, row);
            });
            expect(tableRows).not.toBeNull();
            expect(tableRows.length).toBe(3);
            tableRows.forEach((row: any, i) => {
                expect(row).toBeDefined();
                expect(row).toHaveProperty('data');
                expect(row).toHaveProperty('typeofpercentage');
                expect(row.data).toBeDefined();
                expect(row.data).toBe(data[i].usedPercentage);
                expect(row.typeofpercentage).toBeTruthy();
            });
        });
    });

    describe('Test Cell Factory with only one boolean column type (see DecorationType.CHK)', () => {

        const column: TableColumn = { label: 'Is Active', type: DecorationType.CHK, data: { value: 'isActive' }};
        
        const data: any[] = [ 
            { score: 0, id: 'iii', name: 'Label III', isActive: false }, 
            { score: 1, id: 'jjj', name: 'Label JJJ', isActive: true },
            { score: 2, id: 'kkk', name: 'Label KKK', isActive: undefined }
        ];
        it('checks if create method works fine', () => {
            const tableRows = data.map((row) => {
                return DecorationValueFactory.create(column, row);
            });
            expect(tableRows).not.toBeNull();
            expect(tableRows.length).toBe(3);
            tableRows.forEach((row: any, i) => {
                expect(row).toBeDefined();
                expect(row.data).toBe(data[i].isActive);
                expect(row.typeofboolean).toBeTruthy();
            });
        });
    });

    describe('Test Cell Factory with only one objects column type (see DecorationType.OBJS)', () => {

        const column: TableColumn = { label: 'Ip Ranges', type: DecorationType.OBJS, data: { values: 'ipRanges', value: '.' }, modifier: { template: (r: any) => `${r.description}: from ${r.startAddress} to ${r.endAddress} --> ${r.difference} address(es)` }};

        const data: any[] = [ 
            { score: 0, id: 'iii', name: 'Label III', ipRanges: [
                { description: 'uuu', startAddress: '1.1.1.1', endAddress: '2.2.2.2', difference: 1000 }
            ]}, 
            { score: 1, id: 'jjj', name: 'Label JJJ', ipRanges: [
                { description: 'uuu', startAddress: '1.1.1.1', endAddress: '2.2.2.2', difference: 2000 },
                { description: 'uuu', startAddress: '5.5.5.5', endAddress: '6.6.6.6', difference: 3000 }
            ]}, 
            { score: 2, id: 'kkk', name: 'Label KKK', ipRanges: []},
            { score: 3, id: 'lll', name: 'Label LLL', ipRanges: undefined}
        ];
        it('checks if create method works fine', () => {
            const tableRows = data.map((row) => {
                return DecorationValueFactory.create(column, row);
            });
            expect(tableRows).not.toBeNull();
            expect(tableRows.length).toBe(4);
            tableRows.forEach((row: any) => {
                expect(row).toBeDefined();
                expect(row).toHaveProperty('data');
                expect(row).toHaveProperty('typeofobjects');
                expect(row.data).toBeDefined();
                expect(Array.isArray(row.data)).toBeTruthy();
                expect(row.typeofobjects).toBeTruthy();
            });
            // Checking some columns specific to row #0
            const row0 = tableRows[0];
            expect(row0).toHaveProperty('decoration');
            expect(row0.decoration).toBeDefined();
            expect(Array.isArray(row0.decoration)).toBeTruthy();
            expect(row0.decoration).toHaveLength(1);
            (row0.decoration as any[])?.forEach((item: any) => {
                expect(item).toBeDefined();
                expect(typeof item).toBe('string');
                expect(item.length).toBeGreaterThan(10);
            });
            // Checking some columns specific to row #1
            const row1 = tableRows[1];
            expect(row1).toHaveProperty('decoration');
            expect(row1.decoration).toBeDefined();
            expect(Array.isArray(row1.decoration)).toBeTruthy();
            expect(row1.decoration).toHaveLength(2);
            (row1.decoration as any[])?.forEach((item: any) => {
                expect(item).toBeDefined();
                expect(typeof item).toBe('string');
                expect(item.length).toBeGreaterThan(10);
            });
            // Checking some columns specific to row #2
            const row2 = tableRows[2];
            expect(row2).not.toHaveProperty('decoration');
            // Checking some columns specific to row #3
            const row3 = tableRows[3];
            expect(row3).not.toHaveProperty('decoration');
        });
    });

    describe('Test Cell Factory with only one texts column type (see DecorationType.TXTS)', () => {

        const column: TableColumn = { label: 'Annotations', type: DecorationType.TXTS, data: { values: 'annotations', value: '.'}};

        const data: any[] = [ 
            { score: 0, id: 'iii', name: 'Label III', annotations: [ 'IsTest', 'ReadOnly', 'RemoteAction' ]}, 
            { score: 1, id: 'jjj', name: 'Label JJJ', annotations: [] }, 
            { score: 2, id: 'kkk', name: 'Label KKK', annotations: undefined }
        ];
        it('checks if create method works fine', () => {
            const tableRows = data.map((row) => {
                return DecorationValueFactory.create(column, row);
            });
            expect(tableRows).not.toBeNull();
            expect(tableRows.length).toBe(3);
            tableRows.forEach((row: any, i) => {
                expect(row).toBeDefined();
                expect(row).toHaveProperty('data');
                expect(row).toHaveProperty('typeoftexts');
                expect(row).not.toHaveProperty('decoration');
                expect(row.data).toBeDefined();
                expect(Array.isArray(row.data)).toBeTruthy();
                expect(row.data).toHaveLength(data[i].annotations?.length ?? 0);
                row.data?.forEach((item: any, j: number) => {
                    expect(typeof item).toBe('string');
                    expect(item).toBe(data[i].annotations[j]);
                });
                expect(row.typeoftexts).toBeTruthy();
            });
        });
    });

    describe('Test Cell Factory with only one urls column type (see DecorationType.URLS)', () => {

        const column: TableColumn = { label: 'Users\' profiles', type: DecorationType.URLS, data: { values: 'assigneeProfileRefs', value: 'url', label: 'name' }};

        const data: any[] = [ 
            { score: 0, id: 'iii', name: 'Label III', assigneeProfileRefs: [
                { name: 'uuu', url: '#1.html' }
            ]}, 
            { score: 1, id: 'jjj', name: 'Label JJJ', assigneeProfileRefs: [
                { name: 'vvv', url: '#2.html' },
                { name: 'www', url: '#3.html' }
            ]}, 
            { score: 2, id: 'kkk', name: 'Label KKK', assigneeProfileRefs: []},
            { score: 3, id: 'lll', name: 'Label LLL', assigneeProfileRefs: undefined}
        ];
        it('checks if create method works fine', () => {
            const tableRows = data.map((row) => {
                return DecorationValueFactory.create(column, row);
            });
            expect(tableRows).not.toBeNull();
            expect(tableRows.length).toBe(4);
            tableRows.forEach((row: any) => {
                expect(row).toBeDefined();
                expect(row).toHaveProperty('data');
                expect(row.data).toBeDefined();
                expect(Array.isArray(row.data)).toBeTruthy();
                expect(row).toHaveProperty('typeofids');
                expect(row).not.toHaveProperty('decoration');
            });
            // Checking some columns specific to row #0
            const values0 = tableRows[0].data as any[]; // row #0 is the first row
            expect(values0).toHaveLength(1);
            expect(values0[0].value).toBe(data[0].assigneeProfileRefs[0].url);
            expect(values0[0].label).toBe(data[0].assigneeProfileRefs[0].name);
            // Checking some columns specific to row #1
            const values1 = tableRows[1].data as any[]; // row #1 is the second row
            expect(values1).toHaveLength(2);
            expect(values1[0].value).toBe(data[1].assigneeProfileRefs[0].url);
            expect(values1[0].label).toBe(data[1].assigneeProfileRefs[0].name);
            expect(values1[1].value).toBe(data[1].assigneeProfileRefs[1].url);
            expect(values1[1].label).toBe(data[1].assigneeProfileRefs[1].name);
            // Checking some columns specific to row #2
            const values2 = tableRows[2].data as any[]; // row #2 is the third row
            expect(values2).toHaveLength(0);
            // Checking some columns specific to row #3
            const values3 = tableRows[3].data as any[]; // row #3 is the fourth row
            expect(values3).toHaveLength(0);
        });
    });

    describe('Test Cell Factory with numeric column types and modifiers (see DecorationType.NUM)', () => {

        const COLUMN0_VALUEBEFOREMIN = '<3';
        const COLUMN0_VALUEIFEMPTY = 'N/A';
        const COLUMN1_VALUEAFTERMAX = '>8';
        const COLUMN2_VALUEBEFOREMIN = '<2';
        const COLUMN2_VALUEAFTERMAX = '>5';

        const columns: TableColumn[] = [
            { label: 'Column 1', type: DecorationType.NUM, data: { value: 'propertyA' }, modifier: { minimum: 3, valueBeforeMin: COLUMN0_VALUEBEFOREMIN, valueIfEmpty: COLUMN0_VALUEIFEMPTY }},
            { label: 'Column 2', type: DecorationType.NUM, data: { value: 'propertyB' }, modifier: { maximum: 8, valueAfterMax: COLUMN1_VALUEAFTERMAX }},
            { label: 'Column 3', type: DecorationType.NUM, data: { value: 'propertyC' }, modifier: { minimum: 2, valueBeforeMin: COLUMN2_VALUEBEFOREMIN, maximum: 5, valueAfterMax: COLUMN2_VALUEAFTERMAX }}
        ];

        const data: any[] = [ 
            { score: 0, id: 'iii', propertyA: 4, propertyB: 6, propertyC: 4 }, // none of the properties will be decorated
            { score: 0, id: 'iii', propertyA: 3, propertyB: 6, propertyC: 4 }, // none of the properties will be decorated -- note: propA = min, not <
            { score: 0, id: 'jjj', propertyA: 2, propertyB: 6, propertyC: 4 }, // propA will be decorated (because < min), not the other props
            { score: 0, id: 'kkk',               propertyB: 6, propertyC: 4 }, // propA will be decorated (because not defined), not the other props
            { score: 0, id: 'lll', propertyA: 4, propertyB: 8, propertyC: 4 }, // none of the properties will be decorated -- note: propB = max, not >
            { score: 0, id: 'mmm', propertyA: 4, propertyB: 9, propertyC: 4 }, // propB will be decorated (because > max), not the other props
            { score: 0, id: 'nnn', propertyA: 4, propertyB: 6, propertyC: 2 }, // none of the properties will be decorated -- note: propC = min, not <
            { score: 0, id: 'ooo', propertyA: 4, propertyB: 6, propertyC: 5 }, // none of the properties will be decorated -- note: propC = max, not >
            { score: 0, id: 'ppp', propertyA: 4, propertyB: 6, propertyC: 6 }, // propC will be decorated (because > max), not the other props
            { score: 0, id: 'qqq', propertyA: 4, propertyB: 6, propertyC: 1 }, // propB will be decorated (because < min), not the other props
        ];

        it('checks if create method works fine', () => {
            const tableRows = data.map((row) => {
                return columns.map((column) => {
                    return DecorationValueFactory.create(column, row);
                });
            });
            expect(tableRows).not.toBeNull();
            expect(tableRows.length).toBe(10);
            tableRows.forEach((row: any, i) => {
                expect(row[0].data).toBe(data[i].propertyA);
                expect(row[1].data).toBe(data[i].propertyB);
                expect(row[2].data).toBe(data[i].propertyC);

                // i==0: none of the properties will be decorated
                expect(i === 0 ? row[0].decoration : undefined).toBeUndefined();
                expect(i === 0 ? row[1].decoration : undefined).toBeUndefined();
                expect(i === 0 ? row[2].decoration : undefined).toBeUndefined();

                // i==1: none of the properties will be decorated -- note: propA = min, not <
                expect(i === 1 ? row[0].decoration : undefined).toBeUndefined();
                expect(i === 1 ? row[1].decoration : undefined).toBeUndefined();
                expect(i === 1 ? row[2].decoration : undefined).toBeUndefined();

                // i==2: propA will be decorated (because < min), not the other props
                expect(i === 2 ? row[0].decoration === COLUMN0_VALUEBEFOREMIN : true).toBeTruthy();
                expect(i === 2 ? row[1].decoration : undefined).toBeUndefined();
                expect(i === 2 ? row[2].decoration : undefined).toBeUndefined();

                // i==3: propA will be decorated (because not defined), not the other props
                expect(i === 3 ? row[0].decoration === COLUMN0_VALUEIFEMPTY : true).toBeTruthy();
                expect(i === 3 ? row[1].decoration : undefined).toBeUndefined();
                expect(i === 3 ? row[2].decoration : undefined).toBeUndefined();

                // i==4: none of the properties will be decorated -- note: propB = max, not >
                expect(i === 4 ? row[0].decoration : undefined).toBeUndefined();
                expect(i === 4 ? row[1].decoration : undefined).toBeUndefined();
                expect(i === 4 ? row[2].decoration : undefined).toBeUndefined();

                // i==5: propB will be decorated (because > max), not the other props
                expect(i === 5 ? row[0].decoration : undefined).toBeUndefined();
                expect(i === 5 ? row[1].decoration === COLUMN1_VALUEAFTERMAX : true).toBeTruthy();
                expect(i === 5 ? row[2].decoration : undefined).toBeUndefined();

                // i==6: none of the properties will be decorated -- note: propC = min, not <
                expect(i === 6 ? row[0].decoration : undefined).toBeUndefined();
                expect(i === 6 ? row[1].decoration : undefined).toBeUndefined();
                expect(i === 6 ? row[2].decoration : undefined).toBeUndefined();

                // i==7: none of the properties will be decorated -- note: propC = max, not >
                expect(i === 7 ? row[0].decoration : undefined).toBeUndefined();
                expect(i === 7 ? row[1].decoration : undefined).toBeUndefined();
                expect(i === 7 ? row[2].decoration : undefined).toBeUndefined();

                // i==8: propC will be decorated (because > max), not the other props
                expect(i === 8 ? row[0].decoration : undefined).toBeUndefined();
                expect(i === 8 ? row[1].decoration : undefined).toBeUndefined();
                expect(i === 8 ? row[2].decoration === COLUMN2_VALUEAFTERMAX : true).toBeTruthy();

                // i==9: propB will be decorated (because < min), not the other props
                expect(i === 9 ? row[0].decoration : undefined).toBeUndefined();
                expect(i === 9 ? row[1].decoration : undefined).toBeUndefined();
                expect(i === 9 ? row[2].decoration === COLUMN2_VALUEBEFOREMIN : true).toBeTruthy();
            });
        });
    }); 
    
    describe('Test Cell Factory with textual column types and modifiers (see DecorationType.TXT)', () => {

        const COLUMN0_VALUEIFEMPTY = 'Empty value for A';
        const COLUMN2_VALUEIFEMPTY = 'Empty value for C';

        const columns: TableColumn[] = [
            { label: 'Column 1', type: DecorationType.TXT, data: { value: 'propertyA' }, modifier: { maximumLength: 10, valueIfEmpty: COLUMN0_VALUEIFEMPTY }},
            { label: 'Column 2', type: DecorationType.TXT, data: { value: 'propertyB' }, modifier: { maximumLength: 8 }},
            { label: 'Column 3', type: DecorationType.TXT, data: { value: 'propertyC' }, modifier: { valueIfEmpty: COLUMN2_VALUEIFEMPTY }}
        ];

        const data: any[] = [ 
            { score: 0, id: 'iii', propertyA: 'text',         propertyB: 'text',      propertyC: 'text' },    // none of the properties will be decorated
            { score: 0, id: 'jjj', propertyA: 'text56789A',   propertyB: 'text',      propertyC: 'text' },    // none of the properties will be decorated -- note: propA.length = maximumLength, not >
            { score: 0, id: 'kkk', propertyA: 'TooLongPropA', propertyB: 'text',      propertyC: 'text' },    // propA will be decorated (because length > max), not the other props
            { score: 0, id: 'lll', propertyA: '',             propertyB: 'text',      propertyC: 'text' },    // propA will be decorated (because length = 0), not the other props
            { score: 0, id: 'mmm', propertyA: undefined,      propertyB: 'text',      propertyC: 'text' },    // propA will be decorated (because undefined), not the other props
            { score: 0, id: 'nnn', propertyA: 'text',         propertyB: 'text5678',  propertyC: 'text' },    // none of the properties will be decorated -- note: propB.length = maximumLength, not >
            { score: 0, id: 'ooo', propertyA: 'text',         propertyB: 'text5678x', propertyC: 'text' },    // propB will be decorated (because length > max), not the other props
            { score: 0, id: 'iii', propertyA: 'text',         propertyB: 'text',      propertyC: '' },        // propC will be decorated (because length = 0), not the other props
            { score: 0, id: 'iii', propertyA: 'text',         propertyB: 'text',      propertyC: undefined }, // propC will be decorated (because undefined), not the other props
        ];

        it('checks if create method works fine', () => {
            const tableRows = data.map((row) => {
                return columns.map((column) => {
                    return DecorationValueFactory.create(column, row);
                });
            });
            expect(tableRows).not.toBeNull();
            expect(tableRows.length).toBe(9);
            // Checking some columns that are the same across all rows
            tableRows.forEach((row: any, i: number) => {
                expect(row).toBeDefined();
                expect(row[0]).toBeDefined();
                expect(row[0]).toHaveProperty('data');
                expect(row[0]).toHaveProperty('typeoftext');
                expect(row[0].data).toBe(data[i].propertyA);
                expect(row[0].typeoftext).toBeTruthy();
                expect(row[1]).toBeDefined();
                expect(row[1]).toHaveProperty('data');
                expect(row[1]).toHaveProperty('typeoftext');
                expect(row[1].data).toBe(data[i].propertyB);
                expect(row[1].typeoftext).toBeTruthy();
                expect(row[2]).toBeDefined();
                expect(row[2]).toHaveProperty('data');
                expect(row[2]).toHaveProperty('typeoftext');
                expect(row[2].data).toBe(data[i].propertyC);
                expect(row[2].typeoftext).toBeTruthy();
            });
            // Checking some columns specific to row #0
            const row0 = tableRows[0]; // row #0 is the first row
            expect(row0[0].decoration).toBeUndefined(); // No decoration needed
            expect(row0[1].decoration).toBeUndefined(); // No decoration needed
            expect(row0[2].decoration).toBeUndefined(); // No decoration needed
            // Checking some columns specific to row #1
            const row1 = tableRows[1]; // row #1 is the second row
            expect(row1[0].decoration).toBeUndefined(); // No decoration needed as `text56789A` is exactly 10 characters long
            expect(row1[1].decoration).toBeUndefined(); // No decoration needed
            expect(row1[2].decoration).toBeUndefined(); // No decoration needed
            // Checking some columns specific to row #2
            const row2 = tableRows[2]; // row #2 is the third row
            expect(row2[0].decoration).toBe('TooLongPro'); // `TooLongPropA` is 12 characters long, so decoration is set to the first ten characters: 'TooLongPro'
            expect(row2[1].decoration).toBeUndefined(); // No decoration needed
            expect(row2[2].decoration).toBeUndefined(); // No decoration needed
            // Checking some columns specific to row #3
            const row3 = tableRows[3]; // row #3 is the fourth row
            expect(row3[0].decoration).toBe(COLUMN0_VALUEIFEMPTY); // `` is considered as empty, decoration is set to the value of `COLUMN0_VALUEIFEMPTY`
            expect(row3[1].decoration).toBeUndefined(); // No decoration needed
            expect(row3[2].decoration).toBeUndefined(); // No decoration needed
            // Checking some columns specific to row #4
            const row4 = tableRows[4]; // row #4 is the fifth row
            expect(row4[0].decoration).toBe(COLUMN0_VALUEIFEMPTY); // `undefined` is considered as empty, decoration is set to the value of `COLUMN0_VALUEIFEMPTY`
            expect(row4[1].decoration).toBeUndefined(); // No decoration needed
            expect(row4[2].decoration).toBeUndefined(); // No decoration needed
            // Checking some columns specific to row #5
            const row5 = tableRows[5]; // row #5 is the sixth row
            expect(row5[0].decoration).toBeUndefined(); // No decoration needed
            expect(row5[1].decoration).toBeUndefined(); // No decoration needed as `text5678` is exactly 8 characters long
            expect(row5[2].decoration).toBeUndefined(); // No decoration needed
            // Checking some columns specific to row #6
            const row6 = tableRows[6]; // row #6 is the seventh row
            expect(row6[0].decoration).toBeUndefined(); // No decoration needed
            expect(row6[1].decoration).toBe('text5678'); // `text5678x` is 9 characters long, so decoration is set to the first 8 characters: 'text5678'
            expect(row6[2].decoration).toBeUndefined(); // No decoration needed
            // Checking some columns specific to row #7
            const row7 = tableRows[7]; // row #7 is the eighth row
            expect(row7[0].decoration).toBeUndefined(); // No decoration needed
            expect(row7[1].decoration).toBeUndefined(); // No decoration needed
            expect(row7[2].decoration).toBe(COLUMN2_VALUEIFEMPTY); // `` is considered as empty, decoration is set to the value of `COLUMN2_VALUEIFEMPTY`
            // Checking some columns specific to row #8
            const row8 = tableRows[8]; // row #8 is the ninth row
            expect(row8[0].decoration).toBeUndefined(); // No decoration needed
            expect(row8[1].decoration).toBeUndefined(); // No decoration needed
            expect(row8[2].decoration).toBe(COLUMN2_VALUEIFEMPTY); // `undefined` is considered as empty, decoration is set to the value of `COLUMN2_VALUEIFEMPTY`
        });
    });
});