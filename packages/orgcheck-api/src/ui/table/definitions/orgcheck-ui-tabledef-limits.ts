import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';

export class LimitsTableDefinition implements TableDefinition {
    
    /**
     * @description List of columns in a table
     * @type {TableColumn[]}
     */
    columns: TableColumn[] = [
        { label: '#',         type: DecorationType.IDX },
        { label: 'Score',     type: DecorationType.SCR, data: { value: 'score', id: 'id', name: 'label' }},
        { label: 'Label',     type: DecorationType.TXT, data: { value: 'label' }},
        { label: 'Type',      type: DecorationType.TXT, data: { value: 'type' }},
        { label: 'Max',       type: DecorationType.NUM, data: { value: 'max' }},
        { label: 'Used',      type: DecorationType.NUM, data: { value: 'used' }},
        { label: 'Used (%)',  type: DecorationType.PRC, data: { value: 'usedPercentage' }},
        { label: 'Remaining', type: DecorationType.NUM, data: { value: 'remaining' }}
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