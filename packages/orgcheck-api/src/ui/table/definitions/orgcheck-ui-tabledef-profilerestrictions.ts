import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';

export class ProfileRestrictionsTableDefinition implements TableDefinition {
    
    /**
     * @description List of columns in a table
     * @type {TableColumn[]}
     */
    columns: TableColumn[] = [
        { label: '#',               type: DecorationType.IDX },
        { label: 'Score',           type: DecorationType.SCR,  data: { value: 'score', id: 'profileRef.id', name: 'profileRef.name' }},
        { label: 'Name',            type: DecorationType.URL,  data: { value: 'profileRef.url', label: 'profileRef.name' }},
        { label: 'Custom',          type: DecorationType.CHK,  data: { value: 'profileRef.isCustom' }},
        { label: 'Package',         type: DecorationType.TXT,  data: { value: 'profileRef.package' }},
        { label: 'Ip Ranges',       type: DecorationType.OBJS, data: { values: 'ipRanges', value: '.' }, modifier: { template: (r) => `${r.description}: from ${r.startAddress} to ${r.endAddress} --> ${(r.difference as number)*1} address(es)` }},
        { label: 'Login Hours',     type: DecorationType.OBJS, data: { values: 'loginHours', value: '.' }, modifier: { template: (r) => `${r.day} from ${r.fromTime} to ${r.toTime} --> ${(r.difference as number)*1} minute(s)` }},
        { label: 'Description',     type: DecorationType.TXT,  data: { value: 'profileRef.description' }, modifier: { maximumLength: 45, valueIfEmpty: 'No description.' }}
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