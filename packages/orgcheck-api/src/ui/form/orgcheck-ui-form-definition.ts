import { FormField } from "src/ui/form/orgcheck-ui-form-field";

export interface FormDefinition {

    /**
     * @description List of fields in a form
     * @type {TableColumn[]}
     * @public
     */
    fields: FormField[];
}