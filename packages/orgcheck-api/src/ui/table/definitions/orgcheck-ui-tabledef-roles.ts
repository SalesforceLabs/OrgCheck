import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';

export class RolesTableDefinition implements TableDefinition {
    
    /**
     * @description List of columns in a table
     * @type {TableColumn[]}
     */
    columns: TableColumn[] = [
        { label: '#',                           type: DecorationType.IDX },
        { label: 'Score',                       type: DecorationType.SCR, data: { value: 'score', id: 'id', name: 'name' }},
        { label: 'Name',                        type: DecorationType.URL, data: { value: 'url', label: 'name' }},
        { label: 'Developer Name',              type: DecorationType.TXT, data: { value: 'apiname' }},
        { label: 'Number of active members',    type: DecorationType.NUM, data: { value: 'activeMembersCount' }},
        { label: 'Level',                       type: DecorationType.NUM, data: { value: 'level' }},
        { label: 'Parent',                      type: DecorationType.URL, data: { value: 'parentRef.url', label: 'parentRef.name' }}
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