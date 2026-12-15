import { DecorationType } from "src/ui/decoration/orgcheck-ui-decoration-type";
import { FormDefinition } from "src/ui/form/orgcheck-ui-form-definition";
import { FormField } from "src/ui/form/orgcheck-ui-form-field";

export class ObjectFormDefinition implements FormDefinition {

    /**
     * @description List of fields in a form
     * @type {FormField[]}
     * @public
     */
    fields: FormField[] = [
        { label: 'API Name',               type: DecorationType.TXT, data: { value: 'apiname' }},
        { label: 'Package',                type: DecorationType.TXT, data: { value: 'package' }},
        { label: 'Singular Label',         type: DecorationType.TXT, data: { value: 'label' }},
        { label: 'Plural Label',           type: DecorationType.TXT, data: { value: 'labelPlural' }},
        { label: 'Description',            type: DecorationType.TXT, data: { value: 'description' }},
        { label: 'Key Prefix',             type: DecorationType.TXT, data: { value: 'keyPrefix' }},
        { label: 'Record Count',           type: DecorationType.NUM, data: { value: 'recordCount' }},
        { label: 'Last Modified Record',   type: DecorationType.NUM, data: { value: 'lastModifiedRecordDate' }},
        { label: 'Object Last Modified',   type: DecorationType.NUM, data: { value: 'lastModifiedDate' }},
        { label: 'Is Custom?',             type: DecorationType.CHK, data: { value: 'isCustom' }},
        { label: 'Feed Enable?',           type: DecorationType.CHK, data: { value: 'isFeedEnabled' }},
        { label: 'Most Recent Enabled?',   type: DecorationType.CHK, data: { value: 'isMostRecentEnabled' }},
        { label: 'Global Search Enabled?', type: DecorationType.CHK, data: { value: 'isSearchable' }},
        { label: 'Internal Sharing',       type: DecorationType.TXT, data: { value: 'internalSharingModel' }},
        { label: 'External Sharing',       type: DecorationType.TXT, data: { value: 'externalSharingModel' } }
    ];
}