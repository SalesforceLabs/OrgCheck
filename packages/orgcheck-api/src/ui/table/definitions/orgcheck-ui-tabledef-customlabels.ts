import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';
import { SalesforceMetadataTypes } from 'src/api/core/salesforce/orgcheck-api-salesforce-metadatatypes';
import { DataDependencyItemStatus } from 'src/api/core/data/orgcheck-api-data-dependencies';

export class CustomLabelsTableDefinition implements TableDefinition {
    
    /**
     * @description List of columns in a table
     * @type {TableColumn[]}
     */
    columns: TableColumn[] = [
        { label: '#',                      type: DecorationType.IDX },
        { label: 'Score',                  type: DecorationType.SCR, data: { value: 'score', id: 'id', name: 'name' }},
        { label: 'Name',                   type: DecorationType.URL, data: { value: 'url', label: 'name' }},
        { label: 'Package',                type: DecorationType.TXT, data: { value: 'package' }},
        { label: 'Label',                  type: DecorationType.TXT, data: { value: 'label' }},
        { label: 'Category',               type: DecorationType.TXT, data: { value: 'category' }},
        { label: 'Language',               type: DecorationType.TXT, data: { value: 'language' }},
        { label: 'Protected?',             type: DecorationType.CHK, data: { value: 'isProtected' }},
        { label: 'Using',                  type: DecorationType.NUM, data: { value: 'dependencies.using.length' }},
        { label: 'Referenced in',          type: DecorationType.NUM, data: { value: 'dependencies.referenced.length' }, modifier: { minimum: 1, valueBeforeMin: 'Not referenced anywhere.', valueIfEmpty: 'N/A' }},
        { label: 'Ref. in Layout?',        type: DecorationType.NUM, data: { value: `dependencies.referencedByTypes.${SalesforceMetadataTypes.PAGE_LAYOUT}`}},
        { label: 'Ref. in Apex Class?',    type: DecorationType.NUM, data: { value: `dependencies.referencedByTypes.${SalesforceMetadataTypes.APEX_CLASS}`}},
        { label: 'Ref. in Active Flow?',   type: DecorationType.NUM, data: { value: `dependencies.referencedByTypes.${SalesforceMetadataTypes.FLOW_VERSION}-${DataDependencyItemStatus.ACTIVE}` }}, 
        { label: 'Ref. in Draft Flow?',    type: DecorationType.NUM, data: { value: `dependencies.referencedByTypes.${SalesforceMetadataTypes.FLOW_VERSION}-${DataDependencyItemStatus.DRAFT}` }}, 
        { label: 'Ref. in Inactive Flow?', type: DecorationType.NUM, data: { value: `dependencies.referencedByTypes.${SalesforceMetadataTypes.FLOW_VERSION}-${DataDependencyItemStatus.INACTIVE}` }}, 
        { label: 'Dependencies',           type: DecorationType.DEP, data: { value: 'dependencies', id: 'id', name: 'name' }},
        { label: 'Created date',           type: DecorationType.DTM, data: { value: 'createdDate' }},
        { label: 'Modified date',          type: DecorationType.DTM, data: { value: 'lastModifiedDate' }},
        { label: 'Value',                  type: DecorationType.TXT, data: { value: 'value'}, modifier: { maximumLength: 45, preformatted: true }}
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