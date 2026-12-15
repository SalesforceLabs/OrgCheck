import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';
import { SalesforceMetadataTypes } from 'src/api/core/salesforce/orgcheck-api-salesforce-metadatatypes';
import { DataDependencyItemStatus } from 'src/api/core/data/orgcheck-api-data-dependencies';

class AbstractCustomFieldsTableDefinition implements TableDefinition {
    
    /**
     * @description Constructor to specify if this table is in a context of an object. 
     * @param {boolean} isObjectInformationNeeded - Is the object information needed in the table (true by default)
     */
    constructor(isObjectInformationNeeded: boolean) {
        this.columns = [
            { label: '#',                      type: DecorationType.IDX },
            { label: 'Score',                  type: DecorationType.SCR, data: { value: 'score', id: 'id', name: 'name' }},
            { label: 'Field',                  type: DecorationType.URL, data: { value: 'url', label: 'name' }},
            { label: 'Label',                  type: DecorationType.TXT, data: { value: 'label' }},
            { label: 'Package',                type: DecorationType.TXT, data: { value: 'package' }},
            { label: 'Editable?',              type: DecorationType.CHK, data: { value: 'isEditable' }},
            { label: 'Type',                   type: DecorationType.TXT, data: { value: 'type' }},
            { label: 'Length',                 type: DecorationType.TXT, data: { value: 'length' }},
            { label: 'Unique?',                type: DecorationType.CHK, data: { value: 'isUnique' }},
            { label: 'Encrypted?',             type: DecorationType.CHK, data: { value: 'isEncrypted' }},
            { label: 'External?',              type: DecorationType.CHK, data: { value: 'isExternalId' }},
            { label: 'Indexed?',               type: DecorationType.CHK, data: { value: 'isIndexed' }},
            { label: 'Restricted?',            type: DecorationType.CHK, data: { value: 'isRestrictedPicklist' }},
            { label: 'Tooltip',                type: DecorationType.TXT, data: { value: 'tooltip' }, modifier: { maximumLength: 45, valueIfEmpty: 'No tooltip.' }},
            { label: 'Formula',                type: DecorationType.TXT, data: { value: 'formula' }, modifier: { maximumLength: 100 , preformatted: true }},
            { label: 'Hardcoded URLs',         type: DecorationType.TXTS, data: { values: 'hardCodedURLs', value: '.' }},
            { label: 'Hardcoded IDs',          type: DecorationType.TXTS, data: { values: 'hardCodedIDs', value: '.' }},
            { label: 'Default Value',          type: DecorationType.TXT, data: { value: 'defaultValue' }},
            { label: 'Using',                  type: DecorationType.NUM, data: { value: 'dependencies.using.length' }},
            { label: 'Referenced in',          type: DecorationType.NUM, data: { value: 'dependencies.referenced.length' }, modifier: { minimum: 1, valueBeforeMin: 'Not referenced anywhere.', valueIfEmpty: 'N/A' }},
            { label: 'Ref. in Layout?',        type: DecorationType.NUM, data: { value: `dependencies.referencedByTypes.${SalesforceMetadataTypes.PAGE_LAYOUT}` }}, 
            { label: 'Ref. in Apex Class?',    type: DecorationType.NUM, data: { value: `dependencies.referencedByTypes.${SalesforceMetadataTypes.APEX_CLASS}` }}, 
            { label: 'Ref. in Active Flow?',   type: DecorationType.NUM, data: { value: `dependencies.referencedByTypes.${SalesforceMetadataTypes.FLOW_VERSION}-${DataDependencyItemStatus.ACTIVE}` }}, 
            { label: 'Ref. in Draft Flow?',    type: DecorationType.NUM, data: { value: `dependencies.referencedByTypes.${SalesforceMetadataTypes.FLOW_VERSION}-${DataDependencyItemStatus.DRAFT}` }}, 
            { label: 'Ref. in Inactive Flow?', type: DecorationType.NUM, data: { value: `dependencies.referencedByTypes.${SalesforceMetadataTypes.FLOW_VERSION}-${DataDependencyItemStatus.INACTIVE}` }}, 
            { label: 'Dependencies',           type: DecorationType.DEP, data: { value: 'dependencies', id: 'id', name: 'name' }},
            { label: 'Created date',           type: DecorationType.DTM, data: { value: 'createdDate' }},
            { label: 'Modified date',          type: DecorationType.DTM, data: { value: 'lastModifiedDate' }},
            { label: 'Description',            type: DecorationType.TXT, data: { value: 'description' }, modifier: { maximumLength: 45, valueIfEmpty: 'No description.' }}
        ];
        if (isObjectInformationNeeded === true) {
            this.columns.splice(6, 0, // between editable and type
                { label: 'Object API Name',     type: DecorationType.TXT, data: { value: 'objectId' }}, 
                { label: 'Object Name',         type: DecorationType.URL, data: { value: 'objectRef.url', label: 'objectRef.name' }, modifier: { valueIfEmpty: 'N/A' }}, 
                { label: 'Object Type',         type: DecorationType.TXT, data: { value: 'objectRef.typeRef.label' }, modifier: { valueIfEmpty: 'N/A' }}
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

export class CustomFieldsTableDefinition extends AbstractCustomFieldsTableDefinition {
    constructor() {
        super(true);
    }
}

export class CustomFieldsInObjectTableDefinition extends AbstractCustomFieldsTableDefinition {
    constructor() {
        super(false);
    }
}