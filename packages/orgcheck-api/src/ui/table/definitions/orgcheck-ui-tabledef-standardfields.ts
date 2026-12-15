import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';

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
        { label: 'Unique?',             type: DecorationType.CHK, data: { value: 'isUnique' }},
        { label: 'Encrypted?',          type: DecorationType.CHK, data: { value: 'isEncrypted' }},
        { label: 'External?',           type: DecorationType.CHK, data: { value: 'isExternalId' }},
        { label: 'Indexed?',            type: DecorationType.CHK, data: { value: 'isIndexed' }},
        { label: 'Restricted?',         type: DecorationType.CHK, data: { value: 'isRestrictedPicklist' }},
        { label: 'Tooltip',             type: DecorationType.TXT, data: { value: 'tooltip' }, modifier: { maximumLength: 45, valueIfEmpty: 'No tooltip.' }},
        { label: 'Formula',             type: DecorationType.TXT, data: { value: 'formula' }, modifier: { maximumLength: 100 , preformatted: true }},
        { label: 'Default Value',       type: DecorationType.TXT, data: { value: 'defaultValue' }},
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