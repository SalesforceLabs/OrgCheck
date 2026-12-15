import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';

export class HardCodedURLsTableDefinition implements TableDefinition {
    
    /**
     * @description List of columns in a table
     * @type {TableColumn[]}
     */
    columns: TableColumn[] = [
        { label: 'Type of items', type: DecorationType.TXT, data: { value: 'name' }}, 
        { label: '✅ count', type: DecorationType.NUM, data: { value: 'countGood' }},
        { label: '❌ count', type: DecorationType.NUM, data: { value: 'countBad' }},
        { label: 'Items', type: DecorationType.URLS, data: { values: 'badItems', value: 'data.url', label: 'data.name' }},
        { label: 'URLs found', type: DecorationType.TXTS, data: { values: 'distinctBadValues', value: '.' }}
    ];

    /**
     * @description Which index column is used for ordering?
     * @type {number}
     */
    orderIndex: number = 2;
    
    /**
     * @description What is the sort order: ASC or DESC?
     * @type {SortOrder}
     */
    orderSort: SortOrder = SortOrder.DESC;
}