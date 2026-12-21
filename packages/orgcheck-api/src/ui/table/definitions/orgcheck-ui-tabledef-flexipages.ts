import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';

class AbstractFlexiPagesTableDefinition implements TableDefinition {
    
    /**
     * @description Constructor to specify if this table is in a context of an object. 
     * @param {boolean} isObjectInformationNeeded - Is the object information needed in the table (true by default)
     */
    constructor(isObjectInformationNeeded: boolean) {
        this.columns = [
            { label: '#',                  type: DecorationType.IDX },
            { label: 'Score',              type: DecorationType.SCR, data: { value: 'score', id: 'id', name: 'name' }},
            { label: 'Name',               type: DecorationType.URL, data: { value: 'url', label: 'name' }},
            { label: 'Type',               type: DecorationType.TXT, data: { value: 'type' }},
            { label: 'Package',            type: DecorationType.TXT, data: { value: 'package' }},
            { label: '#Components',        type: DecorationType.NUM, data: { value: 'nbComponents' }},
            { label: '#Fields',            type: DecorationType.NUM, data: { value: 'nbFields' }},
            { label: '#Related Lists',     type: DecorationType.NUM, data: { value: 'nbRelatedLists' }},
            { label: 'Attachment List?',   type: DecorationType.CHK, data: { value: 'isAttachmentRelatedListIncluded' }},
            { label: 'Lists from Layout?', type: DecorationType.CHK, data: { value: 'isRelatedListFromPageLayoutIncluded' }},
            { label: 'Using',              type: DecorationType.NUM, data: { value: 'dependencies.using.length' }},
            { label: 'Referenced in',      type: DecorationType.NUM, data: { value: 'dependencies.referenced.length' }, modifier: { minimum: 1, valueBeforeMin: 'Not referenced anywhere.', valueIfEmpty: 'N/A' }},
            { label: 'Dependencies',       type: DecorationType.DEP, data: { value: 'dependencies', id: 'id', name: 'name' }},
            { label: 'Created date',       type: DecorationType.DTM, data: { value: 'createdDate' }},
            { label: 'Modified date',      type: DecorationType.DTM, data: { value: 'lastModifiedDate' }},
            { label: 'Description',        type: DecorationType.TXT, data: { value: 'description' }, modifier: { maximumLength: 45, valueIfEmpty: 'No description.' }}
        ];
        if (isObjectInformationNeeded === true) {
            this.columns.splice(5, 0, // Between package and #Components columns
                { label: 'Object',         type: DecorationType.URL, data: { value: 'objectRef.url', label: 'objectRef.name' }, modifier: { valueIfEmpty: 'Not related to an object.' }},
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

export class FlexiPagesTableDefinition extends AbstractFlexiPagesTableDefinition {
    constructor() {
        super(true);
    }
}

export class FlexiPagesInObjectTableDefinition extends AbstractFlexiPagesTableDefinition {
    constructor() {
        super(false);
    }
}