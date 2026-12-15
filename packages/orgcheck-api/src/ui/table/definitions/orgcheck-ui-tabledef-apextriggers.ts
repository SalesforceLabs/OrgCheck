import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';

class AbstractApexTriggersTableDefinition implements TableDefinition {
    
    /**
     * @description Constructor to specify if this table is in a context of an object. 
     * @param {boolean} isObjectInformationNeeded - Is the object information needed in the table (true by default) (true by default)
     */
    constructor(isObjectInformationNeeded: boolean) {
        this.columns = [
            { label: '#',               type: DecorationType.IDX },
            { label: 'Score',           type: DecorationType.SCR, data: { value: 'score', id: 'id', name: 'name' }},
            { label: 'Name',            type: DecorationType.URL, data: { value: 'url', label: 'name' }},
            { label: 'API Version',     type: DecorationType.NUM, data: { value: 'apiVersion' }, modifier: { valueIfEmpty: 'No version.' }},
            { label: 'Package',         type: DecorationType.TXT, data: { value: 'package' }},
            { label: 'Size',            type: DecorationType.NUM, data: { value: 'length' }},
            { label: 'Hardcoded URLs',  type: DecorationType.TXTS, data: { values: 'hardCodedURLs', value: '.' }},
            { label: 'Hardcoded IDs',   type: DecorationType.TXTS, data: { values: 'hardCodedIDs', value: '.' }},
            { label: 'Active?',         type: DecorationType.CHK, data: { value: 'isActive' }},
            { label: 'Has SOQL?',       type: DecorationType.CHK, data: { value: 'hasSOQL' }},
            { label: 'Has DML?',        type: DecorationType.CHK, data: { value: 'hasDML' }},
            { label: '*Insert',         type: DecorationType.CHK, data: { value: 'beforeInsert' }},
            { label: 'Insert*',         type: DecorationType.CHK, data: { value: 'afterInsert' }},
            { label: '*Update',         type: DecorationType.CHK, data: { value: 'beforeUpdate' }},
            { label: 'Update*',         type: DecorationType.CHK, data: { value: 'afterUpdate' }},
            { label: '*Delete',         type: DecorationType.CHK, data: { value: 'beforeDelete' }},
            { label: 'Delete*',         type: DecorationType.CHK, data: { value: 'afterDelete' }},
            { label: 'Undelete',        type: DecorationType.CHK, data: { value: 'afterUndelete' }},
            { label: 'Using',           type: DecorationType.NUM, data: { value: 'dependencies.using.length' }},
            { label: 'Dependencies',    type: DecorationType.DEP, data: { value: 'dependencies', id: 'id', name: 'name' }},
            { label: 'Created date',    type: DecorationType.DTM, data: { value: 'createdDate' }},
            { label: 'Modified date',   type: DecorationType.DTM, data: { value: 'lastModifiedDate' }},
        ];
        if (isObjectInformationNeeded === true) {
            this.columns.splice(8, 0, // Bewteen Hardcoded IDs and Active column
                { label: 'Object API Name', type: DecorationType.TXT, data: { value: 'objectId' }}, 
                { label: 'Object Name',     type: DecorationType.URL, data: { value: 'objectRef.url', label: 'objectRef.name' }, modifier: { valueIfEmpty: 'N/A' }}
            );
        }
    }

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

export class ApexTriggersTableDefinition extends AbstractApexTriggersTableDefinition {
    constructor() {
        super(true);
    }
}

export class ApexTriggersInObjectTableDefinition extends AbstractApexTriggersTableDefinition {
    constructor() {
        super(false);
    }
}