import { DataAliases } from 'src/api/core/data/orgcheck-api-data-aliases';
import { DataFactoryIntf } from 'src/api/core/data/orgcheck-api-datafactory';
import { Dataset } from 'src/api/core/dataset/orgcheck-api-dataset';
import { SimpleLoggerIntf } from 'src/api/core/logger/orgcheck-api-logger';
import { MediumProcessor } from 'src/api/core/orgcheck-api-processor';
import { SalesforceMetadataTypes } from 'src/api/core/salesforce/orgcheck-api-salesforce-metadatatypes';
import { SalesforceManagerIntf } from 'src/api/core/salesforce/orgcheck-api-salesforcemanager';
import { SfdcWorkflow } from 'src/api/data/orgcheck-api-data-workflow';
import { SfdcMetadataWorkflow } from 'src/api/core/salesforce/orgcheck-api-salesforce-metadatafromtooling';

export class DatasetWorkflows implements Dataset {

    /**
     * @description Run the dataset and return the result
     * @param {SalesforceManagerIntf} sfdcManager - The salesforce manager to use
     * @param {DataFactoryIntf} dataFactory - The data factory to use
     * @param {SimpleLoggerIntf} logger - Logger
     * @returns {Promise<Map<string, SfdcWorkflow>>} The result of the dataset
     */
    async run(sfdcManager: SalesforceManagerIntf, dataFactory: DataFactoryIntf, logger: SimpleLoggerIntf): Promise<Map<string, SfdcWorkflow>> {

        // First SOQL query
        // (only ids because metadata can't be read via SOQL in bulk!
        logger?.log(`Querying Tooling API about WorkflowRule in the org...`);            
        const results = await sfdcManager.soqlQuery([{
            string: 'SELECT Id FROM WorkflowRule',
            tooling: true
        }], logger);
        
        // List of flow ids
        const workflowRuleRecords = results[0];
        logger?.log(`Parsing ${workflowRuleRecords?.length} workflow rules...`);
        const workflowRuleIds = await MediumProcessor.map(workflowRuleRecords, (record: Record<string, unknown>) => record.Id as string);

        // Init the factory and records
        const workflowDataFactory = dataFactory.getInstance(DataAliases.SfdcWorkflow);

        // Get information about flows and process builders using metadata
        logger?.log(`Calling Tooling API Composite to get more information about these ${workflowRuleIds?.length} workflow rules...`);
        const records = await sfdcManager.readMetadataAtScale('WorkflowRule', workflowRuleIds, [ 'UNKNOWN_EXCEPTION' ], logger);

        // Create the map
        logger?.log(`Parsing ${records?.length} workflows...`);
        const workflows: Map<string, SfdcWorkflow> = new Map(await MediumProcessor.map(records, async (record: Record<string, unknown>) => {

            // Get the ID15 of this user
            const id = sfdcManager.caseSafeId(record.Id as string);

            // Create the instance
            const metadata = record.Metadata as SfdcMetadataWorkflow;
            const workflow: SfdcWorkflow = workflowDataFactory.create({
                properties: {
                    id: id,
                    name: record.FullName,
                    description: metadata.description,
                    isActive: metadata.active,
                    createdDate: record.CreatedDate,
                    lastModifiedDate: record.LastModifiedDate,
                    hasAction: true,
                    futureActions: [],
                    emptyTimeTriggers: [],
                    url: sfdcManager.setupUrl(id, SalesforceMetadataTypes.WORKFLOW_RULE)
                }
            });

            const [ directActions ] = await Promise.all([
                MediumProcessor.map(
                    metadata.actions,
                    (action) => { return { name: action.name, type: action.type } }
                ),
                MediumProcessor.forEach(
                    metadata.workflowTimeTriggers, 
                    (tt) => {
                        const field = tt.offsetFromField || 'TriggerDate';
                        const ttActions = tt.actions;
                        if (ttActions?.length === 0) {
                            workflow.emptyTimeTriggers.push({
                                field: field,
                                delay: `${tt.timeLength} ${tt.workflowTimeTriggerUnit}`
                            });
                        } else {
                            ttActions?.forEach((action) => {
                                workflow.futureActions.push({ 
                                    name: action.name, 
                                    type: action.type, 
                                    field: field,
                                    delay: `${tt.timeLength} ${tt.workflowTimeTriggerUnit}` 
                                });
                            });
                        }
                    }
                )
            ]);
            workflow.actions = directActions;

            // Add number of actions (direct or future)
            workflow.hasAction = (workflow.actions?.length + workflow.futureActions?.length > 0);

            // Compute the score of this item
            workflowDataFactory.computeScore(workflow);

            // Add it to the map  
            return [ workflow.id, workflow ];
        }));

        // Return data as map
        logger?.log(`Done.`);
        return workflows;
    } 
}