import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';
import { SalesforceMetadataTypes } from 'src/api/core/salesforce/orgcheck-api-salesforce-metadatatypes';

export class StandardFieldsTableDefinition implements TableDefinition {
    
    /**
     * @description List of columns in a table
     * @type {TableColumn[]}
     */
    columns: TableColumn[] = [
        { label: '#',                   type: DecorationType.IDX },
        { label: 'Score',               type: DecorationType.SCR, data: { value: 'score', id: 'id', name: 'name' }}, 
        { label: 'Field',               type: DecorationType.URL, data: { value: 'url', label: 'name' }},
        { label: 'Label',               type: DecorationType.TXT, data: { value: 'label' }},
        { label: 'Type',                type: DecorationType.TXT, data: { value: 'type' }},
        { label: 'Length',              type: DecorationType.TXT, data: { value: 'length' }},
        { label: 'Encrypted?',          type: DecorationType.CHK, data: { value: 'isEncrypted' }},
        { label: 'Indexed?',            type: DecorationType.CHK, data: { value: 'isIndexed' }},
        { label: 'Restricted?',         type: DecorationType.CHK, data: { value: 'isRestrictedPicklist' }},
        { label: 'Tooltip',             type: DecorationType.TXT, data: { value: 'tooltip' }, modifier: { maximumLength: 45, valueIfEmpty: 'No tooltip.' }},
        { label: 'Default Value',       type: DecorationType.TXT, data: { value: 'defaultValue' }},
        { label: 'Referenced in',       type: DecorationType.NUM, data: { value: 'dependencies.referenced.length' }, modifier: { minimum: 1, valueBeforeMin: 'Not referenced anywhere.', valueIfEmpty: 'N/A' }},
        { label: 'Ref. in Layout?',     type: DecorationType.NUM, data: { value: `dependencies.referencedByTypes.${SalesforceMetadataTypes.PAGE_LAYOUT}` }},
        { label: 'Ref. in FlexiPage?',  type: DecorationType.NUM, data: { value: `dependencies.referencedByTypes.${SalesforceMetadataTypes.LIGHTNING_PAGE}` }},
        { label: 'Ref. in Field?',      type: DecorationType.NUM, data: { value: `dependencies.referencedByTypes.${SalesforceMetadataTypes.CUSTOM_FIELD}` }},
        { label: 'Dependencies',        type: DecorationType.DEP, data: { value: 'dependencies', id: 'id', name: 'name' }},
        { label: 'Created date',        type: DecorationType.DTM, data: { value: 'createdDate' }},
        { label: 'Modified date',       type: DecorationType.DTM, data: { value: 'lastModifiedDate' }},
        { label: 'Description',         type: DecorationType.TXT, data: { value: 'description' }, modifier: { maximumLength: 45, valueIfEmpty: 'No description.' }}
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