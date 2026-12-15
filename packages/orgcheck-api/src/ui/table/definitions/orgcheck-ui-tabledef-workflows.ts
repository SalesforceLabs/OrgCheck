import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';

export class WorkflowsTableDefinition implements TableDefinition {
    
    /**
     * @description List of columns in a table
     * @type {TableColumn[]}
     */
    columns: TableColumn[] = [
        { label: '#',                 type: DecorationType.IDX },
        { label: 'Score',             type: DecorationType.SCR,  data: { value: 'score', id: 'id', name: 'name' }},
        { label: 'Name',              type: DecorationType.URL,  data: { value: 'url', label: 'name' }},
        { label: 'Is Active',         type: DecorationType.CHK,  data: { value: 'isActive' }},
        { label: 'Has Actions',       type: DecorationType.CHK,  data: { value: 'hasAction' }},
        { label: 'Direct Actions',    type: DecorationType.OBJS, data: { values: 'actions', value: '.' }, modifier: { template: (r) => `${r.name} (${r.type})` }},
        { label: 'Empty Timetrigger', type: DecorationType.OBJS, data: { values: 'emptyTimeTriggers', value: '.' }, modifier: { template: (r) => `${r.field} after ${(r.delay as number)*1}` }},
        { label: 'Future Actions',    type: DecorationType.OBJS, data: { values: 'futureActions', value: '.' }, modifier: { template: (r) => `${r.field} after ${(r.delay as number)*1}: ${r.name} (${r.type})` }},
        { label: 'Created date',      type: DecorationType.DTM,  data: { value: 'createdDate' }},
        { label: 'Modified date',     type: DecorationType.DTM,  data: { value: 'lastModifiedDate' }},
        { label: 'Description',       type: DecorationType.TXT,  data: { value: 'description' }, modifier: { maximumLength: 45, valueIfEmpty: 'No description.' }}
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