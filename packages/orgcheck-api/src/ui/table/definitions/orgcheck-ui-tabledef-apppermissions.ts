import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';
import { DataMatrixIntf } from 'src/api/core/data/orgcheck-api-data-matrix';
import { Orientation } from '../column/orgcheck-ui-table-orientation';

export class AppPermissionsTableDefinition implements TableDefinition {
    
    private _matrix: DataMatrixIntf;

    /**
     * @description Constructor to specify a datamatrix to use
     * @param {DataMatrixIntf} matrix - DataMatrix to use to generate this table
     */
    constructor(matrix: DataMatrixIntf) {
        this._matrix = matrix;
    }

    /**
     * @description List of columns in a table
     * @type {TableColumn[]}
     */
    get columns(): TableColumn[] { 
        const columns: TableColumn[] = [
            { label: 'Parent',  type: DecorationType.URL, data: { value: 'header.url', label: 'header.name' }},
            { label: 'Package', type: DecorationType.TXT, data: { value: 'header.package' }},
            { label: 'Type',    type: DecorationType.TXT, data: { value: 'header.type' }},
            { label: 'Custom',  type: DecorationType.CHK, data: { value: 'header.isCustom' }}
        ];
        if (this._matrix) {
            (this._matrix.columnHeaders as { id: string; label: string; }[]) // returns an array of Object like {id: string, label: string} representing an Application
                .sort((a, b) => { 
                    return a.label < b.label ? -1: 1; 
                })
                .forEach((app) => {
                    columns.push({ 
                        label: app.label, 
                        type: DecorationType.TXT, 
                        data: { 
                            value: `data.${app.id}` 
                        }, 
                        orientation: Orientation.VERTICAL 
                    });
                });
        }
        return columns;

    };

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