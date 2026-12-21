import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';

export class PermissionSetsTableDefinition implements TableDefinition {
    
    /**
     * @description List of columns in a table
     * @type {TableColumn[]}
     */
    columns: TableColumn[] = [
        { label: '#',                      type: DecorationType.IDX },
        { label: 'Score',                  type: DecorationType.SCR,  data: { value: 'score', id: 'id', name: 'name' }},
        { label: 'Name',                   type: DecorationType.URL,  data: { value: 'url', label: 'name' }},
        { label: 'Is Group?',              type: DecorationType.CHK,  data: { value: 'isGroup' }},
        { label: 'Custom',                 type: DecorationType.CHK,  data: { value: 'isCustom' }},
        { label: '#FLSs',                  type: DecorationType.NUM,  data: { value: 'nbFieldPermissions' }},
        { label: '#Object CRUDs',          type: DecorationType.NUM,  data: { value: 'nbObjectPermissions' }},
        { label: 'Is Admin-like?',         type: DecorationType.CHK,  data: { value: 'isAdminLike' }},
        { label: 'Api Enabled',            type: DecorationType.CHK,  data: { value: 'importantPermissions.apiEnabled' }},
        { label: 'View Setup',             type: DecorationType.CHK,  data: { value: 'importantPermissions.viewSetup' }},
        { label: 'Modify All Data',        type: DecorationType.CHK,  data: { value: 'importantPermissions.modifyAllData' }},
        { label: 'View All Data',          type: DecorationType.CHK,  data: { value: 'importantPermissions.viewAllData' }},
        { label: 'Manage Users',           type: DecorationType.CHK,  data: { value: 'importantPermissions.manageUsers' }},
        { label: 'Customize Application',  type: DecorationType.CHK,  data: { value: 'importantPermissions.customizeApplication' }},
        { label: 'License',                type: DecorationType.TXT,  data: { value: 'license' }},
        { label: 'Package',                type: DecorationType.TXT,  data: { value: 'package' }},
        { label: '#Active users',          type: DecorationType.NUM,  data: { value: 'memberCounts' }, modifier: { minimum: 1, valueBeforeMin: 'No active user', valueIfEmpty: '' }},
        { label: 'Contains',               type: DecorationType.URLS, data: { values: 'permissionSetRefs', value: 'url', label: 'name' }},
        { label: 'Included in',            type: DecorationType.URLS, data: { values: 'permissionSetGroupRefs', value: 'url', label: 'name' }},
        { label: 'All groups are empty?',  type: DecorationType.CHK,  data: { value: 'allIncludingGroupsAreEmpty' }},
        { label: 'Created date',           type: DecorationType.DTM,  data: { value: 'createdDate' }},
        { label: 'Modified date',          type: DecorationType.DTM,  data: { value: 'lastModifiedDate' }},
        { label: 'Description',            type: DecorationType.TXT,  data: { value: 'description'}, modifier: { maximumLength: 45, valueIfEmpty: 'No description.' }}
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