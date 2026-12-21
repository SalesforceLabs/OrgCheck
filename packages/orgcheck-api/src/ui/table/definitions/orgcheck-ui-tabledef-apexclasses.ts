import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';

export class ApexClassesTableDefinition implements TableDefinition {
    
    /**
     * @description List of columns in a table
     * @type {TableColumn[]}
     */
    columns: TableColumn[] = [
        { label: '#',                      type: DecorationType.IDX },
        { label: 'Score',                  type: DecorationType.SCR,  data: { value: 'score', id: 'id', name: 'name' }},
        { label: 'Name',                   type: DecorationType.URL,  data: { value: 'url', label: 'name' }},
        { label: 'API Version',            type: DecorationType.NUM,  data: { value: 'apiVersion' }, modifier: { valueIfEmpty: 'No version.' }},
        { label: 'Package',                type: DecorationType.TXT,  data: { value: 'package' }},
        { label: 'Class',                  type: DecorationType.CHK,  data: { value: 'isClass' }},
        { label: 'Abst.',                  type: DecorationType.CHK,  data: { value: 'isAbstract' }},
        { label: 'Intf.',                  type: DecorationType.CHK,  data: { value: 'isInterface' }},
        { label: 'Enum',                   type: DecorationType.CHK,  data: { value: 'isEnum' }},
        { label: 'Schdl.',                 type: DecorationType.CHK,  data: { value: 'isSchedulable' }},
        { label: 'REST',                   type: DecorationType.CHK,  data: { value: 'isRestResource' }},
        { label: 'SOAP',                   type: DecorationType.CHK,  data: { value: 'isSoapService' }},
        { label: 'Access',                 type: DecorationType.TXT,  data: { value: 'specifiedAccess' }},
        { label: 'Implements',             type: DecorationType.TXTS, data: { values: 'interfaces', value: '.' }},
        { label: 'Extends',                type: DecorationType.TXT,  data: { value: 'extends' }},
        { label: 'Size',                   type: DecorationType.NUM,  data: { value: 'length' }},
        { label: 'Hardcoded URLs',         type: DecorationType.TXTS, data: { values: 'hardCodedURLs', value: '.' }},
        { label: 'Hardcoded IDs',          type: DecorationType.TXTS, data: { values: 'hardCodedIDs', value: '.' }},
        { label: 'Methods',                type: DecorationType.NUM,  data: { value: 'methodsCount' }},
        { label: 'Inner Classes',          type: DecorationType.NUM,  data: { value: 'innerClassesCount' }},
        { label: 'Annotations',            type: DecorationType.TXTS, data: { values: 'annotations', value: '.' }},
        { label: 'Sharing',                type: DecorationType.TXT,  data: { value: 'specifiedSharing' }, modifier: { valueIfEmpty: 'Not specified.' }},
        { label: 'Scheduled',              type: DecorationType.CHK,  data: { value: 'isScheduled' }},
        { label: 'Coverage (>75%)',        type: DecorationType.PRC,  data: { value: 'coverage' }, modifier: { valueIfEmpty: 'No coverage!' }},
        { label: 'Editable Related Tests', type: DecorationType.URLS, data: { values: 'relatedTestClassRefs', value: 'url', label: 'name' }},
        { label: 'Using',                  type: DecorationType.NUM,  data: { value: 'dependencies.using.length' }},
        { label: 'Referenced in',          type: DecorationType.NUM,  data: { value: 'dependencies.referenced.length' }, modifier: { minimum: 1, valueBeforeMin: 'Not referenced anywhere.', valueIfEmpty: 'N/A' }},
        { label: 'Dependencies',           type: DecorationType.DEP,  data: { value: 'dependencies', id: 'id', name: 'name' }},
        { label: 'Created date',           type: DecorationType.DTM,  data: { value: 'createdDate' }},
        { label: 'Modified date',          type: DecorationType.DTM,  data: { value: 'lastModifiedDate' }}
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