import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';
import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';

export class GlobalViewGlobalTableDefinition implements TableDefinition {
    
    /**
     * @description List of columns in a table
     * @type {TableColumn[]}
     */
    columns: TableColumn[] = [
        { label: 'Type of items', type: DecorationType.TXT, data: { value: 'name' }}, 
        { label: '✅ count',      type: DecorationType.NUM, data: { value: 'countGood' }},
        { label: '❌ count',      type: DecorationType.NUM, data: { value: 'countBad' }},
        { label: 'Had error?',    type: DecorationType.CHK, data: { value: 'hadError' }}
    ];
             
    /**
     * @description Which index column is used for ordering?
     * @type {number}
     */
    orderIndex: number = 2;
    
    /**
     * @description What is the sort order: ASC or DESC?
     * @type {SortOrder}
     */
    orderSort: SortOrder = SortOrder.DESC;
}

export class GlobalViewPerRuleTableDefinition implements TableDefinition {
    
    /**
     * @description List of columns in a table
     * @type {TableColumn[]}
     */
    columns: TableColumn[] = [
        { label: 'Type of items', type: DecorationType.TXT, data: { value: 'name' }},
        { label: 'Why are they considered bad?', type: DecorationType.TXT, data: { value: 'ruleName' }},
        { label: '❌ count', type: DecorationType.NUM, data: { value: 'countBad' }}
    ];
             
    /**
     * @description Which index column is used for ordering?
     * @type {number}
     */
    orderIndex: number = 2;
    
    /**
     * @description What is the sort order: ASC or DESC?
     * @type {SortOrder}
     */
    orderSort: SortOrder = SortOrder.DESC;
}