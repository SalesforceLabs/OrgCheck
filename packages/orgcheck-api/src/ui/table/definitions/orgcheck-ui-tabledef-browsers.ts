import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';

export class BrowsersTableDefinition implements TableDefinition {
    
    /**
     * @description List of columns in a table
     * @type {TableColumn[]}
     */
    columns: TableColumn[] = [
        { label: '#',                   type: DecorationType.IDX },
        { label: 'Score',               type: DecorationType.SCR, data: { value: 'score', id: 'id', name: 'name' }},
        { label: 'Full name',           type: DecorationType.TXT, data: { value: 'fullName' }},
        { label: 'Name',                type: DecorationType.TXT, data: { value: 'name' }},
        { label: 'Version',             type: DecorationType.NUM, data: { value: 'version' }},
        { label: '#Application Logins', type: DecorationType.NUM, data: { value: 'nbApplicationLogin' }}
    ];

    /**
     * @description Which index column is used for ordering?
     * @type {number}
     */
    orderIndex: number = 1;
    
    /**
     * @description What is the sort order: ASC or DESC?
     * @type {SortOrder}
     */
    orderSort: SortOrder = SortOrder.DESC;
}