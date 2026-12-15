import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';

export class DashboardsTableDefinition implements TableDefinition {
    
    /**
     * @description List of columns in a table
     * @type {TableColumn[]}
     */
    columns: TableColumn[] = [
        { label: '#',               type: DecorationType.IDX },
        { label: 'Score',           type: DecorationType.SCR, data: { value: 'score', id: 'id', name: 'name' }},
        { label: 'Title',           type: DecorationType.URL, data: { value: 'url', label: 'name' }},
        { label: 'Developer Name',  type: DecorationType.TXT, data: { value: 'developerName' }},
        { label: 'Package',         type: DecorationType.TXT, data: { value: 'package' }},
        { label: 'Type',            type: DecorationType.TXT, data: { value: 'type' }},
        { label: 'Last viewed',     type: DecorationType.DTM, data: { value: 'lastViewedDate' }},
        { label: 'Last referenced', type: DecorationType.DTM, data: { value: 'lastReferencedDate' }},
        { label: 'Refreshed',       type: DecorationType.DTM, data: { value: 'resultRefreshedDate' }},
        { label: 'Created by',      type: DecorationType.URL, data: { value: 'createdByRef.url', label: 'createdByRef.name' }, modifier: { valueIfEmpty: 'Unknown / inactive user.' }},
        { label: 'Created date',    type: DecorationType.DTM, data: { value: 'createdDate' }},
        { label: 'Modified date',   type: DecorationType.DTM, data: { value: 'lastModifiedDate' }},
        { label: 'Description',     type: DecorationType.TXT, data: { value: 'description' }, modifier: { maximumLength: 45, valueIfEmpty: 'No description.' }},
        { label: 'Folder',          type: DecorationType.TXT, data: { value: 'folderName' }},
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