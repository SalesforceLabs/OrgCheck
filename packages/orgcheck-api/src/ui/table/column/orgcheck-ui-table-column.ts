import { Orientation } from 'src/ui/table/column/orgcheck-ui-table-orientation';
import { DecorationContext } from 'src/ui/decoration/orgcheck-ui-decoration-context';

export interface TableColumn extends DecorationContext {

    /** 
     * @description In which orientation the column should be. This is optional, by default the column will be horizontal.
     * @type {Orientation}
     */
    orientation?: Orientation;
}