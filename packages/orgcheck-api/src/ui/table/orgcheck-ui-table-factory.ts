import { Table } from 'src/ui/table/orgcheck-ui-table';
import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { RowsFactory } from 'src/ui/table/row/orgcheck-ui-table-rowsfactory';
import { SecretSauce } from 'src/api/core/orgcheck-api-secretsauce';
import { DataDependenciesForOneItem } from 'src/api/core/data/orgcheck-api-data-dependencies';
import { ExportedTable } from 'src/ui/exporter/orgcheck-ui-exporter';

export class TableFactory {

    /**
     * @description Creates a new table instance
     * @param {string} title - The title of the table
     * @param {TableDefinition} tableDefinition - The definition of the table
     * @param {Record<string, unknown>[]} records - The list of records to display in the table
     * @returns {Table} The created table instance
     * @static
     * @public
     */
    public static create(title: string, tableDefinition: TableDefinition, records: unknown[]): Table {
        let nbBadRows = 0;
        const rows = RowsFactory.create(
            tableDefinition, 
            records, 
            (_row: unknown, isRowBad: boolean) => { if (isRowBad) nbBadRows++ }, 
            () => {}
        );
        return {
            name: title,
            definition: tableDefinition,
            orderIndex: tableDefinition.orderIndex,
            orderSort: tableDefinition.orderSort,
            rows: rows ?? [],
            nbAllRows: rows?.length ?? 0,
            nbFilteredRows: 0,
            nbBadRows: nbBadRows,
            isFilterOn: false,
            isFilteredDataEmpty: false,
            hasData: rows?.length > 0
        };
    }

    /**
     * @description Sorts the table by the specified column and order
     * @param {Table} table - The table to export
     * @param {number} columnIndex - The index of the column to sort by
     * @param {SortOrder} order - The sort order (ASC or DESC)
     * @static
     * @public
     */
    public static sort(table: Table, columnIndex: number, order: SortOrder): void {
        const column = table?.definition?.columns[columnIndex];
        if (! column) return;
        const iOrder = order === SortOrder.ASC ? 1 : -1;
        const isIterative = column.type == DecorationType.OBJS || column.type == DecorationType.TXTS || column.type == DecorationType.URLS;
        const isDependency = column.type == DecorationType.DEP;
        const isUrl = column.type == DecorationType.URL;
        const isScore = column.type == DecorationType.SCR;
        let index = 0;
        let value1: unknown, value2: unknown;
        table.rows.sort((row1, row2) => {
            const cell1 = row1.cells[columnIndex];
            const cell2 = row2.cells[columnIndex];
            const data1 = cell1?.['data'];
            const data2 = cell2?.['data'];
            if (isIterative === true) {
                value1 = Array.isArray(data1) ? data1.length : 0;
                value2 = Array.isArray(data2) ? data2.length : 0;
            } else if (isDependency === true) {
                // The cell value is an object, so we sort on the total number of dependencies
                // (undefined if there are none or if there was an error, so these rows are considered empty)
                value1 = DEPENDENCY_COUNT((data1 as Record<string, unknown> | undefined)?.['value']);
                value2 = DEPENDENCY_COUNT((data2 as Record<string, unknown> | undefined)?.['value']);
            } else if (isUrl === true) {
                value1 = (data1 as Record<string, unknown> | undefined)?.['label'];
                value2 = (data2 as Record<string, unknown> | undefined)?.['label'];
            } else if (isScore === true) {
                value1 = (data1 as Record<string, unknown> | undefined)?.['value'];
                value2 = (data2 as Record<string, unknown> | undefined)?.['value'];
            } else {
                value1 = data1;
                value2 = data2;
            }
            if (value1 && typeof value1 === 'string') value1 = value1.toUpperCase();
            if (value2 && typeof value2 === 'string') value2 = value2.toUpperCase();
            // Empty values are always placed last, whatever the sort direction
            // (note: 0 and false are real values, not empty ones)
            const isEmpty1 = !value1 && value1 !== 0 && value1 !== false;
            const isEmpty2 = !value2 && value2 !== 0 && value2 !== false;
            if (isEmpty1 && isEmpty2) return 0;
            if (isEmpty1) return 1;
            if (isEmpty2) return -1;
            // In other cases, we sort the values as numerical values according to the iOrder value
            return ((value1 as string | number) < (value2 as string | number) ? -iOrder : iOrder);
        }).forEach((row) => { 
            if (row.isVisible === true) {
                row.index = ++index; 
            }
        });
    }

    /**
     * @description Filters the table by the specified string
     * @param {Table} table - The table to export
     * @param {string} searchInput - The string to filter by
     * @static
     * @public
     */
    public static filter(table: Table, searchInput: string): void {
        if (table) {
            if (searchInput?.length > 2) {
                const s = searchInput.toUpperCase();
                let index = 0;                   
                table.rows?.forEach((row) => {
                    if (ARRAY_MATCHER(row.cells, s) === true) {
                        row.isVisible = true;
                        row.index = ++index;
                    } else {
                        row.isVisible = false;
                    }
                });
                table.isFilterOn = true;
                table.nbFilteredRows = index;
                table.isFilteredDataEmpty = index === 0;
            } else {
                table.rows?.forEach((row, index) => { 
                    row.isVisible = true;
                    row.index = index+1;
                });
                table.isFilterOn = false;
                table.nbFilteredRows = 0;
                table.isFilteredDataEmpty = false;
            }
        }
    }

    /**
     * @description Exports the table data
     * @param {Table} table - The table to export
     * @returns {ExportedTable} The exported table data
     * @static
     * @public
     */
    public static export(table: Table): ExportedTable {
        const exportedRows: ExportedTable = { label: table?.name ?? '', columns: [], rows: [] };

        // sorting the columns by their order index
        TableFactory.sort(table, table?.definition?.orderIndex ?? 0, table?.definition?.orderSort ?? SortOrder.ASC);

        // Parsing columns
        table?.definition?.columns?.forEach((column) => {
            switch(column.type) {
                //---
                // In case we have a score column, then we want two things (instead of only one)
                // 1- The score
                // 2- The list of bad reason ids
                case DecorationType.SCR:  { 
                    exportedRows.columns.push(column.label, 'Reasons'); 
                    break; 
                }
                //---
                // In case we have a URL column (or a multiple URLs column), then we want two things (instead of only one)
                // 1- The label (used as the clickable text of the link)
                // 2- The URL (used as the target of the link)
                case DecorationType.URL:  
                case DecorationType.URLS: { 
                    exportedRows.columns.push(`${column.label} (label)`, `${column.label} (URL)`); 
                    break; 
                }
                //---
                // In case we have the dependency column, then we want to export only the list of items that are USED and REFENRECED
                case DecorationType.DEP: {
                    exportedRows.columns.push(`List of used`, `List of referenced`); 
                    break; 
                }
                //---
                // And for the rest, we only need one column
                default: { 
                    exportedRows.columns.push(column.label); 
                }
            }
        });

        // Parsing rows and cells
        table?.rows?.forEach((row) => {
            // Add the row in the first table
            const exportRow: string[] = [];
            row.cells?.forEach((cell) => {
                const cellData = cell?.['data'];
                if (cell?.['typeofindex'] === true) { // for INDEX typed cell, we set the row's index
                    exportRow.push(`${row?.index}`);
                } else if (cell?.['typeofscore'] === true) { // for SCORE typed cell, we set the row's score and we add a JSON representation of the rule descriptions
                    exportRow.push(`${row?.score}`, ARRAY_TO_STRING(row?.badReasonIds?.map((id) => SecretSauce.GetScoreRuleDescription(Number.parseInt(id)))));
                } else if (cell?.['typeofid'] === true) { // for URL typed cell, we set the label and then the URL
                    const urlData = cellData as Record<string, unknown> | undefined;
                    exportRow.push(`${urlData?.['label']}`, `${urlData?.['value']}`);
                } else if (cell?.['typeofids'] === true) { // for multiple URLs typed cell, we set a JSON representation of the labels and then a JSON representation of the URLs
                    const items = Array.isArray(cellData) ? (cellData as Record<string, unknown>[]) : undefined;
                    exportRow.push(
                        ARRAY_TO_STRING(items?.map(v => `${v?.['label']}`)),
                        ARRAY_TO_STRING(items?.map(v => `${v?.['value']}`))
                    );
                } else if (cell?.['typeofdependencies'] === true) { // for DEPENDENCIES typed cell, we set a JSON representation of the USING and REFERENCED items
                    const depValue = (cellData as Record<string, unknown> | undefined)?.['value'] as Record<string, unknown[]> | undefined;
                    exportRow.push(
                        ARRAY_TO_STRING((depValue?.['using'] as Record<string, unknown>[] | undefined)?.map(v => `${v?.['name']} (${v?.['type']} - ${v?.['id']})`)),
                        ARRAY_TO_STRING((depValue?.['referenced'] as Record<string, unknown>[] | undefined)?.map(v => `${v?.['name']} (${v?.['type']} - ${v?.['id']})`))
                    );
                } else if (cell?.['typeofobjects'] === true || cell?.['typeoftexts'] === true) {
                    // for multiple Objects typed cell, we previously used a template function to decorate the object into an array of strings
                    // for multiple Texts typed cell, we have already an array of strings
                    const cellDecoration = cell?.['decoration'];
                    if (Array.isArray(cellDecoration)) {
                        const items = Array.isArray(cellData) ? cellData : [];
                        exportRow.push(ARRAY_TO_STRING(cellDecoration.map((d, i) => `${d ?? items[i] ?? ''}`)));
                    } else {
                        const items = Array.isArray(cellData) ? cellData : undefined;
                        exportRow.push(ARRAY_TO_STRING(items?.map(v => `${v}`)));
                    }
                } else { // for any other type use scalar data
                    exportRow.push(`${cellData ?? ''}`);
                }
            });
            exportedRows.rows.push(exportRow);
        });

        return exportedRows;
    }
}


/**
 * @description Total number of dependencies (using + referenced) of the given dependencies cell value
 * @param {unknown} value - Value of a dependencies cell (see DataDependenciesForOneItem)
 * @returns {number | undefined} The total count, or undefined if there is no dependency (or an error)
 */
const DEPENDENCY_COUNT = (value: unknown): number | undefined => {
    const dep = value as Partial<DataDependenciesForOneItem> | undefined;
    const count = (dep?.using?.length ?? 0) + (dep?.referenced?.length ?? 0);
    return count > 0 ? count : undefined;
};

const STRING_MATCHER = (value: unknown, searchingValue: string) => {
    return `${value}`.toUpperCase().indexOf(searchingValue) >= 0;
}

const VALUE_MATCHER = (value: unknown, searchingValue: string): boolean => {
    if (value === undefined || value === null) return false;
    if (Array.isArray(value)) {
        return value.some((v) => VALUE_MATCHER(v, searchingValue));
    }
    if (typeof value === 'object') {
        return Object.values(value as Record<string, unknown>).some((v) => VALUE_MATCHER(v, searchingValue));
    }
    return STRING_MATCHER(value, searchingValue);
}

const ARRAY_MATCHER = (array: Record<string, unknown>[], s: string) => {
    return array.some((item) => VALUE_MATCHER(item?.['data'], s) || VALUE_MATCHER(item?.['decoration'], s));
}

const ARRAY_TO_STRING = (array: unknown[] | undefined) => {
    return array ? JSON.stringify(array) : '';
};
