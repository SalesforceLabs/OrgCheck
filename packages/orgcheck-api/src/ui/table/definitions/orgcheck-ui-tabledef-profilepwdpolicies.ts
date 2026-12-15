import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';

export class ProfilePasswordPoliciesTableDefinition implements TableDefinition {
    
    /**
     * @description List of columns in a table
     * @type {TableColumn[]}
     */
    columns: TableColumn[] = [
            { label: '#',                                         type: DecorationType.IDX },
            { label: 'Score',                                     type: DecorationType.SCR, data: { value: 'score', id: 'profileName', name: 'profileName' }},
            { label: 'Name',                                      type: DecorationType.TXT, data: { value: 'profileName' }},
            { label: 'User password expires in',                  type: DecorationType.NUM, data: { value: 'passwordExpiration' }},
            { label: 'Enforce password history',                  type: DecorationType.NUM, data: { value: 'passwordHistory' }},
            { label: 'Minimum password length',                   type: DecorationType.NUM, data: { value: 'minimumPasswordLength' }},
            { label: 'Level of complexity (/5)',                  type: DecorationType.NUM, data: { value: 'passwordComplexity' }},
            { label: 'Question can contain password',             type: DecorationType.CHK, data: { value: 'passwordQuestion' }},
            { label: 'Maximum Login Attempts',                    type: DecorationType.NUM, data: { value: 'maxLoginAttempts' }},
            { label: 'Lockout period',                            type: DecorationType.NUM, data: { value: 'lockoutInterval' }},
            { label: 'Require minimum one day password lifetime', type: DecorationType.CHK, data: { value: 'minimumPasswordLifetime' }},
            { label: 'Security Question Hidden',                  type: DecorationType.CHK, data: { value: 'obscure' }},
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