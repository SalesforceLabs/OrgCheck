import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';

export class PublicGroupsTableDefinition implements TableDefinition {
    
    /**
     * @description List of columns in a table
     * @type {TableColumn[]}
     */
    columns: TableColumn[] = [
        { label: '#',                       type: DecorationType.IDX },
        { label: 'Score',                   type: DecorationType.SCR,  data: { value: 'score', id: 'id', name: 'name' }},
        { label: 'Name',                    type: DecorationType.URL,  data: { value: 'url', label: 'name' }},
        { label: 'Developer Name',          type: DecorationType.TXT,  data: { value: 'developerName' }},
        { label: 'With bosses?',            type: DecorationType.CHK,  data: { value: 'includeBosses' }},
        { label: '#Explicit members',       type: DecorationType.NUM,  data: { value: 'nbDirectMembers' }},
        { label: 'Explicit groups (links)', type: DecorationType.URLS, data: { values: 'directGroupRefs', value: 'url', label: 'name' }},
        { label: 'Explicit groups (info)',  type: DecorationType.OBJS, data: { values: 'directGroupRefs', value: '.' }, modifier: { template: (g) => `${g.name} (${g.type}${g.includeBosses?' with bosses':''}${g.includeSubordinates?' with subordinates':''})` }},
        { label: 'Explicit users',          type: DecorationType.URLS, data: { values: 'directUserRefs', value: 'url', label: 'name' }}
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