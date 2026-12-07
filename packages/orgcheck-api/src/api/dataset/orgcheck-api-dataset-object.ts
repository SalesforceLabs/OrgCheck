import { Dataset } from 'src/api/core/dataset/orgcheck-api-dataset';
import { MediumProcessor } from 'src/api/core/orgcheck-api-processor';
import { SfdcObject } from 'src/api/data/orgcheck-api-data-object';
import { SfdcField } from 'src/api/data/orgcheck-api-data-field';
import { SfdcFieldSet } from 'src/api/data/orgcheck-api-data-fieldset';
import { SfdcPageLayout } from 'src/api/data/orgcheck-api-data-pagelayout';
import { SfdcLimit } from 'src/api/data/orgcheck-api-data-limit';
import { SfdcValidationRule } from 'src/api/data/orgcheck-api-data-validationrule';
import { SfdcWebLink } from 'src/api/data/orgcheck-api-data-weblink';
import { SfdcRecordType } from 'src/api/data/orgcheck-api-data-recordtype';
import { SfdcObjectRelationShip } from 'src/api/data/orgcheck-api-data-objectrelationship';
import { SalesforceMetadataTypes } from 'src/api/core/salesforce/orgcheck-api-salesforce-metadatatypes';
import { SalesforceManagerIntf } from 'src/api/core/salesforce/orgcheck-api-salesforcemanager';
import { DataAliases } from 'src/api/core/data/orgcheck-api-data-aliases';
import { DataFactoryIntf } from 'src/api/core/data/orgcheck-api-datafactory';
import { SimpleLoggerIntf } from 'src/api/core/logger/orgcheck-api-logger';
import { CodeScanner } from 'src/api/core/orgcheck-api-codescanner';
import { OrgCheckGlobalParameter } from 'src/api/core/orgcheck-api-globalparameter';

export class DatasetObject implements Dataset {

    /**
     * @description Run the dataset and return the result
     * @param {SalesforceManagerIntf} sfdcManager - The salesforce manager to use
     * @param {DataFactoryIntf} dataFactory - The data factory to use
     * @param {SimpleLoggerIntf} logger - Logger
     * @param {Map<string, any>} parameters - The parameters
     * @returns {Promise<SfdcObject>} The result of the dataset
     */
    async run(sfdcManager: SalesforceManagerIntf, dataFactory: DataFactoryIntf, logger: SimpleLoggerIntf, parameters: Map<string, unknown>): Promise<SfdcObject> {

        const fullObjectApiName = OrgCheckGlobalParameter.getSObjectName(parameters as unknown as Map<string, string>);

        // Checking parameters
        if (fullObjectApiName === undefined || typeof fullObjectApiName !== 'string') {
            throw new Error(`DatasetObject: No object were provided in the parameters.`);
        }

        // Init the factories
        const fieldDataFactory = dataFactory.getInstance(DataAliases.SfdcField);
        const fieldSetDataFactory = dataFactory.getInstance(DataAliases.SfdcFieldSet);
        const layoutDataFactory = dataFactory.getInstance(DataAliases.SfdcPageLayout);
        const limitDataFactory = dataFactory.getInstance(DataAliases.SfdcLimit);
        const validationRuleDataFactory = dataFactory.getInstance(DataAliases.SfdcValidationRule);
        const webLinkDataFactory = dataFactory.getInstance(DataAliases.SfdcWebLink);
        const recordTypeDataFactory = dataFactory.getInstance(DataAliases.SfdcRecordType);
        const relationshipDataFactory = dataFactory.getInstance(DataAliases.SfdcObjectRelationShip);
        const objectDataFactory = dataFactory.getInstance(DataAliases.SfdcObject);

        const results = await Promise.all([
            sfdcManager.describe(fullObjectApiName, logger),
            sfdcManager.soqlQuery([{
                tooling: true, // We need the tooling to get the Description, ApexTriggers, FieldSets, ... which are not accessible from REST API)
                string: 'SELECT Id, DurableId, DeveloperName, Description, NamespacePrefix, ExternalSharingModel, InternalSharingModel, LastModifiedDate, ' +
                            '(SELECT Id, Status FROM ApexTriggers), ' +
                            '(SELECT Id, MasterLabel, Description FROM FieldSets), ' +
                            '(SELECT Id, Name, LayoutType FROM Layouts), ' +
                            '(SELECT DurableId, Label, Max, Remaining, Type FROM Limits), ' +
                            '(SELECT Id, Active, Description, ErrorDisplayField, ErrorMessage, ValidationName, NamespacePrefix, CreatedDate, LastModifiedDate FROM ValidationRules), ' +
                            '(SELECT Id, Name, Url, LinkType, OpenType, Description, CreatedDate, LastModifiedDate, NamespacePrefix FROM WebLinks) ' +
                        'FROM EntityDefinition ' +
                        `WHERE QualifiedApiName = '${fullObjectApiName}' ` +
                        'LIMIT 1' // We should get zero or one record, not more!
            }, {
                tooling: true,
                string: 'SELECT DurableId, QualifiedApiName, Description, IsIndexed ' +
                        'FROM FieldDefinition '+
                        `WHERE EntityDefinition.QualifiedApiName = '${fullObjectApiName}' `,
                queryMoreField: 'DurableId' // FieldDefinition does not support calling QueryMore, use the custom instead
            }, {
                string: 'SELECT TableEnumOrId, Id ' + // TableEnumOrId = EntityDefinition.QualifiedApiName
                        'FROM WorkflowRule ' +
                        `WHERE TableEnumOrId = '${fullObjectApiName}' `,
                tooling: true,
            }], logger),
            sfdcManager.recordCount(fullObjectApiName, logger)
        ]);

        // the first promise was describe
        // so we initialize the object with the first result
        const sobjectDescribed = results[0]; 
        const sobjectType = sfdcManager.getObjectType(sobjectDescribed.name as string, sobjectDescribed.customSetting as boolean);

        // the second promise was three soql queries on EntityDefinition, on FieldDefinition and on WorkflowRule
        // so the first query response should be an EntityDefinition record corresponding to the object we want.
        const entity = results[1][0][0];
        if (!entity) { // If that entity was not found in the tooling API
            throw new TypeError(`No entity definition record found for: ${fullObjectApiName}`)
        }
        // the second query response should be a list of FieldDefinition records corresponding to the fields of the object
        const fields = results[1][1]; 
        // and the third query response should be a list of WorkflowRule records corresponding to the workflows of the object
        const workflowRules = results[1][2];
                
        // the third promise is the number of records!!
        const recordCount = results[2]; 

        // fields (standard and custom)
        const customFieldIds: string[] = []; 
        const standardFieldsMapper = new Map();
        await MediumProcessor.forEach(fields, async (f: Record<string, unknown>) => {
            if (f && f.DurableId) {
                const durableId = f.DurableId as string;
                const id = sfdcManager.caseSafeId(durableId.split('.')[1]);
                if (durableId.includes('.00N')) {
                    customFieldIds.push(id);
                } else {
                    standardFieldsMapper.set(f.QualifiedApiName, { 
                        id: id,
                        description: f.Description,
                        isIndexed: f.IsIndexed
                    });
                }
            }
        });
        const standardSystemIndexedDateFields: string[] = [];
        const standardFields: SfdcField[] = await MediumProcessor.map(
            sobjectDescribed.fields as Record<string, unknown>[],
            (field: Record<string, unknown>) => {
                // Get information from the standard fields mapper (description, isIndexed and id)
                const fieldMapper = standardFieldsMapper.get(field.name);
                // We are looking for the system datetime standard field that is indexed and is not nullable.
                if (field.nillable === false && field.type === 'datetime' && fieldMapper.isIndexed === true) {
                    standardSystemIndexedDateFields.push(fieldMapper.id);
                }
                return fieldDataFactory.createWithScore({
                    properties: {
                        id: fieldMapper.id,
                        name: field.name, 
                        label: field.label, 
                        description: fieldMapper.description,
                        tooltip: field.inlineHelpText,
                        type: field.type,
                        length: field?.length,
                        isUnique: field.unique,
                        isEncrypted: field.encrypted,
                        isExternalId: field.externalId,
                        isIndexed: fieldMapper.isIndexed,
                        defaultValue: field.defaultValue,
                        formula: field.calculatedFormula,
                        url: sfdcManager.setupUrl(fieldMapper.id, SalesforceMetadataTypes.STANDARD_FIELD, entity.DurableId as string, sobjectType)
                    },
                    dependencyData: { items: new Map(), relationships: [], errors: [] }
                });
            },
            (field: Record<string, unknown>) => standardFieldsMapper.has(field.name)
        );
        if (standardSystemIndexedDateFields.length > 1) {
            // If multiple fields i will not consider CreatedDate (if it exists)
            const createdDateIndex = standardSystemIndexedDateFields.indexOf('CreatedDate');
            if (createdDateIndex > 0) {
                // Remove the CreatedDate from that list if other fields can be used
                standardSystemIndexedDateFields.splice(createdDateIndex, 1);
            }
        }

        // apex triggers
        const apexTriggerRecords = (entity.ApexTriggers as { records?: Record<string, unknown>[] } | undefined)?.records ?? [];
        const apexTriggerIds: string[] = await MediumProcessor.map(
            apexTriggerRecords, 
            (t: Record<string, unknown>) => sfdcManager.caseSafeId(t.Id as string)
        );
        const nbActiveApexTriggers = apexTriggerRecords.filter((t) => t.Status === 'Active').length;
        const nbInactiveApexTriggers = apexTriggerRecords.length - nbActiveApexTriggers;

        // workflow rules
        const workflowRuleIds: string[] = await MediumProcessor.map(
            workflowRules, 
            (wr: Record<string, unknown>) => sfdcManager.caseSafeId(wr.Id as string)
        );

        // field sets
        const fieldSets: SfdcFieldSet[] = await MediumProcessor.map(
            (entity.FieldSets as { records?: Record<string, unknown>[] } | undefined)?.records ?? [],
            (t: Record<string, unknown>) => fieldSetDataFactory.createWithScore({ 
                properties: {
                    id: sfdcManager.caseSafeId(t.Id as string), 
                    label: t.MasterLabel, 
                    description: t.Description,
                    url: sfdcManager.setupUrl(t.Id as string, SalesforceMetadataTypes.FIELD_SET, entity.DurableId as string)
                }
            })
        );

        // page layouts
        const layouts: SfdcPageLayout[] = await MediumProcessor.map(
            (entity.Layouts as { records?: Record<string, unknown>[] } | undefined)?.records ?? [],
            (t: Record<string, unknown>) => layoutDataFactory.createWithScore({ 
                properties: {
                    id: sfdcManager.caseSafeId(t.Id as string), 
                    name: t.Name, 
                    type: t.LayoutType,
                    url: sfdcManager.setupUrl(t.Id as string, SalesforceMetadataTypes.PAGE_LAYOUT, entity.DurableId as string)
                },
                dependencyData: { items: new Map(), relationships: [], errors: [] }
            })
        );
        
        // limits
        const limits: SfdcLimit[] = await MediumProcessor.map(
            (entity.Limits as { records?: Record<string, unknown>[] } | undefined)?.records ?? [],
            (t: Record<string, unknown>) => limitDataFactory.createWithScore({ 
                properties: {
                    id: sfdcManager.caseSafeId(t.DurableId as string), 
                    label: t.Label, 
                    max: t.Max, 
                    remaining: t.Remaining, 
                    used: ((t.Max as number) - (t.Remaining as number)), 
                    usedPercentage: (((t.Max as number) - (t.Remaining as number)) / (t.Max as number)),
                    type: t.Type 
                }
            })
        );
        
        // validation rules
        const validationRules: SfdcValidationRule[] = await MediumProcessor.map(
            (entity.ValidationRules as { records?: Record<string, unknown>[] } | undefined)?.records ?? [],
            (t: Record<string, unknown>) => validationRuleDataFactory.createWithScore({ 
                properties: {
                    id: sfdcManager.caseSafeId(t.Id as string), 
                    name: t.ValidationName, 
                    isActive: t.Active,
                    description: t.Description,
                    errorDisplayField: t.ErrorDisplayField,
                    errorMessage: t.ErrorMessage,
                    package: (t.NamespacePrefix || ''),
                    createdDate: t.CreatedDate, 
                    lastModifiedDate: t.LastModifiedDate,
                    url: sfdcManager.setupUrl(t.Id as string, SalesforceMetadataTypes.VALIDATION_RULE)
                }
            })
        );
        const nbActiveValidationRules = validationRules.filter((t) => t.isActive === true).length;
        const nbInactiveValidationRules = validationRules.length - nbActiveValidationRules;
        
        // weblinks and actions
        const webLinks: SfdcWebLink[] = await MediumProcessor.map(
            (entity.WebLinks as { records?: Record<string, unknown>[] } | undefined)?.records ?? [],
            (t: Record<string, unknown>) => webLinkDataFactory.createWithScore({ 
                properties: {
                    id: sfdcManager.caseSafeId(t.Id as string), 
                    name: t.Name, 
                    hardCodedURLs: CodeScanner.FindHardCodedURLs(t.Url as string),
                    hardCodedIDs: CodeScanner.FindHardCodedIDs(t.Url as string),
                    type: t.LinkType,
                    behavior: t.OpenType,
                    package: (t.NamespacePrefix || ''),
                    createdDate: t.CreatedDate,
                    lastModifiedDate: t.LastModifiedDate,
                    description: t.Description,                
                    url: sfdcManager.setupUrl(t.Id as string, SalesforceMetadataTypes.WEB_LINK, entity.DurableId as string)
                },
                dependencyData: { items: new Map(), relationships: [], errors: [] }
            })
        );
        
        // record types
        const recordTypes: SfdcRecordType[] = await MediumProcessor.map(
            sobjectDescribed.recordTypeInfos as Record<string, unknown>[],
            (t: Record<string, unknown>) => recordTypeDataFactory.createWithScore({ 
                properties: {
                    id: sfdcManager.caseSafeId(t.recordTypeId as string), 
                    name: t.name, 
                    developerName: t.developerName, 
                    isActive: t.active,
                    isAvailable: t.available,
                    isDefault: t.defaultRecordTypeMapping,
                    url: sfdcManager.setupUrl(t.recordTypeId as string, SalesforceMetadataTypes.RECORD_TYPE, entity.DurableId as string)
                }
            })
        );
        
        // relationships
        const relationships: SfdcObjectRelationShip[] = await MediumProcessor.map(
            sobjectDescribed.childRelationships as Record<string, unknown>[],
            (relationship: Record<string, unknown>) => relationshipDataFactory.createWithScore({ 
                properties: {
                    name: relationship.relationshipName,
                    childObject: relationship.childSObject,
                    fieldName: relationship.field,
                    isCascadeDelete: relationship.cascadeDelete,
                    isRestrictedDelete: relationship.restrictedDelete
                }
            }),
            (relationship: Record<string, unknown>) => relationship.relationshipName !== null
        );

        logger?.log(`Getting usage information about: ${fullObjectApiName}...`);
        let lastModifiedRecordDate: number | undefined = undefined;
        if ((recordCount > 0 && standardSystemIndexedDateFields.length > 0)) {
            // extract the last field (should be the last modified field / sysmoddate, or if not present/indexed created date at least)
            const dateField: string = standardSystemIndexedDateFields.pop() as string;
            const usageResults = await sfdcManager.soqlQuery([{
                string: `SELECT ${dateField} ` +
                        `FROM ${fullObjectApiName} ` +
                        `ORDER BY ${dateField} DESC ` +
                        'LIMIT 1',
                byPasses: '*'
            }], logger);
            lastModifiedRecordDate = usageResults[0]?.[0]?.[dateField] as number | undefined;
        }

        // Create the object
        const object: SfdcObject = objectDataFactory.createWithScore({
            properties: {
                id: entity.DurableId,
                label: sobjectDescribed.label,
                labelPlural: sobjectDescribed.labelPlural,
                isCustom: sobjectDescribed.custom,
                isFeedEnabled: sobjectDescribed.feedEnabled,
                isMostRecentEnabled: sobjectDescribed.mruEnabled,
                isSearchable: sobjectDescribed.searchable,
                keyPrefix: sobjectDescribed.keyPrefix,
                name: entity.DeveloperName,
                apiname: sobjectDescribed.name,
                package: (entity.NamespacePrefix || ''),
                typeId: sobjectType,
                description: entity.Description,
                externalSharingModel: entity.ExternalSharingModel,
                internalSharingModel: entity.InternalSharingModel,
                apexTriggerIds: apexTriggerIds,
                nbApexTriggers: nbActiveApexTriggers + nbInactiveApexTriggers,
                nbActiveApexTriggers: nbActiveApexTriggers,
                nbInactiveApexTriggers: nbInactiveApexTriggers,
                fieldSets: fieldSets,
                limits: limits,
                layouts: layouts,
                nbPageLayouts: layouts?.length ?? 0,
                validationRules: validationRules,
                nbValidationRules: nbActiveApexTriggers + nbInactiveApexTriggers,
                nbActiveValidationRules: nbActiveValidationRules,
                nbInactiveValidationRules: nbInactiveValidationRules,
                webLinks: webLinks,
                standardFields: standardFields,
                customFieldIds: customFieldIds,
                nbCustomFields: customFieldIds?.length ?? 0,
                recordTypes: recordTypes,
                nbRecordTypes: recordTypes?.length ?? 0,
                relationships: relationships,
                workflowRuleIds: workflowRuleIds,
                nbWorkflowRules: workflowRuleIds?.length ?? 0,
                recordCount: recordCount,
                lastModifiedRecordDate: lastModifiedRecordDate,
                lastModifiedDate: entity.LastModifiedDate,
                url: sfdcManager.setupUrl(entity.Id as string, sobjectType)
            }
        });

        // Return data as object (and not as a map!!!)
        logger?.log(`Done.`);
        return object;
    } 
}