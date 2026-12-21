import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { TableDefinition } from 'src/ui/table/orgcheck-ui-table-definition';
import { SortOrder } from 'src/ui/table/orgcheck-ui-table-sortorder';
import { TableColumn } from 'src/ui/table/column/orgcheck-ui-table-column';

export class FlowsTableDefinition implements TableDefinition {
    
    /**
     * @description List of columns in a table
     * @type {TableColumn[]}
     */
    columns: TableColumn[] = [
        { label: '#',                                                 type: DecorationType.IDX },
        { label: 'Score',                                             type: DecorationType.SCR, data: { value: 'score', id: 'id', name: 'name' }},
        { label: 'Name',                                              type: DecorationType.URL, data: { value: 'url', label: 'name' }},
        { label: 'API Version',                                       type: DecorationType.NUM, data: { value: 'apiVersion' }, modifier: { valueIfEmpty: 'No version.' }},
        { label: 'Type',                                              type: DecorationType.TXT, data: { value: 'type' }},
        { label: 'Number of versions',                                type: DecorationType.NUM, data: { value: 'versionsCount' }},
        { label: 'Current Version (called `it` in the next columns)', type: DecorationType.URL, data: { value: 'currentVersionRef.url', label: 'currentVersionRef.name' }},
        { label: 'Is it Active?',                                     type: DecorationType.CHK, data: { value: 'isVersionActive' }},
        { label: 'Is it the Latest?',                                 type: DecorationType.CHK, data: { value: 'isLatestCurrentVersion' }},
        { label: 'Its SObject',                                       type: DecorationType.TXT, data: { value: 'currentVersionRef.sobject' }},
        { label: 'Its trigger type',                                  type: DecorationType.TXT, data: { value: 'currentVersionRef.triggerType' }},
        { label: 'Its record trigger type',                           type: DecorationType.TXT, data: { value: 'currentVersionRef.recordTriggerType' }},
        { label: 'Its Running Mode',                                  type: DecorationType.TXT, data: { value: 'currentVersionRef.runningMode' }, modifier: { valueIfEmpty: 'No mode specified.' }},
        { label: 'Its API Version',                                   type: DecorationType.NUM, data: { value: 'currentVersionRef.apiVersion' }, modifier: { valueIfEmpty: 'No version.' }},
        { label: '# Nodes',                                           type: DecorationType.NUM, data: { value: 'currentVersionRef.totalNodeCount' }},
        { label: '# DML Create Nodes',                                type: DecorationType.NUM, data: { value: 'currentVersionRef.dmlCreateNodeCount' }},
        { label: '# DML Delete Nodes',                                type: DecorationType.NUM, data: { value: 'currentVersionRef.dmlDeleteNodeCount' }},
        { label: '# DML Update Nodes',                                type: DecorationType.NUM, data: { value: 'currentVersionRef.dmlUpdateNodeCount' }},
        { label: '# Screen Nodes',                                    type: DecorationType.NUM, data: { value: 'currentVersionRef.screenNodeCount' }},
        { label: 'Its LFS Violations',                                type: DecorationType.TXTS, data: { values: 'currentVersionRef.lfsViolations', value: 'name' }},
        { label: 'Its created date',                                  type: DecorationType.DTM, data: { value: 'currentVersionRef.createdDate' }},
        { label: 'Its modified date',                                 type: DecorationType.DTM, data: { value: 'currentVersionRef.lastModifiedDate' }},
        { label: 'Its description',                                   type: DecorationType.TXT, data: { value: 'currentVersionRef.description' }, modifier: { maximumLength: 45, valueIfEmpty: 'No description.' }},
        { label: 'Flow created date',                                 type: DecorationType.DTM, data: { value: 'createdDate' }},
        { label: 'Flow modified date',                                type: DecorationType.DTM, data: { value: 'lastModifiedDate' }},
        { label: 'Flow description',                                  type: DecorationType.TXT, data: { value: 'description' }, modifier: { maximumLength: 45, valueIfEmpty: 'No description.' }},
        { label: 'Using',                                             type: DecorationType.NUM, data: { value: 'dependencies.using.length' }},
        { label: 'Referenced in',                                     type: DecorationType.NUM, data: { value: 'dependencies.referenced.length' }, modifier: { minimum: 1, valueBeforeMin: 'Not referenced anywhere.', valueIfEmpty: 'N/A' }},
        { label: 'Dependencies',                                      type: DecorationType.DEP, data: { value: 'dependencies', id: 'currentVersionId', name: 'name' }}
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