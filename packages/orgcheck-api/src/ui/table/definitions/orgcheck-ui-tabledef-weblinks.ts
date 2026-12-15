import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';
import { SalesforceMetadataTypes } from 'src/api/core/salesforce/orgcheck-api-salesforce-metadatatypes';

class AbstractWebLinksTableDefinition implements TableDefinition {
    
    /**
     * @description Constructor to specify if this table is in a context of an object. 
     * @param {boolean} isObjectInformationNeeded - Is the object information needed in the table (true by default)
     */
    constructor(isObjectInformationNeeded: boolean) {
        this.columns = [
            { label: '#',               type: DecorationType.IDX },
            { label: 'Score',           type: DecorationType.SCR, data: { value: 'score', id: 'id', name: 'name' }},
            { label: 'Name',            type: DecorationType.URL, data: { value: 'url', label: 'name' }},
            { label: 'Package',         type: DecorationType.TXT, data: { value: 'package' }},
            { label: 'Hardcoded URLs',  type: DecorationType.TXTS, data: { values: 'hardCodedURLs', value: '.' }},
            { label: 'Hardcoded IDs',   type: DecorationType.TXTS, data: { values: 'hardCodedIDs', value: '.' }},
            { label: 'Type',            type: DecorationType.TXT, data: { value: 'type' }},
            { label: 'Behavior',        type: DecorationType.TXT, data: { value: 'behavior' }},
            { label: 'Created date',    type: DecorationType.DTM, data: { value: 'createdDate' }},
            { label: 'Modified date',   type: DecorationType.DTM, data: { value: 'lastModifiedDate' }},
            { label: 'Using',           type: DecorationType.NUM, data: { value: 'dependencies.using.length' }},
            { label: 'Referenced in',   type: DecorationType.NUM, data: { value: 'dependencies.referenced.length' }, modifier: { minimum: 1, valueBeforeMin: 'Not referenced anywhere.', valueIfEmpty: 'N/A' }}, 
            { label: 'Ref. in Layout?', type: DecorationType.NUM, data: { value: `dependencies.referencedByTypes.${SalesforceMetadataTypes.PAGE_LAYOUT}` }},
            { label: 'Dependencies',    type: DecorationType.DEP, data: { value: 'dependencies', id: 'id', name: 'name' }},
            { label: 'Description',     type: DecorationType.TXT, data: { value: 'description' }, modifier: { maximumLength: 45, valueIfEmpty: 'No description.' }},
        ];
        if (isObjectInformationNeeded === true) {
            this.columns.splice(4, 0, // Bewteen package and Hardcoded URLs column
                { label: 'In this object',  type: DecorationType.URL, data: { value: 'objectRef.url', label: 'objectRef.name' }}, 
                { label: 'Object Type',     type: DecorationType.TXT, data: { value: 'objectRef.typeRef.label' }},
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

export class WebLinksTableDefinition extends AbstractWebLinksTableDefinition {
    constructor() {
        super(true);
    }
}

export class WebLinksInObjectTableDefinition extends AbstractWebLinksTableDefinition {
    constructor() {
        super(false);
    }
}