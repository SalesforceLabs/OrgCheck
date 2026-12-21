import { Dataset } from 'src/api/core/dataset/orgcheck-api-dataset';
import { MediumProcessor } from 'src/api/core/orgcheck-api-processor';
import { SfdcObject } from 'src/api/data/orgcheck-api-data-object';
import { SfdcField } from 'src/api/data/orgcheck-api-data-field';
import { SfdcFieldSet } from 'src/api/data/orgcheck-api-data-fieldset';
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
import { DataDependencies } from 'src/api/core/data/orgcheck-api-data-dependencies';
import { SfdcMetadataCustomField, SfdcMetadataFlexiPage, SfdcMetadataPageLayout } from 'src/api/core/salesforce/orgcheck-api-salesforce-metadatafromtooling';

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
        const limitDataFactory = dataFactory.getInstance(DataAliases.SfdcLimit);
        const validationRuleDataFactory = dataFactory.getInstance(DataAliases.SfdcValidationRule);
        const webLinkDataFactory = dataFactory.getInstance(DataAliases.SfdcWebLink);
        const recordTypeDataFactory = dataFactory.getInstance(DataAliases.SfdcRecordType);
        const relationshipDataFactory = dataFactory.getInstance(DataAliases.SfdcObjectRelationShip);
        const objectDataFactory = dataFactory.getInstance(DataAliases.SfdcObject);

        const [ sobjectDescribed, [ entities, fields, workflowRules, flexiPages ], recordCount ] = await Promise.all([
            sfdcManager.describe(fullObjectApiName, logger),
            sfdcManager.soqlQuery([{
                tooling: true, // We need the tooling to get the Description, ApexTriggers, FieldSets, ... which are not accessible from REST API)
                string: 'SELECT Id, DurableId, DeveloperName, Description, NamespacePrefix, ExternalSharingModel, InternalSharingModel, LastModifiedDate, ' +
                            '(SELECT Id, Status FROM ApexTriggers), ' +
                            '(SELECT Id, MasterLabel, Description FROM FieldSets), ' +
                            '(SELECT Id FROM Layouts), ' +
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
            }, {
                tooling: true,
                string: 'SELECT Id, MasterLabel ' +
                        'FROM FlexiPage ' +
                        `WHERE EntityDefinition.QualifiedApiName = '${fullObjectApiName}' `
            }], logger),
            sfdcManager.recordCount(fullObjectApiName, logger)
        ]);

        const sobjectType = sfdcManager.getObjectType(sobjectDescribed.name as string, sobjectDescribed.customSetting as boolean);
        const entity = entities.length === 1 ? entities[0] : undefined;
        if (!entity) { // If that entity was not found in the tooling API
            throw new TypeError(`No entity definition record found for: ${fullObjectApiName}`)
        }

        // ---------------------------------------------------------------------
        // fields (standard and custom)
        // ---------------------------------------------------------------------
        const customFieldIds: string[] = []; 
        const standardFieldsMapper = new Map<string, { id: string; apiName: string; description: string; isIndexed: boolean }>();
        await MediumProcessor.forEach(fields, async (f: Record<string, unknown>) => {
            if (f && f.DurableId) {
                const durableId = f.DurableId as string;
                const id = sfdcManager.caseSafeId(durableId.split('.')[1]);
                if (durableId.includes('.00N')) {
                    customFieldIds.push(id);
                } else {
                    const apiName = f.QualifiedApiName as string;
                    if (apiName) {
                        standardFieldsMapper.set(
                            apiName.toLowerCase(), 
                            { 
                                id: id,
                                apiName: apiName as string,
                                description: f.Description as string,
                                isIndexed: f.IsIndexed as boolean
                            }
                        );
                    }
                }
            }
        });
        // note: standardFieldsMapper is using the QualifiedApiName in lowercase as key

        // ---------------------------------------------------------------------
        // Parsing the rest of the data as fast as we can
        // ---------------------------------------------------------------------
        const apexTriggerRecords = (entity.ApexTriggers as { records?: Record<string, unknown>[] } | undefined)?.records ?? [];
        const nbActiveApexTriggers = apexTriggerRecords.filter((t) => t.Status === 'Active').length;
        const nbInactiveApexTriggers = apexTriggerRecords.length - nbActiveApexTriggers;
        const [ apexTriggerIds,   workflowRuleIds,   fieldSets,    layoutIds,       flexiPageIds,
                limits,           validationRules,   webLinks,     recordTypes,   relationships 
            ] = await Promise.all([
            // APEX TRIGGERS ---
            MediumProcessor.map(apexTriggerRecords, (t: Record<string, unknown>) => sfdcManager.caseSafeId(t.Id as string)) as Promise<string[]>,
            // WORKFLOW RULES ---
            MediumProcessor.map(workflowRules, (wr: Record<string, unknown>) => sfdcManager.caseSafeId(wr.Id as string)) as Promise<string[]>,
            // FIELD SETS ---
            MediumProcessor.map(
                (entity.FieldSets as { records?: Record<string, unknown>[] } | undefined)?.records ?? [],
                (t: Record<string, unknown>) => fieldSetDataFactory.createWithScore({ 
                    properties: {
                        id: sfdcManager.caseSafeId(t.Id as string), 
                        label: t.MasterLabel, 
                        description: t.Description,
                        url: sfdcManager.setupUrl(t.Id as string, SalesforceMetadataTypes.FIELD_SET, entity.DurableId as string)
                    }
                })
            ) as Promise<SfdcFieldSet[]>,
            // PAGE LAYOUTS ---
            MediumProcessor.map(
                (entity.Layouts as { records?: Record<string, unknown>[] } | undefined)?.records ?? [], 
                (l: Record<string, unknown>) => sfdcManager.caseSafeId(l.Id as string)
            ) as Promise<string[]>,
            // FLEXI PAGES ---
            MediumProcessor.map(flexiPages, (t: Record<string, unknown>) => sfdcManager.caseSafeId(t.Id as string)) as Promise<string[]>,
            // LIMITS ---
            MediumProcessor.map(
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
            ) as Promise<SfdcLimit[]>,
            // VALIDATION RULES ---
            MediumProcessor.map(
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
            ) as Promise<SfdcValidationRule[]>,
            // WEB LINKS ---
            MediumProcessor.map(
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
            ) as Promise<SfdcWebLink[]>,
            // RECORD TYPES ---
            MediumProcessor.map(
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
            ) as Promise<SfdcRecordType[]>,
            // RELATIONSHIPS ---
            MediumProcessor.map(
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
            ) as Promise<SfdcObjectRelationShip[]>
        ]);
        const nbActiveValidationRules = validationRules.filter((t) => t.isActive === true).length;
        const nbInactiveValidationRules = validationRules.length - nbActiveValidationRules;

        // ---------------------------------------------------------------------
        // Build standard field dependencies (layouts, flexipages, and custom formula fields)
        // ---------------------------------------------------------------------
        const standardFieldsDependencies: DataDependencies = { items: new Map(), relationships: [], errors: [] };
        logger?.log(`Reading metadata for ${layoutIds.length} layouts, ${flexiPageIds.length} flexipages, and ${customFieldIds.length} custom fields to compute standard field dependencies...`);
        const [ layoutMetadataRecords, flexiPageMetadataRecords, customFieldMetadataRecords ] = await Promise.all([
            sfdcManager.readMetadataAtScale('Layout', layoutIds, '*', logger),
            sfdcManager.readMetadataAtScale('FlexiPage', flexiPageIds, '*', logger),
            sfdcManager.readMetadataAtScale('CustomField', customFieldIds, '*', logger)
        ]);
        const seenRelationships = new Set<string>();
        const addStandardFieldReference = (fieldApiName: string | undefined, refId: string, refName: string, refType: string, refUrl: string) => {
            if (!fieldApiName || !refId) return;
            const fieldInformation = standardFieldsMapper.get(fieldApiName.toLowerCase());
            if (!fieldInformation) return;
            const relationshipKey = `${refId}:${fieldInformation.id}`;
            if (seenRelationships.has(relationshipKey)) return;
            seenRelationships.add(relationshipKey);
            if (!standardFieldsDependencies.items.has(refId)) {
                standardFieldsDependencies.items.set(refId, { id: refId, name: refName, type: refType, url: refUrl });
            }
            standardFieldsDependencies.relationships.push({ id: refId, refId: fieldInformation.id });
        };
        // 1. Page Layouts (layoutSections and miniLayout)
        await MediumProcessor.forEach(
            layoutMetadataRecords,
            (record: Record<string, unknown>) => {
                const layoutId = sfdcManager.caseSafeId(record.Id as string);
                const layoutName = (record.Name as string);
                const layoutUrl = sfdcManager.setupUrl(layoutId, SalesforceMetadataTypes.PAGE_LAYOUT, entity.DurableId as string);
                const metadata = record.Metadata as SfdcMetadataPageLayout;
                metadata?.layoutSections?.forEach((section) => {
                    section?.layoutColumns?.forEach((column) => {
                        column?.layoutItems?.filter((item) => standardFieldsMapper.has(item?.field?.toLowerCase())).forEach((item) => {
                            addStandardFieldReference(item?.field, layoutId, layoutName, SalesforceMetadataTypes.PAGE_LAYOUT, layoutUrl);
                        });
                    });
                });
                metadata?.miniLayout?.fields?.filter((fieldName) => standardFieldsMapper.has(fieldName?.toLowerCase())).forEach((fieldName) => {
                    addStandardFieldReference(fieldName, layoutId, layoutName, SalesforceMetadataTypes.PAGE_LAYOUT, layoutUrl);
                });
            }
        );
        // 2. FlexiPages (Dynamic Forms fieldInstances and visibilityRule criteria)
        const normalizeFlexiPageFieldRef = (raw: string): string => {
            return raw.trim()
                .replace(/^\{!\$Record\./i, '')
                .replace(/^Record\./i, '')
                .replace(/\}$/, '');
        };
        flexiPageMetadataRecords?.forEach((record: Record<string, unknown>) => {
            const pageId = sfdcManager.caseSafeId(record.Id as string);
            const pageName = (record.MasterLabel as string);
            const pageUrl = sfdcManager.setupUrl(pageId, SalesforceMetadataTypes.LIGHTNING_PAGE);
            const metadata = record.Metadata as SfdcMetadataFlexiPage;
            metadata?.flexiPageRegions?.forEach((region) => {
                region?.itemInstances?.forEach((instance) => {
                    const fields = new Set<string>();
                    if (instance?.fieldInstance) {
                        fields.add(normalizeFlexiPageFieldRef(instance?.fieldInstance?.fieldItem));
                    }
                    instance?.fieldInstance?.visibilityRule.criteria.forEach((criterion) => {
                        fields.add(normalizeFlexiPageFieldRef(criterion.leftValue));
                    });
                    instance?.componentInstance?.visibilityRule?.criteria?.forEach((criterion) => {
                        fields.add(normalizeFlexiPageFieldRef(criterion.leftValue));
                    });
                    fields.forEach((field) => {
                        addStandardFieldReference(field, pageId, pageName, SalesforceMetadataTypes.LIGHTNING_PAGE, pageUrl);
                    });
                });
            });
        });
        // 3. Custom Formula Fields
        await MediumProcessor.forEach(
            customFieldMetadataRecords,
            (record: Record<string, unknown>) => {
                const fieldId = sfdcManager.caseSafeId(record.Id as string);
                const fieldName = record.DeveloperName as string;
                const fieldUrl = sfdcManager.setupUrl(fieldId, SalesforceMetadataTypes.CUSTOM_FIELD, entity.DurableId as string, sobjectType);
                const metadata = record.Metadata as SfdcMetadataCustomField;
                if (metadata?.formula) {
                    const formulaWithoutComments = CodeScanner.RemoveCommentsFromFormula(metadata.formula);
                    const tokens = CodeScanner.FindTokensFromFormula(formulaWithoutComments);
                    tokens.forEach((token) => {
                        addStandardFieldReference(token, fieldId, fieldName, SalesforceMetadataTypes.CUSTOM_FIELD, fieldUrl);
                    });
                }
            }
        );

        const standardSystemIndexedDateFields: string[] = [];
        const standardFields: SfdcField[] = await MediumProcessor.map(
            sobjectDescribed.fields as Record<string, unknown>[],
            (field: Record<string, unknown>) => {
                // Get information from the standard fields mapper (description, isIndexed and id)
                const fieldMapper = standardFieldsMapper.get((field?.name as string).toLowerCase())!;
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
                        isCustom: false,
                        isEditable: false,
                        isUnique: field.unique,
                        isEncrypted: field.encrypted,
                        isExternalId: field.externalId,
                        isIndexed: fieldMapper.isIndexed,
                        defaultValue: field.defaultValue,
                        formula: field.calculatedFormula,
                        url: sfdcManager.setupUrl(fieldMapper.id, SalesforceMetadataTypes.STANDARD_FIELD, entity.DurableId as string, sobjectType)
                    },
                    dependencyData: standardFieldsDependencies,
                    dependencyIdFields: ['name']
                });
            },
            (field: Record<string, unknown>) => standardFieldsMapper.has((field?.name as string).toLowerCase())
        );
        if (standardSystemIndexedDateFields.length > 1) {
            // If multiple fields i will not consider CreatedDate (if it exists)
            const createdDateIndex = standardSystemIndexedDateFields.indexOf('CreatedDate');
            if (createdDateIndex > 0) {
                // Remove the CreatedDate from that list if other fields can be used
                standardSystemIndexedDateFields.splice(createdDateIndex, 1);
            }
        }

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
                layoutIds: layoutIds,
                flexiPageIds: flexiPageIds,
                nbPageLayouts: layoutIds?.length ?? 0,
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