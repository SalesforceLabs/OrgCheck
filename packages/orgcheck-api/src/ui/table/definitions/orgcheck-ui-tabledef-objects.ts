import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';

export class ObjectsTableDefinition implements TableDefinition {
    
    /**
     * @description List of columns in a table
     * @type {TableColumn[]}
     */
    columns: TableColumn[] = [
        { label: '#',                         type: DecorationType.IDX },
        { label: 'Score',                     type: DecorationType.SCR, data: { value: 'score', id: 'id', name: 'name' }},
        { label: 'Label',                     type: DecorationType.URL, data: { value: 'url', label: 'label' }},
        { label: 'Name',                      type: DecorationType.TXT, data: { value: 'name' }},
        { label: 'Package',                   type: DecorationType.TXT, data: { value: 'package' }},
        { label: 'Last Modified Date',        type: DecorationType.DTM, data: { value: 'lastModifiedDate' }},
        { label: 'Last Modified Age',         type: DecorationType.DTM, data: { value: 'lastModifiedDate' }, modifier: { format: 'age'}},
        { label: 'Custom fields',             type: DecorationType.NUM, data: { value: 'nbCustomFields' }},
        { label: 'Page layouts',              type: DecorationType.NUM, data: { value: 'nbPageLayouts' }},
        { label: 'Record types',              type: DecorationType.NUM, data: { value: 'nbRecordTypes' }},
        { label: 'Workflows',                 type: DecorationType.NUM, data: { value: 'nbWorkflowRules' }},
        { label: 'Apex Triggers',             type: DecorationType.NUM, data: { value: 'nbApexTriggers' }},
        { label: 'Inactive Apex Triggers',    type: DecorationType.NUM, data: { value: 'nbInactiveApexTriggers' }},
        { label: 'Validation Rules',          type: DecorationType.NUM, data: { value: 'nbValidationRules' }},
        { label: 'Inactive Validation Rules', type: DecorationType.NUM, data: { value: 'nbInactiveValidationRules' }},
        { label: 'Ownership Sharing Rules',   type: DecorationType.NUM, data: { value: 'nbOwnershipBasedSharingRules' }},
        { label: 'Criteria Sharing Rules',    type: DecorationType.NUM, data: { value: 'nbCriteriaBasedSharingRules' }},
        { label: 'Internal OWD',              type: DecorationType.TXT, data: { value: 'internalSharingModel' }},
        { label: 'External OWD',              type: DecorationType.TXT, data: { value: 'externalSharingModel' }}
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