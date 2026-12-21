import { FormDefinition } from "src/ui/form/orgcheck-ui-form-definition";
import { DecoratedValue } from "src/ui/decoration/orgcheck-ui-decoration-value";

export interface Form {
    
    /**
     * @description Name of the exported table (like a title)
     * @type {string}
     * @public
     */
    name: string;

    /**
     * @description Definition of the form with fields
     * @type {FormDefinition}
     * @public
     */
    definition: FormDefinition;

    /**
     * @description Data of the form
     * @type {DecoratedValue[]}
     * @public
     */
    data: DecoratedValue[];
}