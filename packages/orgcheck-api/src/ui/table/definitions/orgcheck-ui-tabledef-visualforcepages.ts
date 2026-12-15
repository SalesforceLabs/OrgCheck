import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';

export class VisualForcePagesTableDefinition implements TableDefinition {
    
    /**
     * @description List of columns in a table
     * @type {TableColumn[]}
     */
    columns: TableColumn[] = [
        { label: '#',              type: DecorationType.IDX },
        { label: 'Score',          type: DecorationType.SCR, data: { value: 'score', id: 'id', name: 'name' }},
        { label: 'Name',           type: DecorationType.URL, data: { value: 'url', label: 'name' }},
        { label: 'API Version',    type: DecorationType.NUM, data: { value: 'apiVersion' }, modifier: { valueIfEmpty: 'No version.' }},
        { label: 'Mobile',         type: DecorationType.CHK, data: { value: 'isMobileReady' }},
        { label: 'Package',        type: DecorationType.TXT, data: { value: 'package' }},
        { label: 'Hardcoded URLs', type: DecorationType.TXTS, data: { values: 'hardCodedURLs', value: '.' }},
        { label: 'Hardcoded IDs',  type: DecorationType.TXTS, data: { values: 'hardCodedIDs', value: '.' }},
        { label: 'Using',          type: DecorationType.NUM, data: { value: 'dependencies.using.length' }},
        { label: 'Referenced in',  type: DecorationType.NUM, data: { value: 'dependencies.referenced.length' }, modifier: { minimum: 1, valueBeforeMin: 'Not referenced anywhere.', valueIfEmpty: 'N/A' }},
        { label: 'Dependencies',   type: DecorationType.DEP, data: { value: 'dependencies', id: 'id', name: 'name' }},
        { label: 'Created date',   type: DecorationType.DTM, data: { value: 'createdDate' }},
        { label: 'Modified date',  type: DecorationType.DTM, data: { value: 'lastModifiedDate' }},
        { label: 'Description',    type: DecorationType.TXT, data: { value: 'description' }, modifier: { maximumLength: 45, valueIfEmpty: 'No description.' }}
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