import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';

export class InternalUsersTableDefinition implements TableDefinition {
    
    /**
     * @description List of columns in a table
     * @type {TableColumn[]}
     */
    columns: TableColumn[] = [
        { label: '#',                      type: DecorationType.IDX },
        { label: 'Score',                  type: DecorationType.SCR,  data: { value: 'score', id: 'id', name: 'name' }},
        { label: 'User Name',              type: DecorationType.URL,  data: { value: 'url', label: 'name' }},
        { label: 'Under LEX?',             type: DecorationType.CHK,  data: { value: 'onLightningExperience' }},
        { label: 'Last login',             type: DecorationType.DTM,  data: { value: 'lastLogin' }, modifier: { valueIfEmpty: 'Never logged!' }},
        { label: 'Failed logins',          type: DecorationType.NUM,  data: { value: 'numberFailedLogins' }},
        { label: 'Has Debug mode?',        type: DecorationType.CHK,  data: { value: 'hasDebugMode' }},
        { label: '#SF Logins w/o MFA',     type: DecorationType.NUM,  data: { value: 'nbDirectLoginsWithoutMFA' }},
        { label: '#SF Logins w/ MFA',      type: DecorationType.NUM,  data: { value: 'nbDirectLoginsWithMFA' }},
        { label: '#SSO Logins',            type: DecorationType.NUM,  data: { value: 'nbSSOLogins' }},
        { label: 'Password change',        type: DecorationType.DTM,  data: { value: 'lastPasswordChange' }},
        { label: 'Is Admin-like?',         type: DecorationType.CHK,  data: { value: 'isAdminLike' }},
        { label: 'Api Enabled',            type: DecorationType.CHK,  data: { value: 'importantPermissions.apiEnabled' }},
        { label: 'Api Enabled from',       type: DecorationType.URLS, data: { values: 'importantPermissionsGrantedBy.apiEnabled', value: 'url', label: 'name' }},
        { label: 'View Setup',             type: DecorationType.CHK,  data: { value: 'importantPermissions.viewSetup' }},
        { label: 'View Setup from',        type: DecorationType.URLS, data: { values: 'importantPermissionsGrantedBy.viewSetup', value: 'url', label: 'name' }},
        { label: 'Modify All Data',        type: DecorationType.CHK,  data: { value: 'importantPermissions.modifyAllData' }},
        { label: 'Modify All Data from',   type: DecorationType.URLS, data: { values: 'importantPermissionsGrantedBy.modifyAllData', value: 'url', label: 'name' }},
        { label: 'View All Data',          type: DecorationType.CHK,  data: { value: 'importantPermissions.viewAllData' }},
        { label: 'View All Data from',     type: DecorationType.URLS, data: { values: 'importantPermissionsGrantedBy.viewAllData', value: 'url', label: 'name' }},
        { label: 'Manage Users',           type: DecorationType.CHK,  data: { value: 'importantPermissions.manageUsers' }},
        { label: 'Manage Users from',      type: DecorationType.URLS, data: { values: 'importantPermissionsGrantedBy.manageUsers', value: 'url', label: 'name' }},
        { label: 'Customize App.',         type: DecorationType.CHK,  data: { value: 'importantPermissions.customizeApplication' }},
        { label: 'Customize App. from',    type: DecorationType.URLS, data: { values: 'importantPermissionsGrantedBy.customizeApplication', value: 'url', label: 'name' }},
        { label: 'Profile',                type: DecorationType.URL,  data: { value: 'profileRef.url', label: 'profileRef.name' }},
        { label: 'Permission Sets',        type: DecorationType.URLS, data: { values: 'permissionSetRefs', value: 'url', label: 'name' }}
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

export class ExternalUsersTableDefinition implements TableDefinition {

    /**
     * @description List of columns in a table
     * @type {TableColumn[]}
     */
    columns: TableColumn[] = [
        { label: '#',                        type: DecorationType.IDX },
        { label: 'Score',                    type: DecorationType.SCR,  data: { value: 'score', id: 'id', name: 'name' }},
        { label: 'User Name',                type: DecorationType.URL,  data: { value: 'url', label: 'name' }},
        { label: 'Profile',                  type: DecorationType.URL,  data: { value: 'profileRef.url', label: 'profileRef.name' }},
        { label: '#Risky Permission Sets',   type: DecorationType.NUM,  data: { value: 'nbRiskyPermissionSets' }},
        { label: '#Risky Object Perm. Sets', type: DecorationType.NUM,  data: { value: 'nbRiskyObjectPermissionSets' }},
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
