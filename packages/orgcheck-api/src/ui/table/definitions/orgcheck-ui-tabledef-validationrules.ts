import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';

class AbstractValidationRulesTableDefinition implements TableDefinition {
    
    /**
     * @description Constructor to specify if this table is in a context of an object. 
     * @param {boolean} isObjectInformationNeeded - Is the object information needed in the table (true by default)
     */
    constructor(isObjectInformationNeeded: boolean) {
        this.columns = [
            { label: '#',                type: DecorationType.IDX },
            { label: 'Score',            type: DecorationType.SCR, data: { value: 'score', id: 'id', name: 'name' }},
            { label: 'Name',             type: DecorationType.URL, data: { value: 'url', label: 'name' }},
            { label: 'Package',          type: DecorationType.TXT, data: { value: 'package' }},
            { label: 'Is Active',        type: DecorationType.CHK, data: { value: 'isActive' }},
            { label: 'Display On Field', type: DecorationType.TXT, data: { value: 'errorDisplayField' }},
            { label: 'Error Message',    type: DecorationType.TXT, data: { value: 'errorMessage' }},
            { label: 'Description',      type: DecorationType.TXT, data: { value: 'description' }, modifier: { maximumLength: 45, valueIfEmpty: 'No description.' }},
            { label: 'Created date',     type: DecorationType.DTM, data: { value: 'createdDate' }},
            { label: 'Modified date',    type: DecorationType.DTM, data: { value: 'lastModifiedDate' }},
        ];
        if (isObjectInformationNeeded === true) {
            this.columns.splice(4, 0, // Bewteen package and is active column
                { label: 'Object API Name',  type: DecorationType.TXT, data: { value: 'objectId' }}, 
                { label: 'Object Name',      type: DecorationType.URL, data: { value: 'objectRef.url', label: 'objectRef.name' }, modifier: { valueIfEmpty: 'N/A' }}, 
                { label: 'Object Type',      type: DecorationType.TXT, data: { value: 'objectRef.typeRef.label' }, modifier: { valueIfEmpty: 'N/A' }}
            );
        }
    };

    /**
     * @description List of columns in a table
     * @type {TableColumn[]}
     */
    columns: TableColumn[];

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

export class ValidationRulesTableDefinition extends AbstractValidationRulesTableDefinition {
    constructor() {
        super(true);
    }
}

export class ValidationRulesInObjectTableDefinition extends AbstractValidationRulesTableDefinition {
    constructor() {
        super(false);
    }
}