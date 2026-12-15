import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';

export class PermissionSetLicensesTableDefinition implements TableDefinition {
    
    /**
     * @description List of columns in a table
     * @type {TableColumn[]}
     */
    columns: TableColumn[] = [
        { label: '#',                     type: DecorationType.IDX },
        { label: 'Score',                 type: DecorationType.SCR,  data: { value: 'score', id: 'id', name: 'name' }},
        { label: 'Name',                  type: DecorationType.URL,  data: { value: 'url', label: 'name' }},
        { label: 'Total',                 type: DecorationType.NUM,  data: { value: 'totalCount' }},
        { label: 'Used',                  type: DecorationType.NUM,  data: { value: 'usedCount' }},
        { label: 'Used (%)',              type: DecorationType.PRC,  data: { value: 'usedPercentage' }},
        { label: 'Remaining',             type: DecorationType.NUM,  data: { value: 'remainingCount' }},
        { label: 'Users Really Assigned', type: DecorationType.NUM,  data: { value: 'distinctActiveAssigneeCount' }},
        { label: 'Permission Sets',       type: DecorationType.URLS, data: { values: 'permissionSetRefs', value: 'url', label: 'name' }},
        { label: 'Status',                type: DecorationType.TXT,  data: { value: 'status' }},
        { label: 'Expiration Date',       type: DecorationType.DTM,  data: { value: 'expirationDate' }},
        { label: 'For Integration?',      type: DecorationType.CHK,  data: { value: 'isAvailableForIntegrations' }},
        { label: 'Created date',          type: DecorationType.DTM,  data: { value: 'createdDate' }},
        { label: 'Modified date',         type: DecorationType.DTM,  data: { value: 'lastModifiedDate' }},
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