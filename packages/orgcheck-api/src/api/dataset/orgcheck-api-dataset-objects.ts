import { DataAliases } from 'src/api/core/data/orgcheck-api-data-aliases';
import { DataFactoryIntf } from 'src/api/core/data/orgcheck-api-datafactory';
import { Dataset } from 'src/api/core/dataset/orgcheck-api-dataset';
import { SimpleLoggerIntf } from 'src/api/core/logger/orgcheck-api-logger';
import { MediumProcessor } from 'src/api/core/orgcheck-api-processor';
import { SalesforceManagerIntf } from 'src/api/core/salesforce/orgcheck-api-salesforcemanager';
import { SfdcObject } from 'src/api/data/orgcheck-api-data-object';
import { OrgCheckGlobalParameter } from 'src/api/core/orgcheck-api-globalparameter';
import { SOQL_IDS_PLACEHOLDER } from 'src/api/core/salesforce/orgcheck-api-salesforcemanager-impl';

// Maximum number of shareable entities sent in one EntityLimit query
const SHAREABLE_ENTITY_BATCH_SIZE = 50;

enum CounterType {
    CUSTOM_FIELDS = 'cf',
    PAGE_LAYOUTS = 'pl',
    RECORD_TYPES = 'rt',
    WORKFLOW_RULES = 'wf',
    ALL_VALIDATION_RULES = 'vr',
    ONLY_ACTIVE_VALIDATION_RULES = 'vra',
    ONLY_INACTIVE_VALIDATION_RULES = 'vri',
    ALL_APEX_TRIGGERS = 'at',
    ONLY_ACTIVE_APEX_TRIGGERS = 'ata',
    ONLY_INACTIVE_APEX_TRIGGERS = 'ati',
    ALL_SHARING_RULES = 'sr',
    ONLY_CRITERIA_BASED_SHARING_RULES = 'src',
    RECORD_COUNT = 'recordCount',
}

/**
 * @description Collection of counters to facilitate the code
 */
class CounterCollection {
    
    /*
    * @description Internal map of counters
    * @type {Map<string, number>}
    * @private
    */
    private _map: Map<string, number> = new Map();

    /*
    * @description Internal getter for key
    * @param {string} name
    * @param {string} type
    * @returns {string} The internal key for the map
    * @private
    */
    private _getKey(name: string, type: string): string {
        return `${name}-${type}`;
    }

    /*
    * @description Add a value to the counter and return the new value, if the counter does not exist, it is created with the value
    * @param {string} name
    * @param {string} type
    * @param {number} value
    * @returns {number} The new value of the counter
    * @public
    */
    public addTo(name: string, type: string, value: number): number {
        const key: string = this._getKey(name, type);
        const oldvalue: number = (this._map.get(key) ?? 0);
        const newvalue: number = oldvalue + value;
        this._map.set(key, newvalue);
        return newvalue;
    }

    /*
    * @description Get the value of the counter
    * @param {string} name
    * @param {string} type
    * @returns {number} The value of the counter
    * @public
    */
    public getValueOf(name: string, type: string): number {
        return this._map.get(this._getKey(name, type)) ?? 0;
    }

}

export class DatasetObjects implements Dataset {

    /**
     * @description Run the dataset and return the result
     * @param {SalesforceManagerIntf} sfdcManager - The salesforce manager to use
     * @param {DataFactoryIntf} dataFactory - The data factory to use
     * @param {SimpleLoggerIntf} logger - Logger
     * @param {Map<string, any>} parameters - The parameters
     * @returns {Promise<Map<string, SfdcObject>>} The result of the dataset
     */
    async run(sfdcManager: SalesforceManagerIntf, dataFactory: DataFactoryIntf, logger: SimpleLoggerIntf, parameters: Map<string, unknown>): Promise<Map<string, SfdcObject>> {

        const isFull: boolean = OrgCheckGlobalParameter.getObjectsMode(parameters as Map<string, string>) === OrgCheckGlobalParameter.OBJECTS_MODE_FULL

        // Init the factory and records
        const objectDataFactory = dataFactory.getInstance(DataAliases.SfdcObject);

        // Two actions to perform in parallel, global describe and an additional entity definition soql query
        logger?.log(`Performing a global describe and in parallel a SOQL query to EntityDefinition...`);            
        const results = await Promise.all([
            
            // Requesting information from the current salesforce org
            sfdcManager.describeGlobal(logger), // not using tooling api !!!

            // Some information are not in the global describe, we need to append them 
            sfdcManager.soqlQuery([{
                // Global EntityDefinition soql query
                string: 'SELECT DurableId, NamespacePrefix, DeveloperName, QualifiedApiName, ' +
                            'ExternalSharingModel, InternalSharingModel, LastModifiedDate ' +
                        'FROM EntityDefinition ' +
                        `WHERE KeyPrefix <> null ` +
                        `AND DeveloperName <> null ` +
                        `AND (NOT(KeyPrefix IN ('00a', '017', '02c', ${isFull ? '' : `'02e',`} '0D5', '1CE'))) `+
                                // 00a	*Comment for custom objects
                                // 017	*History for custom objects
                                // 02c	*Share for custom objects
                                // 02e  *OwnerSharingRule for custom objects --> in FULL mode we keep them!!
                                // 0D5	*Feed for custom objects
                                // 1CE	*Event for custom objects
                        `AND (NOT(QualifiedApiName LIKE '%_hd')) `,
                                // We want to filter out trending historical objects
                tooling: true, // Using Tooling to get the Activity object
                queryMoreField: 'DurableId' // entityDef does not support calling QueryMore, use the custom instead
            }], logger)
        ]);

        const objectsDescription = results[0]; 
        const entities = results[1][0];

        const entitiesByName = {};
        const shareableEntities: string[] = [];
        const counters = new CounterCollection();
        const qualifiedApiNames = (await MediumProcessor.map(
            entities as { DurableId: string; QualifiedApiName: string; }[],
            (record: { DurableId: string, QualifiedApiName: string }) => { 
                if (isFull === true && record.DurableId?.endsWith('OwnerSharingRule')) {
                    shareableEntities.push(record.DurableId?.replace(/\.?OwnerSharingRule$/,''));
                    return undefined;
                } else {
                    entitiesByName[record.QualifiedApiName] = record; 
                    return record.QualifiedApiName;
                }
            }
        )).filter(r => r !== undefined);

        if (isFull === true) {

            const extraResults = await sfdcManager.soqlQuery([
                {
                    // Get the number of custom fields per object
                    string: 'SELECT EntityDefinitionId, COUNT(Id) NbCustomFields ' + // EntityDefinitionId = EntityDefinition.DurableId
                            'FROM CustomField ' +
                            'GROUP BY EntityDefinitionId',
                    tooling: true,
                    queryMoreField: 'CreatedDate' // entityDef does not support calling QueryMore, use the custom instead
                }, {
                    // Get the number of page layouts per object
                    string: 'SELECT EntityDefinitionId, COUNT(Id) NbPageLayouts ' + // EntityDefinitionId = EntityDefinition.DurableId
                            'FROM Layout ' +
                            'GROUP BY EntityDefinitionId',
                    tooling: true,
                    queryMoreField: 'CreatedDate' // entityDef does not support calling QueryMore, use the custom instead
                }, {
                    // Get the number of record types per object
                    string: 'SELECT EntityDefinitionId, COUNT(Id) NbRecordTypes ' + // EntityDefinitionId = EntityDefinition.DurableId
                            'FROM RecordType ' +
                            'GROUP BY EntityDefinitionId',
                    tooling: true,
                    queryMoreField: 'CreatedDate' // entityDef does not support calling QueryMore, use the custom instead
                }, {
                    // Get the number of workflow rules per object
                    string: 'SELECT TableEnumOrId, COUNT(Id) NbWorkflowRules ' + // TableEnumOrId = EntityDefinition.QualifiedApiName
                            'FROM WorkflowRule ' +
                            'GROUP BY TableEnumOrId',
                    tooling: true,
                    queryMoreField: 'CreatedDate' // entityDef does not support calling QueryMore, use the custom instead
                }, {
                    // Get the number of validation rules per object and activation state
                    string: 'SELECT EntityDefinitionId, Active, COUNT(Id) NbValidationRules ' + // EntityDefinitionId = EntityDefinition.DurableId
                            'FROM ValidationRule ' +
                            'GROUP BY EntityDefinitionId, Active',
                    tooling: true,
                    queryMoreField: 'CreatedDate' // entityDef does not support calling QueryMore, use the custom instead
                }, {
                    // Get the number of apex triggers per object and status (Active / not Active)
                    string: 'SELECT EntityDefinitionId, Status, COUNT(Id) NbTriggers ' + // EntityDefinitionId = EntityDefinition.DurableId
                            'FROM ApexTrigger ' +
                            'GROUP BY EntityDefinitionId, Status',
                    tooling: true,
                    queryMoreField: 'CreatedDate' // entityDef does not support calling QueryMore, use the custom instead
                }, {
                    string: `SELECT EntityDefinitionId, Type, Max, Remaining `+
                            `FROM EntityLimit `+
                            `WHERE EntityDefinitionId IN (${SOQL_IDS_PLACEHOLDER}) `+
                            `AND Type IN ('SharingRules', 'CbsSharingRules') `,
                    ids: shareableEntities,
                    maxIds: SHAREABLE_ENTITY_BATCH_SIZE,
                    tooling: true
                }
            ], logger);

            const nbCustomFieldsPerEntity = extraResults[0];
            const nbPageLayoutsPerEntity = extraResults[1];
            const nbRecordTypesPerEntity = extraResults[2];
            const nbWorkflowRulesPerEntity = extraResults[3];
            const nbValidationRulesPerEntity = extraResults[4];
            const nbTriggersPerEntity = extraResults[5];
            const limitsPerEntity = extraResults[6].filter((r: Record<string, unknown>) => r.Max !== r.Remaining); // only keep the interesting records

            await Promise.all([
                MediumProcessor.forEach(nbCustomFieldsPerEntity, (r: Record<string, unknown>) => {
                    counters.addTo(r.EntityDefinitionId as string, CounterType.CUSTOM_FIELDS, r.NbCustomFields as number)
                }),
                MediumProcessor.forEach(nbPageLayoutsPerEntity, (r: Record<string, unknown>) => {
                    counters.addTo(r.EntityDefinitionId as string, CounterType.PAGE_LAYOUTS, r.NbPageLayouts as number)
                }),
                MediumProcessor.forEach(nbRecordTypesPerEntity, (r: Record<string, unknown>) => {
                    counters.addTo(r.EntityDefinitionId as string, CounterType.RECORD_TYPES, r.NbRecordTypes as number)
                }),
                MediumProcessor.forEach(nbWorkflowRulesPerEntity, (r: Record<string, unknown>) => {
                    counters.addTo(r.TableEnumOrId as string, CounterType.WORKFLOW_RULES, r.NbWorkflowRules as number)
                }),
                MediumProcessor.forEach(nbValidationRulesPerEntity, (r: Record<string, unknown>) => {
                    counters.addTo(r.EntityDefinitionId as string, CounterType.ALL_VALIDATION_RULES, r.NbValidationRules as number);
                    if (r.Active === true) {
                        counters.addTo(r.EntityDefinitionId as string, CounterType.ONLY_ACTIVE_VALIDATION_RULES, r.NbValidationRules as number);
                    } else {
                        counters.addTo(r.EntityDefinitionId as string, CounterType.ONLY_INACTIVE_VALIDATION_RULES, r.NbValidationRules as number);
                    }
                }),
                MediumProcessor.forEach(nbTriggersPerEntity, (r: Record<string, unknown>) => {
                    counters.addTo(r.EntityDefinitionId as string, CounterType.ALL_APEX_TRIGGERS, r.NbTriggers as number);
                    if (r.Status === 'Active') {
                        counters.addTo(r.EntityDefinitionId as string, CounterType.ONLY_ACTIVE_APEX_TRIGGERS, r.NbTriggers as number);
                    } else {
                        counters.addTo(r.EntityDefinitionId as string, CounterType.ONLY_INACTIVE_APEX_TRIGGERS, r.NbTriggers as number);
                    }
                }),
                MediumProcessor.forEach(limitsPerEntity, (r: Record<string, unknown>) => {
                    if (r.Type === 'SharingRules' || r.Type === 'CbsSharingRules') {
                        const used: number = (r.Max as number) - (r.Remaining as number);
                        const type = (r.Type === 'SharingRules') ? CounterType.ALL_SHARING_RULES : CounterType.ONLY_CRITERIA_BASED_SHARING_RULES;
                        counters.addTo(r.EntityDefinitionId as string, type, used);
                    }
                })
            ])
        }

        // Create the map
        logger?.log(`Parsing ${objectsDescription?.length} objects...`);
        const objects: Map<string, SfdcObject> = new Map(await MediumProcessor.map(
            objectsDescription,
            (object: Record<string, unknown>) => {

                const type = sfdcManager.getObjectType(object.name as string, Boolean(object.customSetting))
                const entity = entitiesByName[object.name as string];
                const durableId = entity.DurableId;

                // Create the instance
                const obj: SfdcObject = objectDataFactory.createWithScore({
                    properties: {
                        id: object.name,
                        label: object.label,
                        name: entity.DeveloperName,
                        apiname: object.name,
                        package: (entity.NamespacePrefix || ''),
                        typeId: type,
                        externalSharingModel: entity.ExternalSharingModel,
                        internalSharingModel: entity.InternalSharingModel,
                        nbCustomFields: counters.getValueOf(durableId, CounterType.CUSTOM_FIELDS),
                        nbPageLayouts: counters.getValueOf(durableId, CounterType.PAGE_LAYOUTS),
                        nbRecordTypes: counters.getValueOf(durableId, CounterType.RECORD_TYPES),
                        nbWorkflowRules: counters.getValueOf(object.name as string, CounterType.WORKFLOW_RULES),
                        nbValidationRules: counters.getValueOf(durableId, CounterType.ALL_VALIDATION_RULES),
                        nbActiveValidationRules: counters.getValueOf(durableId, CounterType.ONLY_ACTIVE_VALIDATION_RULES),
                        nbInactiveValidationRules: counters.getValueOf(durableId, CounterType.ONLY_INACTIVE_VALIDATION_RULES),
                        nbApexTriggers: counters.getValueOf(durableId, CounterType.ALL_APEX_TRIGGERS),
                        nbActiveApexTriggers: counters.getValueOf(durableId, CounterType.ONLY_ACTIVE_APEX_TRIGGERS),
                        nbInactiveApexTriggers: counters.getValueOf(durableId, CounterType.ONLY_INACTIVE_APEX_TRIGGERS),
                        nbOwnershipBasedSharingRules: counters.getValueOf(durableId, CounterType.ALL_SHARING_RULES) - counters.getValueOf(durableId, CounterType.ONLY_CRITERIA_BASED_SHARING_RULES),
                        nbCriteriaBasedSharingRules: counters.getValueOf(durableId, CounterType.ONLY_CRITERIA_BASED_SHARING_RULES),
                        lastModifiedDate: entity.LastModifiedDate,
                        url: sfdcManager.setupUrl(durableId, type)
                    }
                });

                // Add it to the map  
                return [ obj.id, obj ];
            },
            (object: Record<string, unknown>) => {
                return qualifiedApiNames?.includes(object.name as string) ? true : false;
            }
        ));

        // Return data as map
        logger?.log(`Done.`);
        return objects;
    } 
}