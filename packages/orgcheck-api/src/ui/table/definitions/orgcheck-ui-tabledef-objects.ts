import { ColumnType } from 'src/ui/table/column/orgcheck-ui-table-columntype';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';

export class ObjectsTableDefinition implements TableDefinition {
    
    /**
     * @description List of columns in a table
     * @type {TableColumn[]}
     */
    columns: TableColumn[] = [
        { label: '#',                         type: ColumnType.IDX },
        { label: 'Score',                     type: ColumnType.SCR, data: { value: 'score', id: 'id', name: 'name' }},
        { label: 'Label',                     type: ColumnType.URL, data: { value: 'url', label: 'label' }},
        { label: 'Name',                      type: ColumnType.TXT, data: { value: 'name' }},
        { label: 'Package',                   type: ColumnType.TXT, data: { value: 'package' }},
        { label: 'Last Modified Date',        type: ColumnType.DTM, data: { value: 'lastModifiedDate' }},
        { label: 'Last Modified Age',         type: ColumnType.DTM, data: { value: 'lastModifiedDate' }, modifier: { format: 'age'}},
        { label: 'Custom fields',             type: ColumnType.NUM, data: { value: 'nbCustomFields' }},
        { label: 'Page layouts',              type: ColumnType.NUM, data: { value: 'nbPageLayouts' }},
        { label: 'Record types',              type: ColumnType.NUM, data: { value: 'nbRecordTypes' }},
        { label: 'Workflows',                 type: ColumnType.NUM, data: { value: 'nbWorkflowRules' }},
        { label: 'Apex Triggers',             type: ColumnType.NUM, data: { value: 'nbApexTriggers' }},
        { label: 'Inactive Apex Triggers',    type: ColumnType.NUM, data: { value: 'nbInactiveApexTriggers' }},
        { label: 'Validation Rules',          type: ColumnType.NUM, data: { value: 'nbValidationRules' }},
        { label: 'Inactive Validation Rules', type: ColumnType.NUM, data: { value: 'nbInactiveValidationRules' }},
        { label: 'Ownership Sharing Rules',   type: ColumnType.NUM, data: { value: 'nbOwnershipBasedSharingRules' }},
        { label: 'Criteria Sharing Rules',    type: ColumnType.NUM, data: { value: 'nbCriteriaBasedSharingRules' }},
        { label: 'Internal OWD',              type: ColumnType.TXT, data: { value: 'internalSharingModel' }},
        { label: 'External OWD',              type: ColumnType.TXT, data: { value: 'externalSharingModel' }}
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