import { Form } from "src/ui/form/orgcheck-ui-form";
import { FormDefinition } from "src/ui/form/orgcheck-ui-form-definition";
import { DecorationValueFactory } from "src/ui/decoration/orgcheck-ui-decoration-factory";
import { DecoratedValue } from "src/ui/decoration/orgcheck-ui-decoration-value";
import { DecorationType } from "src/ui/decoration/orgcheck-ui-decoration-type";
import { ExportedTable } from "src/ui/exporter/orgcheck-ui-exporter";

export class FormFactory {

    /**
     * @description Creates a new form instance
     * @param {string} title - The title of the form
     * @param {FormDefinition} definition - The definition of the form
     * @param {unknown} record - The record of the form
     * @returns {Form} The created form instance
     * @static
     * @public
     */
    public static create(title: string, definition: FormDefinition, record: unknown): Form {
        const decoratedData: DecoratedValue[] = [];
        definition.fields.forEach((field) => {
            decoratedData.push(DecorationValueFactory.create(field, record as Record<string, unknown>));
        });
        return {
            name: title,
            definition: definition,
            data: decoratedData
        }
    }

    /**
     * @description Exports the form data
     * @param {Form} form - The form to export
     * @returns {ExportedTable} The exported table data
     * @static
     * @public
     */
    public static export(form: Form): ExportedTable {
        const data: ExportedTable = { 
            label: form?.name ?? '', 
            columns: [ 'Label', 'Value'], 
            rows: [] 
        };
        form?.definition?.fields?.forEach((field, index) => {
            const decoratedValue = form?.data?.[index];
            const value = (decoratedValue?.decoration ?? decoratedValue?.value?.toString() ?? '') as string;
            switch(field.type) {
                //---
                // In case we have a score field, then we want two things (instead of only one)
                // 1- The score
                // 2- The list of bad reason ids
                case DecorationType.SCR: 
                    data.rows.push([ field.label, value ]);
                    data.rows.push([ `${field.label} (Reasons)`, value ]); 
                    break; 
                //---
                // In case we have a URL column (or a multiple URLs column), then we want two things (instead of only one)
                // 1- The label (used as the clickable text of the link)
                // 2- The URL (used as the target of the link)
                case DecorationType.URL:  
                case DecorationType.URLS: 
                    data.rows.push([ `${field.label} (label)`, value ]);
                    data.rows.push([ `${field.label} (URL)`, value ]); 
                    break; 
                //---
                // In case we have the dependency column, then we want to export only the list of items that are USED and REFENRECED
                case DecorationType.DEP: 
                    data.rows.push([ `${field.label} (List of used)`, value ]);
                    data.rows.push([ `${field.label} (List of referenced)`, value ]); 
                    break; 
                //---
                // And for the rest, we only need one column
                default:
                    data.rows.push([ field.label, value ]); 
            }
        });
        return data;
    }
}
    