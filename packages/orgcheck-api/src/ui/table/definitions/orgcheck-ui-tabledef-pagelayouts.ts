import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';

export class PageLayoutsTableDefinition implements TableDefinition {
    
    /**
     * @description List of columns in a table
     * @type {TableColumn[]}
     */
    columns: TableColumn[] = [
        { label: '#',                type: DecorationType.IDX },
        { label: 'Score',            type: DecorationType.SCR, data: { value: 'score', id: 'id', name: 'name' }},
        { label: 'Name',             type: DecorationType.URL, data: { value: 'url', label: 'name' }},
        { label: 'Package',          type: DecorationType.TXT, data: { value: 'package' }},
        { label: 'Type',             type: DecorationType.TXT, data: { value: 'type' }},
        { label: 'Object',           type: DecorationType.URL, data: { value: 'objectRef.url', label: 'objectRef.name' }, modifier: { valueIfEmpty: 'Not related to an object.' }},
        { label: 'Assignment Count', type: DecorationType.NUM, data: { value: 'profileAssignmentCount' }},
        { label: '#Fields',          type: DecorationType.NUM, data: { value: 'nbFields' }},
        { label: '#Related Lists',   type: DecorationType.NUM, data: { value: 'nbRelatedLists' }},
        { label: 'Attachment List?', type: DecorationType.CHK, data: { value: 'isAttachmentRelatedListIncluded' }},
        { label: 'Created date',     type: DecorationType.DTM, data: { value: 'createdDate' }},
        { label: 'Modified date',    type: DecorationType.DTM, data: { value: 'lastModifiedDate' }},
        { label: 'Using',            type: DecorationType.NUM, data: { value: 'dependencies.using.length' }},
        { label: 'Referenced in',    type: DecorationType.NUM, data: { value: 'dependencies.referenced.length' }, modifier: { minimum: 1, valueBeforeMin: 'Not referenced anywhere.', valueIfEmpty: 'N/A' }}, 
        { label: 'Dependencies',     type: DecorationType.DEP, data: { value: 'dependencies', id: 'id', name: 'name' }}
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