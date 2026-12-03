import { SObjectTypes } from 'src/api/data/orgcheck-api-data-objecttype';
import { SimpleLoggerIntf } from 'src/api/core/logger/orgcheck-api-logger';
import { SalesforceMetadataTypes } from 'src/api/core/salesforce/orgcheck-api-salesforce-metadatatypes';
import { SalesforceWatchDog, SalesforceUsageInformation } from 'src/api/core/salesforce/orgcheck-api-salesforce-watchdog';
import { SalesforceError, SalesforceManagerIntf, SalesforceMetadataRequest, SalesforceQueryRequest } from 'src/api/core/salesforce/orgcheck-api-salesforcemanager';
import { SecretSauce } from 'src/api/core/orgcheck-api-secretsauce';
import { SalesforceManagerSetup } from 'src/api/core/setup/orgcheck-api-setup-salesforcemanager';
import { LargeProcessor } from 'src/api/core/orgcheck-api-processor';
import { DataDependencies, DataDependencyItem, DataDependencyItemStatus } from 'src/api/core/data/orgcheck-api-data-dependencies';

/**
 * @description Placeholder used in a SOQL string to tell where the list of ids must be injected
 * @public
 */
export const SOQL_IDS_PLACEHOLDER: string = '{ids}';

/**
 * @description JsForce Query Result
 * @private
 */
interface JsForceQueryResult {
    records: Record<string, unknown>[];
    done: boolean;
    nextRecordsUrl?: string;
}

/**
 * @description JsForce Connection
 * @private
 */
interface JsForceConnection {
    limitInfo?: { apiUsage?: { used?: number; limit?: number } };
    query(soql: string, opts?: { autoFetch?: boolean; headers?: Record<string, string> }): Promise<JsForceQueryResult>;
    queryMore(locator: string): Promise<JsForceQueryResult>;
    search(sosl: string): Promise<{ searchRecords: Record<string, unknown>[] }>;
    request(opts: { url: string; method: string; body?: string; headers?: Record<string, string> }): Promise<Record<string, unknown>>;
    describe(sobjectName: string): Promise<Record<string, unknown>>;
    describeGlobal(): Promise<{ sobjects: Record<string, unknown>[] }>;
    tooling: {
        query(soql: string, opts?: { autoFetch?: boolean; headers?: Record<string, string> }): Promise<JsForceQueryResult>;
        queryMore(locator: string): Promise<JsForceQueryResult>;
        request(opts: { url: string; method: string; body?: string; headers?: Record<string, string> }): Promise<unknown>;
        executeAnonymous(code: string): Promise<{ compiled: boolean; compileProblem?: string | null; exceptionMessage?: string | null; exceptionStackTrace?: string | null }>;
    };
    metadata: {
        list(types: Array<{ type: string }>): Promise<Array<Record<string, unknown>>>;
        read(type: string, members: string[]): Promise<Record<string, unknown> | Record<string, unknown>[]>;
    };
}

/**
 * @description JsForce Library
 * @private
 */
interface JsForceLib {
    Connection: new(opts: Record<string, unknown>) => JsForceConnection;
}

/**
 * @description Maximum number of Ids that is contained per DAPI query
 * @private
 */
const MAX_IDS_IN_DAPI_REQUEST_SIZE: number = 100;

/**
 * @description When requesting a lot of dependencies, we will start the nth first, wait for all them to finish, 
 *                  and continue with the next batch
 * @private
 */
const MAX_DAPI_TOOLING_BATCH_SIZE: number = 500;

/**
 * @description When requesting a lot of metadata "at scale", we will start the nth first, wait for all them to finish, 
 *                  and continue with the next batch
 * @private
 */
const MAX_ATSCALE_TOOLING_BATCH_SIZE: number = 1000;

/**
 * @description When an SObject does not support QueryMore we use an alternative that will gather a maximum number of records
 *                  Where the salesforce maximum is 2000 for EntityDefinition
 * @private
 */
const MAX_NOQUERYMORE_BATCH_SIZE: number = 2000;


/**
 * @description Maximum number of characters of a SOQL query string once URL-encoded. JsForce sends the queries with a GET 
 *                  request (".../query?q=" + encodeURIComponent(soql)). Salesforce recommends limiting the whole URI to 
 *                  2000 characters (the hard limit is 16,384 bytes for the URI and headers together, but the SOQL can be
 *                  rejected before that). So the budget is 2000 minus:
 *                    - about 40 characters for the endpoint (/services/data/vXX.0/tooling/query/?q=)
 *                    - about 200 characters for the code added by the custom queryMore (MAX(field), WHERE field > value, 
 *                      ORDER BY, LIMIT) once encoded
 *                  Note: encodeURIComponent keeps the single quote as is but turns a comma into %2C (3 characters), so a 
 *                  quoted 15-character Id followed by a comma takes 20 characters, i.e. about 85 Ids per query.
 * @see https://developer.salesforce.com/docs/atlas.en-us.salesforce_app_limits_cheatsheet.meta/salesforce_app_limits_cheatsheet/salesforce_app_limits_platform_api.htm
 * @private
 */
const MAX_ENCODED_CHARACTERS_IN_QUERY_STRING: number = 1700;

/**
 * @description Maximum batch size when calling the Query api (saleforce can choose to use less). This is only up to the 
 *                  server to decide how many records it returns
 * @private
 */
const MAX_STANDARDSOQL_BATCH_SIZE: number = 2000;

/**
 * @description Maximum number of members we want per type/request 
 * @private
 */
const MAX_MEMBERS_IN_METADATAAPI_REQUEST_SIZE: number = 10;

/**
 * @description Maximum number of sub queries we want to have in a single composite request
 *              Where the salesforce maximum is 25 BUT ony 5 can be query or sobject operations
 * @private
 * @see https://developer.salesforce.com/docs/atlas.en-us.232.0.api_rest.meta/api_rest/resources_composite_composite.htm
 */
const MAX_COMPOSITE_REQUEST_SIZE: number = 5;

/**
 * @description One sub request of a composite request
 * @private
 */
type CompositeSubRequest = { method: string; url: string; referenceId: string; body?: Record<string, unknown> };

/**
 * @description Body of a composite request
 * @private
 */
type CompositeBody = { allOrNone: boolean; compositeRequest: CompositeSubRequest[] };

/**
 * @description List of the ManageableState values of an item that can still be modified 
 *              in the org (ie. it is not part of a locked installed package)
 * @private
 */
const EDITABLE_MANAGEABLE_STATES: string[] = [ 'unmanaged', 'installedEditable' ];

/**
 * @description Check if a given errorCode can be by-passed
 * @param {string[] | string | undefined} byPasses - The byPasses array (list of errorCode possible values) or string (only one possible value) or a wildcard (all errorCodes are by-passed)
 * @param {string} errorCode - The errorCode to check
 * @returns {boolean} True if the errorCode can be by-passed, false otherwise
 * @private
 */
const IS_THIS_ERROR_CODE_MUST_BE_BYPASSED = (byPasses: string[] | string | undefined, errorCode: string) => {
    if (byPasses) {
        if (Array.isArray(byPasses)) {
            // Is this errorCode included in the byPasses array?
            return byPasses.includes(errorCode);
        } else if (byPasses === '*') {
            // Is the byPasses a wildcard? If so, return true whatever the errorCode is
            return true;
        } else {
            // Otherwise the byPasses a specific errorCode and needs to be check with the errorCode
            return byPasses === errorCode;
        }
    }
    // If no byPasses are provided, return false whatever the errorCode is
    return false;
};

/** 
 * @description Salesforce APIs Manager Implementation with JsForce Connection
 * @public
 */
export class SalesforceManager implements SalesforceManagerIntf {

    /**
     * @description API Version used
     * @type {number}
     * @public
     */
    public readonly apiVersion: number = SecretSauce.CurrentApiVersion;

    /**
     * @description WatchDog to monitor the API Usage
     * @type {SalesforceWatchDog}
     * @private
     */ 
    private _watchDog: SalesforceWatchDog;

    /**
     * @description JsForce Connection
     * @type {JsForceConnection}
     * @private
     */ 
    private _connection: JsForceConnection;

    /**
     * @description Construct the connection manager
     * @param {SalesforceManagerSetup} setup - Setup information to initialiaze this class
     * @public
     */
    constructor(setup: SalesforceManagerSetup) {

        if (!setup) {
            throw new Error(`Can't instanciate a SalesforceManager from an undefined setup.`)
        }

        // The connection we use or create
        let connection: JsForceConnection | undefined;

        if (setup.connection) {

            // ----------------------------------------------------------------------------
            // We will use an existing connection (usefull for SFDX PlugIn)
            // ----------------------------------------------------------------------------

            connection = setup.connection as unknown as JsForceConnection;

        } else {

            // ----------------------------------------------------------------------------
            // We are going to create a new connection based on information in the setup
            // ----------------------------------------------------------------------------

            if (!setup.authenticationOptions) {
                throw new Error(`Can't instanciate a SalesforceManager if a authenticationOptions is undefined in the setup.`)
            }
            if (Object.keys(setup.authenticationOptions).length === 0) {
                throw new Error(`Can't instanciate a SalesforceManager if a authenticationOptions is totally empty in the setup.`)
            }

            // 1. Connection options
            const connectionOptions: { version: string, maxRequest: number, accessToken?: string, oauth2?: { clientId: string, clientSecret: string, redirectUri: string, loginUrl: string } } = {
                version: `${this.apiVersion}.0`,
                maxRequest: 15 // making sure we set it to a reasonable value = 15
            }
            if (setup.authenticationOptions.accessToken) {
                connectionOptions.accessToken = setup.authenticationOptions.accessToken;
            } else {
                if (setup.authenticationOptions.loginUrl === undefined) {
                    throw new Error(`Can't instanciate a SalesforceManager if a authenticationOptions.loginUrl is undefined in the setup.`)
                }
                if (setup.authenticationOptions.clientId === undefined) {
                    throw new Error(`Can't instanciate a SalesforceManager if a authenticationOptions.clientId is undefined in the setup.`)
                }
                if (setup.authenticationOptions.clientSecret === undefined) {
                    throw new Error(`Can't instanciate a SalesforceManager if a authenticationOptions.clientSecret is undefined in the setup.`)
                }
                if (setup.authenticationOptions.redirectUri === undefined) {
                    throw new Error(`Can't instanciate a SalesforceManager if a authenticationOptions.redirectUri is undefined in the setup.`)
                }
                connectionOptions.oauth2 = {
                    loginUrl: setup.authenticationOptions.loginUrl,
                    clientId: setup.authenticationOptions.clientId,
                    clientSecret: setup.authenticationOptions.clientSecret,
                    redirectUri: setup.authenticationOptions.redirectUri
                }
            }

            // 2. Create a JsForce Connection to the current salesforce org
            // In LWS (Lightning Web Security), window is a virtual proxy and assignments made by
            // loadScript-loaded libraries to window.jsforce are not visible across compartments.
            // Salesforce's recommended fix is to use `self`, which refers to the actual global
            // scope shared within the LWS sandbox.
            const jsforce = (typeof self !== 'undefined' && (self as unknown as Record<string, unknown>)?.jsforce) 
                          || (typeof window !== 'undefined' && (window as unknown as Record<string, unknown>)?.jsforce) 
                          || (typeof globalThis !== 'undefined' && (globalThis as unknown as Record<string, unknown>)?.jsforce) 
                          || null;
            if (!jsforce) {
                throw new Error(`jsforce not available`);
            }
            connection = new (jsforce as unknown as JsForceLib).Connection(connectionOptions as Record<string, unknown>);
            if (!connection) {
                throw new Error(`Couldn't instantiate a salesforce Connection with the given factory and options`)
            }
        }

        // Create the WatchDog instance which knows how to retrieve the API Usage from the connection
        this._watchDog = new SalesforceWatchDog(
            () => {
                return { 
                    // please note here we do not use this._connection on purpose
                    used: (connection as JsForceConnection)?.limitInfo?.apiUsage?.used ?? 0, 
                    max: (connection as JsForceConnection)?.limitInfo?.apiUsage?.limit ?? 0
                };
            }
        );

        // Link the connection to the manager
        this._connection = connection;
    }

    /**
     * @see SalesforceManagerIntf.caseSafeId
     * @param {string} id - Salesforce Id
     * @returns {string} Salesforce Id case-safed
     * @public
     */
    public caseSafeId(id: string): string {
        return CASE_SAFE_ID(id);
    }

    /**
     * @description Tells if an item can be modified in the org based on its ManageableState field
     * @param {string} state - The ManageableState value of the item as returned by the API
     * @returns {boolean} True if the item is editable in the org
     * @public
     */
    public isEditableManageableState(state: string): boolean {
        return EDITABLE_MANAGEABLE_STATES.includes(state);
    }

    /**
     * @see SalesforceManagerIntf.setupUrl
     * @param {string} id - Identification of the data to be used in the Setup URL. 
     * @param {string} type - Type of the data to be used to choose the correct URL template
     * @param {string} [parentId] - In case the template URL has a reference to the parent, this optional property will contain the parent identification.
     * @param {string} [parentType] - In case the template URL has a reference to the parent, this optional property will contain the parent type.
     * @returns {string} Setup URL for the given item
     * @public
     */
    public setupUrl(id: string, type: string, parentId?: string, parentType?: string): string {
        // If the salesforce identifier is not set, just return a blank url!
        if (!id) {
            return '';
        }
        switch (type) {
            // FIELD
            case SalesforceMetadataTypes.STANDARD_FIELD:
            case SalesforceMetadataTypes.CUSTOM_FIELD:
            case SalesforceMetadataTypes.ANY_FIELD: {
                switch (parentType) {
                    case SalesforceMetadataTypes.STANDARD_OBJECT:
                    case SalesforceMetadataTypes.CUSTOM_OBJECT:
                    case SalesforceMetadataTypes.KNOWLEDGE_ARTICLE:    return `/lightning/setup/ObjectManager/` + (parentId ? `${parentId}/FieldsAndRelationships/${id}/view` : `page?address=%2F${id}`);
                    case SalesforceMetadataTypes.CUSTOM_BIG_OBJECT:    return `/lightning/setup/BigObjects/page?address=%2F${id}%3Fsetupid%3DBigObjects`;
                    case SalesforceMetadataTypes.CUSTOM_EVENT:         return `/lightning/setup/EventObjects/page?address=%2F${id}%3Fsetupid%3DEventObjects`;
                    case SalesforceMetadataTypes.CUSTOM_SETTING:       return `/lightning/setup/CustomSettings/page?address=%2F${id}%3Fsetupid%3DCustomSettings`;
                    case SalesforceMetadataTypes.CUSTOM_METADATA_TYPE: return `/lightning/setup/CustomMetadata/page?address=%2F${id}%3Fsetupid%3DCustomMetadata`;
                    case SalesforceMetadataTypes.EXTERNAL_OBJECT:      return `/lightning/setup/ExternalObjects/page?address=%2F${id}%3Fsetupid%3DExternalObjects`;
                    default:                                           return `/lightning/setup/ObjectManager/page?address=%2F${id}`;
                }
            }
            // SOBJECT
            case SalesforceMetadataTypes.STANDARD_OBJECT:
            case SalesforceMetadataTypes.CUSTOM_OBJECT:
            case SalesforceMetadataTypes.KNOWLEDGE_ARTICLE:       return `/lightning/setup/ObjectManager/${id}/Details/view`;
            case SalesforceMetadataTypes.CUSTOM_BIG_OBJECT:       return `/lightning/setup/BigObjects/page?address=%2F${id}%3Fsetupid%3DBigObjects`;
            case SalesforceMetadataTypes.CUSTOM_EVENT:            return `/lightning/setup/EventObjects/page?address=%2F${id}%3Fsetupid%3DEventObjects`;
            case SalesforceMetadataTypes.CUSTOM_SETTING:          return `/lightning/setup/CustomSettings/page?address=%2F${id}%3Fsetupid%3DCustomSettings`;
            case SalesforceMetadataTypes.CUSTOM_METADATA_TYPE:    return `/lightning/setup/CustomMetadata/page?address=%2F${id}%3Fsetupid%3DCustomMetadata`;
            case SalesforceMetadataTypes.EXTERNAL_OBJECT:         return `/lightning/setup/ExternalObjects/page?address=%2F${id}%3Fsetupid%3DExternalObjects`;
            // SOBJECT COMPONENTS
            case SalesforceMetadataTypes.PAGE_LAYOUT:             return `/lightning/setup/ObjectManager/` + (parentId ? `${parentId}/PageLayouts/${id}/view` : `page?address=%2F${id}`);
            case SalesforceMetadataTypes.VALIDATION_RULE:         return `/lightning/setup/ObjectManager/page?address=%2F${id}`;
            case SalesforceMetadataTypes.WEB_LINK:                return `/lightning/setup/ObjectManager/` + (parentId ? `${parentId}/ButtonsLinksActions/${id}/view` : `page?address=%2F${id}`);
            case SalesforceMetadataTypes.RECORD_TYPE:             return `/lightning/setup/ObjectManager/` + (parentId ? `${parentId}/RecordTypes/${id}/view` : `page?address=%2F${id}`);
            case SalesforceMetadataTypes.APEX_TRIGGER:            return `/lightning/setup/ObjectManager/` + (parentId ? `${parentId}/ApexTriggers/${id}/view` : `page?address=%2F${id}`);
            case SalesforceMetadataTypes.FIELD_SET:               return `/lightning/setup/ObjectManager/` + (parentId ? `${parentId}/FieldSets/${id}/view` : `page?address=%2F${id}`);
            // SECURITY AND ACCESS
            case SalesforceMetadataTypes.USER:                    return `/lightning/setup/ManageUsers/page?address=%2F${id}%3Fnoredirect%3D1%26isUserEntityOverride%3D1`;
            case SalesforceMetadataTypes.PROFILE:                 return `/lightning/setup/EnhancedProfiles/page?address=%2F${id}`;
            case SalesforceMetadataTypes.PERMISSION_SET:          return `/lightning/setup/PermSets/page?address=%2F${id}`;
            case SalesforceMetadataTypes.PERMISSION_SET_LICENSE:  return `/lightning/setup/PermissionSetLicense/page?address=%2F${id}`;
            case SalesforceMetadataTypes.PERMISSION_SET_GROUP:    return `/lightning/setup/PermSetGroups/page?address=%2F${id}`;
            // BOXES
            case SalesforceMetadataTypes.ROLE:                    return `/lightning/setup/Roles/page?address=%2F${id}`;
            case SalesforceMetadataTypes.PUBLIC_GROUP:            return `/lightning/setup/PublicGroups/page?address=%2Fsetup%2Fown%2Fgroupdetail.jsp%3Fid%3D${id}`;
            case SalesforceMetadataTypes.QUEUE:                   return `/lightning/setup/Queues/page?address=%2Fp%2Fown%2FQueue%2Fd%3Fid%3D${id}`;
            case SalesforceMetadataTypes.TECHNICAL_GROUP:         return '';
            case SalesforceMetadataTypes.EMAIL_TEMPLATE:          return `/lightning/r/EmailTemplate/${id}/view`;
            // SETTING
            case SalesforceMetadataTypes.CUSTOM_LABEL:            return `/lightning/setup/ExternalStrings/page?address=%2F${id}`;
            case SalesforceMetadataTypes.STATIC_RESOURCE:         return `/lightning/setup/StaticResources/page?address=%2F${id}`;
            case SalesforceMetadataTypes.CUSTOM_SITE:             return `/servlet/networks/switch?networkId=${id}&startURL=%2FcommunitySetup%2FcwApp.app%23%2Fc%2Fhome&`;
            case SalesforceMetadataTypes.CUSTOM_TAB:              return `/lightning/setup/CustomTabs/page?address=%2F${id}`;
            // AUTOMATION
            case SalesforceMetadataTypes.FLOW_VERSION:            return `/builder_platform_interaction/flowBuilder.app?flowId=${id}`;
            case SalesforceMetadataTypes.FLOW_DEFINITION:         return `/${id}`;
            case SalesforceMetadataTypes.WORKFLOW_RULE:           return `/lightning/setup/WorkflowRules/page?address=%2F${id}&nodeId=WorkflowRules`;
            // VISUAL COMPONENTS
            case SalesforceMetadataTypes.VISUAL_FORCE_PAGE:       return `/lightning/setup/ApexPages/page?address=%2F${id}`;
            case SalesforceMetadataTypes.VISUAL_FORCE_COMPONENT:  return `/lightning/setup/ApexComponent/page?address=%2F${id}`;
            case SalesforceMetadataTypes.AURA_WEB_COMPONENT:
            case SalesforceMetadataTypes.LIGHTNING_WEB_COMPONENT: return `/lightning/setup/LightningComponentBundles/page?address=%2F${id}`;
            case SalesforceMetadataTypes.LIGHTNING_PAGE:          return `/lightning/setup/ObjectManager/` + (parentId ? `${parentId}/LightningPages/${id}/view` : `page?address=%2F${id}`);
            // APEX PROGAMMATION
            case SalesforceMetadataTypes.APEX_CLASS:              return `/lightning/setup/ApexClasses/page?address=%2F${id}`;
            case SalesforceMetadataTypes.KNOWLEDGE_ARTICLE_VERSION: return `/${id}`;
            case SalesforceMetadataTypes.RELEASE_UPDATE:          return `/lightning/setup/ReleaseUpdates/${id}/detail`;
            // Other types or even undefined type
            default: {
                //console.warn(`Type <${type}> not supported yet. Returning "/id" as url. FYI, id was <${id}>, parentId was <${parentId}> and parentType was <${parentType}>`);
                return `/${id}`;
            }
        }
    }
    
    /**
     * @see SalesforceManagerIntf.getObjectType
     * @param {string} apiName - Developer Name (including the extension of the sobject if it's a custom object)
     * @param {boolean} isCustomSetting - Is this sobject a custom setting?
     * @returns {string} A string representation of the object type
     * @public
     */
    public getObjectType(apiName: string, isCustomSetting: boolean): string {
        if (isCustomSetting === true) return SObjectTypes.CUSTOM_SETTING;
        if (apiName?.endsWith('__c')) return SObjectTypes.CUSTOM_SOBJECT;
        if (apiName?.endsWith('__x')) return SObjectTypes.CUSTOM_EXTERNAL_SOBJECT;
        if (apiName?.endsWith('__mdt')) return SObjectTypes.CUSTOM_METADATA_TYPE;
        if (apiName?.endsWith('__e')) return SObjectTypes.CUSTOM_EVENT;
        if (apiName?.endsWith('__ka')) return SObjectTypes.KNOWLEDGE_ARTICLE;
        if (apiName?.endsWith('__b')) return SObjectTypes.CUSTOM_BIG_OBJECT;
        return SObjectTypes.STANDARD_SOBJECT;
    }

    /**
     * @see SalesforceManagerIntf.dailyApiRequestLimitInformation
     * @returns {SalesforceUsageInformation} Information of the current usage of the Daily Request API
     * @public
     */
    public get dailyApiRequestLimitInformation(): SalesforceUsageInformation {
        return this._watchDog.dailyApiRequestLimitInformation;
    }

    /**
     * @param {boolean | undefined} useTooling - Use the tooling or not
     * @param {string} query - SOQL query string
     * @param {string[] | string | undefined} byPasses - List of error codes to by-pass (list of errorCode possible values or string (only one possible value) or a wildcard (all errorCodes are by-passed))
     * @param {Function} callback - Callback function
     * @returns {Promise<any[]>} List of records
     * @throws {SalesforceError} If an error occurs during the query
     * @async
     * @private
     */
    private async _standardSOQLQuery(useTooling: boolean | undefined, query: string, byPasses: string[] | string | undefined, callback: (nbRecords: number) => void): Promise<Record<string, unknown>[]> {
        // Each query can use the tooling or not, se based on that flag we'll use the right JsForce connection
        const conn = useTooling === true ? this._connection.tooling : this._connection;
        // the records to return
        const allRecords: Record<string, unknown>[] = [];
        // If `locator` is undefined, it means we are calling doNextQuery() the first time
        const doNextQuery = async (locator?: string) => {
            // Let's start to check if we are 'allowed' to use the Salesforce API...
            this._watchDog?.beforeRequest(); // if limit has been reached, an error will be thrown here
            let results;
            if (locator === undefined) {
                // Calling the query the first time
                results = await conn.query(query, { 
                    autoFetch: false,
                    headers: { 'Sforce-Query-Options': `batchSize=${MAX_STANDARDSOQL_BATCH_SIZE}` }
                });
            } else {
                // Calling the queryMore
                results = await conn.queryMore(locator);
            }
            // Call the callback for information
            callback(results?.records?.length || 0);
            // Here the call has been made, so we can check if we have reached the limit of Salesforce API usage
            this._watchDog?.afterRequest(); // if limit has been reached, an error will be thrown here
            // Adding records to the global array.
            allRecords.push(... results.records);
            // Check if this was the last batch?
            if (results.done === false) { // this was not yet the last batch
                // call the next Batch
                await doNextQuery(results.nextRecordsUrl);
            }
        }
        try {
            // Call the first time
            await doNextQuery(); // and then the method will chain next calls
            // return the records
            return allRecords;
        } catch (error) {
            if (IS_THIS_ERROR_CODE_MUST_BE_BYPASSED(byPasses, error.errorCode) === true) {
                // by pass this error! and return an empty array
                return [];
            } else {
                // Add some context information to the error
                error.contextInformation = {
                    'SoqlQuery': query ?? '(empty)',
                    'Tooling': useTooling,
                    'ByPasses': Array.isArray(byPasses) ? byPasses.join(', ') : byPasses === '*' ? '*' : byPasses ?? '(empty)',
                    'Cause': error?.message ?? '(empty)',
                    'Where': 'SalesforceManagerImpl.soqlQuery/_standardSOQLQuery'
                };
                // Throw the error
                throw error;
            }
        }
    }

    /**
     * @param {boolean | undefined} useTooling - Use the tooling or not
     * @param {string} query - SOQL query string
     * @param {string} field - Field name to use for the custom QueryMore
     * @param {Function} callback - Callback function
     * @returns {Promise<any[]>} List of records
     * @throws {SalesforceError} If an error occurs during the query
     * @async
     * @private
     */
    private async _customSOQLQuery(useTooling: boolean | undefined, query: string, field: string, callback: (nbRecords: number) => void): Promise<Record<string, unknown>[]> {
        // Each query can use the tooling or not, se based on that flag we'll use the right JsForce connection
        const conn = useTooling === true ? this._connection.tooling : this._connection;
        // the records to return
        const allRecords: Record<string, unknown>[] = [];
        const indexOfFromStatment = query.indexOf(' FROM ');
        const indexOfGroupByStatment = query.indexOf(' GROUP BY ');
        const isWhereStatmentAlreadyUsed = query.indexOf(' WHERE ') !== -1;        
        const isOrderByStatmentAlreadyUsed = query.indexOf(' ORDER BY ') !== -1;        
        const isAggregateQuery = indexOfGroupByStatment !== -1;
        if (isAggregateQuery && field) {
            // Make sure the field used for the queryMore is not used in the group by statement:
            if (query.toLowerCase().indexOf(field.toLowerCase(), indexOfGroupByStatment) !== -1) {
                throw new SalesforceError(
                    `The field <${field}> used for the custom queryMore cannot be used in the GROUP BY clause of the query <${query}>`,
                    'CustomQueryMoreFieldInGroupBy',
                    { 
                        'SoqlQuery': query ?? '(empty)',
                        'Tooling': useTooling,
                        'Field': field ?? '(empty)',
                        'Cause': `Field used in GROUP BY`,
                        'Where': 'SalesforceManagerImpl.soqlQuery/_customSOQLQuery'
                    }
                );
            }
            // Make sure the initial query does not have ORDER BY statement as it is not needed at all when using custom queryMore:
            if (isOrderByStatmentAlreadyUsed) {
                throw new SalesforceError(
                    `The query <${query}> is using an ORDER BY statement, which is not supported when using a custom queryMore`,
                    'CustomQueryMoreWithOrderBy',
                    { 
                        'SoqlQuery': query ?? '(empty)',
                        'Tooling': useTooling,
                        'Cause': `ORDER BY statement found`,
                        'Where': 'SalesforceManagerImpl.soqlQuery/_customSOQLQuery'
                    }
                );
            }
        }
        // Alternative method to queryMore based on ID ordering (inspired by Maroun IMAD!)
        const doNextQuery = async (startingValue?: string) => {
            if (!startingValue && isAggregateQuery === false) {
                startingValue = '000000000000000000';
            }
            let realQuery;
            if (isAggregateQuery === false) {
                realQuery = `${query} ${isWhereStatmentAlreadyUsed ? 'AND' : 'WHERE'} ${field} > '${startingValue}' ORDER BY ${field} LIMIT ${MAX_NOQUERYMORE_BATCH_SIZE}`;
            } else {
                realQuery = `${query.substring(0, indexOfFromStatment)}, MAX(${field}) qmField `+ // Note that the max field is aliased to "qmField"
                            `${query.substring(indexOfFromStatment, indexOfGroupByStatment)} `+
                            (startingValue ? `${isWhereStatmentAlreadyUsed ? 'AND' : 'WHERE'} ${field} > ${startingValue} ` : '')+
                            `${query.substring(indexOfGroupByStatment)} `+
                            `ORDER BY MAX(${field}) `+
                            `LIMIT ${MAX_NOQUERYMORE_BATCH_SIZE}`;
            }
            // Let's start to check if we are 'allowed' to use the Salesforce API...
            this._watchDog?.beforeRequest(); // if limit has been reached, an error will be thrown here
            // Deactivate AutoFetch to avoid the automatic call to queryMore by JsForce!
            const results = await conn.query(realQuery, { 
                autoFetch: false,
                headers: { 'Sforce-Query-Options': `batchSize=${MAX_NOQUERYMORE_BATCH_SIZE}` }
            });
            // Call the callback for information
            callback(results?.records?.length || 0);
            // Here the call has been made, so we can check if we have reached the limit of Salesforce API usage
            this._watchDog?.afterRequest(); // if limit has been reached, an error will be thrown here
            // Adding records to the global array.
            allRecords.push(... results.records);
            // Check if this was the last batch?
            if (results.records?.length >= MAX_NOQUERYMORE_BATCH_SIZE) { // this was not yet the last batch
                const lastRecord = allRecords[allRecords?.length-1];
                if (isAggregateQuery === false) {
                    // call the next Batch with lastRecord field
                    await doNextQuery(lastRecord[field] as string);
                } else {
                    // if aggregate query, call the next Batch with lastRecord 'qmField' (the alias of "MAX(field)" )'
                    await doNextQuery(lastRecord['qmField'] as string);
                }
            }
        }
        try {
            // Call the first time with a fake Id that will always be first
            await doNextQuery(); // and then the method will chain next calls
            // return the records
            return allRecords;
        } catch (error) {
            // Add some context information to the error
            error.contextInformation = {
                'SoqlQuery': query ?? '(empty)',
                'Tooling': useTooling,
                'Field': field ?? '(empty)',
                'Cause': error?.message ?? '(empty)',
                'Where': 'SalesforceManagerImpl.soqlQuery/_customSOQLQuery'
            };
            // Throw the error
            throw error;
        }
    }

    /**
     * @see SalesforceManagerIntf.soqlQuery
     * @param {SalesforceQueryRequest[]} requests - List of queries
     * @param {SimpleLoggerIntf} logger - Logger
     * @returns {Promise<Array<any[]>} List of list records -- order is the same as queries.
     * @throws {SalesforceError} If an error occurs during the query
     * @public
     */
    public async soqlQuery(requests: SalesforceQueryRequest[], logger: SimpleLoggerIntf): Promise<Record<string, unknown>[][]> {

        // Queries with ids are split into multiple queries (one per batch of ids that fits in the query budget), 
        //   each one keeping the index of its original request so that we can merge the results 
        //   back together in the right order.
        const data: { index: number; request: SalesforceQueryRequest; results?: Record<string, unknown>[] }[] = [];
        requests.forEach((request, index) => {
            if (!request.ids) {
                data.push({ index, request });
                return;
            }
            if (request.ids.length === 0) {
                data.push({ index, request, results: [] });
                return;
            }
            const queryParts = request.string.split(SOQL_IDS_PLACEHOLDER);
            const numberOfIdsPlaceholders = queryParts.length - 1;
            if (numberOfIdsPlaceholders < 1) {
                throw new SalesforceError(
                    `The query <${request.string}> does not have the placeholder <${SOQL_IDS_PLACEHOLDER}> but the ids are specified in the request.`,
                    'SoqlQueryMissingIdsPlaceholder',
                    {
                        'SoqlQuery': request.string ?? '(empty)',
                        'Tooling': request.tooling,
                        'Ids': request.ids.join(', '),
                        'Cause': `Missing placeholder <${SOQL_IDS_PLACEHOLDER}> in the query`,
                        'Where': 'SalesforceManagerImpl.soqlQuery'
                    }
                );
            }
            const maxIdsInBatch = request.maxIds && request.maxIds > 0 ? request.maxIds : Number.POSITIVE_INFINITY;
            const fixedLength = queryParts.reduce((total, part) => total + encodeURIComponent(part).length, 0);
            let batch: string[] = [];
            let batchLength = fixedLength;
            request.ids.forEach((id) => {
                // Quoted id followed by a comma, repeated in every placeholder
                const idLength = numberOfIdsPlaceholders * encodeURIComponent(`'${id}',`).length;
                if (fixedLength + idLength > MAX_ENCODED_CHARACTERS_IN_QUERY_STRING) {
                    throw new SalesforceError(
                        `The query <${request.string}> has too many characters and cannot be executed with the id <${id}>.`,
                        'SoqlQueryTooManyCharacters',
                        {
                            'SoqlQuery': request.string ?? '(empty)',
                            'Tooling': request.tooling,
                            'Id': id,
                            'Cause': `Too many characters in the query string`,
                            'Where': 'SalesforceManagerImpl.soqlQuery'
                        }
                    );
                }
                if (batch.length > 0 && (batch.length >= maxIdsInBatch || batchLength + idLength > MAX_ENCODED_CHARACTERS_IN_QUERY_STRING)) {
                    data.push({ index, request: { ...request, string: SUBSTITUTE_IDS_PLACEHOLDER(request.string, batch) } });
                    batch = [];
                    batchLength = fixedLength;
                }
                batch.push(id);
                batchLength += idLength;
            });
            data.push({ index, request: { ...request, string: SUBSTITUTE_IDS_PLACEHOLDER(request.string, batch) } });
        });

        // Now we can start, log some message
        logger?.log(`Preparing ${data?.length} SOQL ${data?.length>1?'queries':'query'}...`);
        let nbRecords = 0, nbQueryMore = 0, pendingQueries = 0, doneQueries = 0, errorQueries = 0;
        const errors: Error[] = [];
        const updateLogInformation = () => {
            logger?.log(
                `🎁 Queries=${data?.length}, `+
                `🧮 Records=${nbRecords}, `+
                `📣 QueryMore=${nbQueryMore}, `+
                `⏳ Pending=${pendingQueries}, `+
                `✅ Success=${doneQueries}, `+
                `❌ Errors=${errorQueries}...`
            );
        }
        const updateLogInformationOnQuery = (nbRec: number) => {
            nbQueryMore++; 
            nbRecords += nbRec;
            updateLogInformation();
        }

        // We'll run the queries in parallel, each query will be mapped as a promise and ran with Promise.allSettled() (and not all() to make sure we properly finish all promises)
        const allSettledPromisesResult = await Promise.allSettled(data.map(async (d) => {
            if (d.results) {
                // This query was already executed and has no ids, so we can just return the results
                return { records: d.results, index: d.index };
            }
            let records: Record<string, unknown>[] = [];
            // Are we doing a custom Query More?
            try {
                pendingQueries++;
                if (d.request.queryMoreField) {
                    // yes!! do the custom one based on Ids (for non aggregate queries) -- In case the query does not support queryMore we have an alternative, based on ids
                    records = await this._customSOQLQuery(d.request.tooling, d.request.string, d.request.queryMoreField, updateLogInformationOnQuery);
                } else {
                    // no!!! use the standard one
                    records = await this._standardSOQLQuery(d.request.tooling, d.request.string, d.request.byPasses, updateLogInformationOnQuery);
                }
                doneQueries++;
            } catch (error) {
                errorQueries++;
                errors.push(error);
            } finally {
                pendingQueries--;
                updateLogInformation();
            }
            return { records: records, index: d.index };
        }));
        logger?.log(`Done running ${data?.length} SOQL ${data?.length > 1 ? 'queries' : 'query'}.`);
        // if errors has at least one item, it means one of the Promises failed
        if (errors?.length > 0) {
            logger?.log(`❌ We had ${errors.length} errors during soqlQuery: ${errors.map((e,i) => (`${i}: ${e?.message}`)).join(', ')}`);
            throw errors[0];
        }
        // return the results (only the fulfilled ones!) merged back in the order of the requests
        const results: Record<string, unknown>[][] = Array.from({ length: requests.length }, () => []);
        allSettledPromisesResult.filter((result) => result.status === 'fulfilled')
            .map((result) => result.value).forEach(({ index, records }) => {
               results[index] = results[index].length === 0 ? records : results[index].concat(records);
            });
        return results;
    }

    /**
     * @description Method to call a list of SOSL queries (tooling or not)
     * @param {SalesforceQueryRequest[]} queries - List of queries
     * @param {SimpleLoggerIntf} logger - Logger
     * @returns {Promise<Array<any[]>} List of list records -- order is the same as queries.
     * @throws {SalesforceError} If an error occurs during the query
     * @async
     * @public
     */
    public async soslQuery(queries: SalesforceQueryRequest[], logger: SimpleLoggerIntf): Promise<Record<string, unknown>[][]> { 
        // Now we can start, log some message
        logger?.log(`Preparing ${queries?.length} SOSL ${queries?.length>1?'queries':'query'}...`);
        const allSettledPromisesResult = await Promise.allSettled(queries.map(async (query) => {
            let records;
            try {
                records = await this._connection.search(query.string);
            } catch (error) {
                if (IS_THIS_ERROR_CODE_MUST_BE_BYPASSED(query.byPasses, error.errorCode) === true) {
                    // by pass this error! and return an empty array
                    return [];
                } else {
                    // Add some context information to the error
                    error.contextInformation = {
                        'SoslQuery': query.string ?? '(empty)',
                        'ByPasses': Array.isArray(query.byPasses) ? query.byPasses.join(', ') : query.byPasses === '*' ? '*' : query.byPasses ?? '(empty)',
                        'Cause': error?.message ?? '(empty)',
                        'Where': 'SalesforceManagerImpl.soslQuery'
                    };
                    // Throw the error
                    throw error;
                }
            }
            return records?.searchRecords || []; // return the records or an empty array if no records found
        }));
        logger?.log(`Done running ${queries?.length} SOSL ${queries?.length>1?'queries':'query'}.`);
        // at this point all promises have been settled
        const results = allSettledPromisesResult.filter((result) => result.status === 'fulfilled').map((result) => result.value); // filter just to make sure we have only the fulfilled ones!
        // return the results
        return Promise.resolve(results);
    }

    /**
     * @description Run composite requests (tooling API) by waves of `batchSize` requests: we start the first ones, 
     *              wait for all of them to finish, and continue with the next wave. Requests in error are logged 
     *              and skipped (their result is not part of the returned list).
     * @param {CompositeBody[]} bodies - Bodies of the composite requests to run
     * @param {number} batchSize - Number of composite requests per wave
     * @param {string} label - Label used in the logs
     * @param {SimpleLoggerIntf} logger - Logger
     * @returns {Promise<R[]>} Results of the successful composite requests
     * @private
     * @async
     */
    private async _runCompositeBodies<R>(bodies: CompositeBody[], batchSize: number, label: string, logger: SimpleLoggerIntf): Promise<R[]> {
        let nbPending = bodies.length, nbDone = 0, nbErrors = 0, batchCount = 0;
        const allResults: R[] = [];
        for (const bodiesInBatch of SPLIT_IN_CHUNKS(bodies, batchSize)) {
            batchCount++;
            const results = await LargeProcessor.runAll<R | undefined>(bodiesInBatch.map((body) => async () => {
                try {
                    // Call the tooling composite request
                    const result = await this._connection.tooling.request({
                        url: `/services/data/v${this.apiVersion}.0/tooling/composite`, 
                        method: 'POST',
                        body: JSON.stringify(body), 
                        headers: { 'Content-Type': 'application/json' }
                    });
                    // Here the call has been made, so we can check if we have reached the limit of Salesforce API usage
                    this._watchDog?.afterRequest(); // if limit has been reached, we reject the promise with a specific error and stop the process
                    // Update the stats
                    nbDone++;
                    // Returning this result
                    return result as R;
                } catch (error) {
                    logger?.log(`${label} batch error: ${JSON.stringify(error ?? {})}`);
                    // Update the stats
                    nbErrors++;
                    // Returning undefined (it will be filtered out afterwards)
                    return undefined;
                } finally {
                    // Update the stats
                    nbPending--;
                    logger?.log(
                        `${label}, `+
                        `🧮 Total=${bodies.length}, `+
                        `📣 Batch=${batchCount}, `+
                        `⏳ Pending=${nbPending}, `+
                        `✅ Success=${nbDone}, `+
                        `❌ Errors=${nbErrors}`
                    );
                }
            }));
            allResults.push(...(results.filter((result) => result !== undefined) as R[])); // only add the non empty results
        }
        return allResults;
    }

    /**
     * @see SalesforceManagerIntf.dependenciesQuery
     * @param {string[]} ids - List of salesforce IDs
     * @param {SimpleLoggerIntf} logger - Logger
     * @param {Function | undefined} [extender] - Function to extend the dependencies
     * @returns {Promise<{ records: any>, errors: Array<string> }[]} Dependencies data
     * @throws {SalesforceError} If an error occurs during the query
     * @public
     * @async
     */
    async dependenciesQuery(ids: string[], logger: SimpleLoggerIntf, extender?: (
        addUsing: (id: string, usedId: string, usedName: string, usedType: string) => void, 
        addReferenced: (id: string, referencingId: string, referencingName: string, referencingType: string) => void
    ) => void | undefined): Promise<DataDependencies> {
        // Let's start to check if we are 'allowed' to use the Salesforce API...
        this._watchDog?.beforeRequest(); // if limit has been reached, an error will be thrown here
        // Now we can start, log some message
        logger?.log(`Starting to call Tooling API for dependency API call of ${ids?.length ?? 0} item(s)...`);
        // if no ids then just return empty structure and basta!
        if ((ids?.length ?? 0) === 0) return { items: new Map(), relationships: [], errors: [] };
        // Let's start with ids
        // One sub request per chunk of ids (max MAX_IDS_IN_DAPI_REQUEST_SIZE), then sub requests are grouped by composite request
        const subRequests: CompositeSubRequest[] = SPLIT_IN_CHUNKS(ids, MAX_IDS_IN_DAPI_REQUEST_SIZE).map((idsChunk, chunkIndex) => {
            const subsetIds = `'${idsChunk.join("','")}'`;
            return {
                method: 'GET',
                url: `/services/data/v${this.apiVersion}.0/tooling/query?q=`+ // here we need to have the full URI
                        'SELECT MetadataComponentId, MetadataComponentName, MetadataComponentType, '+
                            'RefMetadataComponentId, RefMetadataComponentName, RefMetadataComponentType '+
                        'FROM MetadataComponentDependency '+
                        `WHERE RefMetadataComponentId IN (${subsetIds}) `+
                        `OR MetadataComponentId IN (${subsetIds}) `,
                referenceId: `chunk${chunkIndex * MAX_IDS_IN_DAPI_REQUEST_SIZE}`
            };
        });
        const bodies: CompositeBody[] = SPLIT_IN_CHUNKS(subRequests, MAX_COMPOSITE_REQUEST_SIZE).map((compositeRequest) => ({ allOrNone: false, compositeRequest }));
        type DapiCompositeResult = { compositeResponse: { httpStatusCode: number, body: { records: Record<string, unknown>[] } | { errorCode: string }[] }[] };
        const allResults = await this._runCompositeBodies<DapiCompositeResult>(bodies, MAX_DAPI_TOOLING_BATCH_SIZE, 'DependenciesQuery', logger);
        logger?.log(`Got all the results`);
        const dependencyItems: Map<string, DataDependencyItem> = new Map();
        const dependencyRelationShips: { id: string, refId: string }[] = [];
        const deduplicationSet: Set<string> = new Set();
        const flowVersionIds: Set<string> = new Set();
        const __deduplicate__ = (key: string): boolean => {
            if (deduplicationSet.has(key)) return false;
            deduplicationSet.add(key);
            return true;
        };
        const addRelationShip = (id: string, refId: string): void => {
            if (__deduplicate__(`${id}-${refId}`) === true) {
                dependencyRelationShips.push({ id: id, refId: refId });
            }
        };
        const addItem = (id: string, name: string, type: string): void => {
            if (__deduplicate__(id) === true) {
                if (type === SalesforceMetadataTypes.FLOW_VERSION) {
                    flowVersionIds.add(id);
                }
                dependencyItems.set(id, { 
                    id: id, 
                    name: name, 
                    type: type, 
                    status: DataDependencyItemStatus.NOT_SPECIFIED,
                    url: this.setupUrl(id, type) 
                });
            }
        };
        const idsInError: string[] = []; // ids contained in a batch that has an error
        allResults.forEach((result) => {
            result.compositeResponse.forEach((response) => {
                if (response.httpStatusCode === 200) {
                    const successBody = response.body as { records: Record<string, unknown>[] };
                    logger?.log(`✅ DependenciesQuery status=200 records=${successBody?.records?.length ?? 0}`);
                    // multiple response in one batch
                    successBody.records.forEach((r: Record<string, unknown>) => { 
                        // Manipulate only ID15s
                        const id = CASE_SAFE_ID(r.MetadataComponentId as string);
                        const refId = CASE_SAFE_ID(r.RefMetadataComponentId as string);
                        // Add the dependency relationship to the list
                        addRelationShip(id, refId);
                        // Add the dependency item to the list
                        addItem(id, r.MetadataComponentName as string, r.MetadataComponentType as string);
                        // Add the referenced dependency item to the list
                        addItem(refId, r.RefMetadataComponentName as string, r.RefMetadataComponentType as string);
                    });
                } else {
                    const errorCode = (response.body as { errorCode: string }[])[0].errorCode;
                    if (errorCode === 'UNKNOWN_EXCEPTION') {
                        // This is a known issue with the DAPI in case the metadata in the org is messy for one of the IDs
                        idsInError.push(... ids);
                    } else {
                        // Throw the error
                        throw new SalesforceError(
                            `There was an error while calling Composite Tooling API to get dependencies. `,
                            errorCode,
                            { 
                                'ApiVersion': `${this.apiVersion}`,
                                'AllIds': JSON.stringify(ids ?? []) || '[]',
                                'HttpStatusCode': response.httpStatusCode,
                                'HttpRequest': JSON.stringify(response?.body ?? {}) || 'N/A',
                                'InitialBodies': JSON.stringify(bodies ?? []) || 'N/A',
                                'Where': 'SalesforceManagerImpl.dependenciesQuery'
                            }
                        );
                    }
                }
            });
        });
        if (extender) {
            extender(
                // addUsing function to add a "using item" to the dependencies records
                (id, usedId, usedName, usedType) => {
                    addRelationShip(CASE_SAFE_ID(id), CASE_SAFE_ID(usedId));
                    addItem(CASE_SAFE_ID(usedId), usedName, usedType);
                },
                // addReferenced function to add a "referencing item" to the dependencies records
                (id, referencingId, referencingName, referencingType) => {
                    addRelationShip(CASE_SAFE_ID(referencingId), CASE_SAFE_ID(id));
                    addItem(CASE_SAFE_ID(referencingId), referencingName, referencingType);
                }
            );
        }
        // Additional processing for flow versions
        if (flowVersionIds.size > 0) {
            const flowVersionRecords = (await this.soqlQuery([{
                string: `SELECT Id, VersionNumber, Status FROM Flow WHERE Id IN (${SOQL_IDS_PLACEHOLDER})`,
                tooling: true,
                ids: Array.from(flowVersionIds)
            }], logger))[0];
            flowVersionRecords.forEach((record) => {
                const id = CASE_SAFE_ID(record.Id as string);
                const flowVersionItem = dependencyItems.get(id);
                if (flowVersionItem) {
                    flowVersionItem.name = `${flowVersionItem.name} (${record.VersionNumber} - ${record.Status})`;
                    // See https://developer.salesforce.com/docs/platform/api-tooling/references/tooling-objects/tooling-flow.html)
                    switch (record.Status) {
                        case 'Active': 
                            flowVersionItem.status = DataDependencyItemStatus.ACTIVE; 
                            break;
                        case 'Draft': 
                        case 'InvalidDraft':
                        case 'UnderReview': 
                            flowVersionItem.status = DataDependencyItemStatus.DRAFT; 
                            break;
                        case 'Obsolete': 
                            flowVersionItem.status = DataDependencyItemStatus.INACTIVE; 
                            break;
                    }
                }
            })
        }
        return { items: dependencyItems, relationships: dependencyRelationShips, errors: idsInError };
    }

    /**
     * @see SalesforceManagerIntf.readMetadata
     * @param {SalesforceMetadataRequest[]} metadatas - Information of what metadata you want to retrieve
     * @param {boolean} expandWildcard - true if you want to expand the wildcard, false otherwise
     * @param {SimpleLoggerIntf} logger - Logger
     * @returns {Promise<Map<string, any[]>} Information by metadata type
     * @throws {SalesforceError} If an error occurs during the metadata read
     * @public
     * @async
     */
    public async readMetadata(metadatas: SalesforceMetadataRequest[], expandWildcard: boolean, logger: SimpleLoggerIntf): Promise<Map<string, Array<Record<string, unknown>>>> {
        // Let's start to check if we are 'allowed' to use the Salesforce API...
        this._watchDog?.beforeRequest(); // if limit has been reached, an error will be thrown here
        // Now we can start, log some message
        logger?.log(`Starting to call Metadata API for ${metadatas?.length} types...`);
        // First, if the metadatas contains an item with member='*' we want to list for this type and substitute the '*' with the fullNames
        await LargeProcessor.runAll<void>(
            // only get the types that have at least '*' once
            metadatas.filter((m) => expandWildcard === true && m.members?.includes('*'))
            // then turn this filtered list into a list of promises
            .map((metadata) => async () => { // using async as we just want to run parallel processes without manipulating their return values
                try {
                    // each promise will call the List metadata api operation for a specific type
                    const members = await this._connection.metadata.list([{ type: metadata.type }]);
                    // Here the call has been made, so we can check if we have reached the limit of Salesforce API usage
                    this._watchDog?.afterRequest(); // if limit has been reached, we reject the promise with a specific error and stop the process
                    // clear the members (remove the stars)
                    metadata.members = metadata.members.filter((b: string) => b !== '*'); // 'metadatas' will be altered!
                    // Add the rerieved fullNames to the members array
                    MAKE_IT_AN_ARRAY(members).forEach(f => { metadata.members.push((f as Record<string, unknown>).fullName as string); }); 
                    // don't return anything we are just altering the metadata.members.
                } catch (error) {
                    logger?.log(`Metadata.list error: ${JSON.stringify(error ?? {})}`);
                    // We reject the promise with the current error and additional context information
                    error.contextInformation = {
                        'Type': metadata.type ?? '(empty)',
                        'ApiVersion': this.apiVersion,
                        'Cause': error?.message ?? '(empty)',
                        'Where': 'SalesforceManagerImpl.readMetadata'
                    };
                    // Throw the error
                    throw error;
                }
            })
        );
        // All the promises to list the types have been done and potentially altered the 'metadatas' array
        // At this point, no more wildcard, only types and legitime member values in 'metadatas'.
        // Second, we want to read the metatda for these types and members
        const tasks: Array<() => Promise<void>> = [];
        const response = new Map(); 
        metadatas.forEach((metadata) => {
            // Init the response array for this type 
            logger?.log(`Init response array for Type=${metadata.type}`);
            response.set(metadata.type, []);
            // The API call to Metadata.Read will be done in slice, if for one type we have more than a certain amount 
            // of members we will do more queries
            logger?.log(`Looping Type=${metadata.type} Members=${metadata.members?.length ?? 0}`);
            // Slice the members in batch of MAX_MEMBERS_IN_METADATAAPI_REQUEST_SIZE
            SPLIT_IN_CHUNKS(metadata.members, MAX_MEMBERS_IN_METADATAAPI_REQUEST_SIZE).forEach((currentMembers) => {
                tasks.push(async () => {
                    logger?.log(`Metadata.read Type=${metadata.type} Members=${currentMembers.length}`);
                    try {
                        const members = await this._connection.metadata.read(metadata.type, currentMembers);
                        // Here the call has been made, so we can check if we have reached the limit of Salesforce API usage
                        this._watchDog?.afterRequest(); // if limit has been reached, we reject the promise with a specific error and stop the process
                        // Add the received member to the global response (there might be another batch with the same type!)
                        response.get(metadata.type).push(... MAKE_IT_AN_ARRAY(members));
                    } catch (error) {
                        logger?.log(`Metadata.read error: ${JSON.stringify(error ?? {})}`);
                        // Add some context information to the error
                        error.contextInformation = {
                            'Type': metadata.type ?? '(empty)',
                            'AllMembers': JSON.stringify(metadata?.members ?? []) || '[]',
                            'MembersInProcess': JSON.stringify(currentMembers ?? []) || '[]',
                            'Cause': error?.message ?? '(empty)',
                            'Where': 'SalesforceManagerImpl.readMetadata'
                        };
                        // Throw the error
                        throw error;
                    }
                });
            });
        }); // Promises are ready to be run
        logger?.log(`Calling metadata.read promises Count=${tasks?.length}`);
        await LargeProcessor.runAll<void>(tasks); // response will be updated in the promises
        logger?.log(`Done calling Metadata API for ${metadatas?.length} types.`);
        logger?.log(`Metadata API returned total records=${Array.from(response.values()).reduce((acc, arr) => acc + arr.length, 0)}`);
        return response;
    }

    /**
     * @see SalesforceManagerIntf.readMetadataAtScale
     * @param {string} type - Type of metadata
     * @param {any[]} ids - List of salesforce Ids
     * @param {string[]} byPasses - List of bypass types
     * @param {SimpleLoggerIntf} logger - Logger
     * @returns {Promise<any[]>} List of records
     * @throws {SalesforceError} If an error occurs during the query
     * @public
     * @async
     */
    public async readMetadataAtScale(type: string, ids: string[], byPasses: string[], logger: SimpleLoggerIntf): Promise<Record<string, unknown>[]> {
        // Let's start to check if we are 'allowed' to use the Salesforce API...
        this._watchDog?.beforeRequest(); // if limit has been reached, an error will be thrown here
        logger?.log(`Reading metadata at scale for type=${type} and ${ids?.length ?? 0} id(s).`);
        // if no ids then just return empty array and basta!
        if ((ids?.length ?? 0) === 0) return [];
        // One sub request per id (the API reads one record at a time), then sub requests are grouped by composite request
        const subRequests: CompositeSubRequest[] = ids.map((id, i) => ({ 
            method: 'GET',
            url: `/services/data/v${this.apiVersion}.0/tooling/sobjects/${type}/${id}`, // here we need to have the full URI
            referenceId: `chunk${i}`
        }));
        const bodies: CompositeBody[] = SPLIT_IN_CHUNKS(subRequests, MAX_COMPOSITE_REQUEST_SIZE).map((compositeRequest) => ({ allOrNone: false, compositeRequest }));
        type AtScaleCompositeResult = { compositeResponse: { httpStatusCode: number, body: Record<string, unknown> | { errorCode: string }[] }[] };
        const allResults = await this._runCompositeBodies<AtScaleCompositeResult>(bodies, MAX_ATSCALE_TOOLING_BATCH_SIZE, 'ReadMetadataAtScale', logger);
        const records: Record<string, unknown>[] = [];
        allResults.forEach((result) => {
            result.compositeResponse.forEach((response) => {
                if (response.httpStatusCode === 200) {
                    records.push(response.body as Record<string, unknown>); // here only one record per response 
                } else {
                    const errorCode = (response.body as { errorCode: string }[])[0].errorCode;
                    if (IS_THIS_ERROR_CODE_MUST_BE_BYPASSED(byPasses, errorCode) === false) {
                        // Throw the error
                        throw new SalesforceError(
                            `There was an error while calling Composite Tooling API to get metadata at scale.`,
                            errorCode,
                            { 
                                'Type': type ?? '(empty)', 
                                'AllIds': JSON.stringify(ids ?? []) || '[]',
                                'ByPasses': byPasses?.join(', ') ?? '(empty)',
                                'HttpStatusCode': response.httpStatusCode,
                                'HttpResponse': JSON.stringify(response?.body ?? {}) || 'N/A',
                                'Where': 'SalesforceManagerImpl.readMetadataAtScale'
                            }
                        );
                    }
                }
            });
        });
        logger?.log(`Done reading metadata at scale for Type=${type}, returning ${records?.length ?? 0} record(s).`);
        return records;
    }

    /**
     * @see SalesforceManagerIntf.describeGlobal
     * @param {SimpleLoggerIntf} logger - Logger
     * @returns {Promise<any[]>} List of records
     * @throws {SalesforceError} If an error occurs during the query
     * @public
     * @async
     */
    public async describeGlobal(logger: SimpleLoggerIntf): Promise<Record<string, unknown>[]> {
        // Let's start to check if we are 'allowed' to use the Salesforce API...
        this._watchDog?.beforeRequest(); // if limit has been reached, an error will be thrown here
        logger?.log(`Describing globally all sobjects in the org.`);
        // Call the global describe
        const response = await this._connection.describeGlobal();
        // Check the result
        if (response === undefined || response.sobjects === undefined || Array.isArray(response.sobjects) === false) {
            throw new Error(`The describeGlobal response was incorrect`);
        }
        // Adding support of the Activity object from describe
        response.sobjects.push(ACTIVITY_OBJECT_THAT_SHOULD_BE_RETURNED_BY_DESCRIBE);
        // Here the call has been made, so we can check if we have reached the limit of Salesforce API usage
        this._watchDog?.afterRequest(); // if limit has been reached, an error will be thrown here
        // return the sobjects property
        logger?.log(`Done describing globally the org, returning ${response.sobjects?.length ?? 0} record(s).`);
        return response.sobjects;
    }

    /**
     * @see SalesforceManagerIntf.describe
     * @param {string} sobjectDevName - Name of the sobject
     * @param {SimpleLoggerIntf} logger - Logger
     * @returns {Promise<any>} Information about the given sobject
     * @throws {SalesforceError} If an error occurs during the query
     * @public
     * @async
     */
    public async describe(sobjectDevName: string, logger: SimpleLoggerIntf): Promise<Record<string, unknown>> {
        // Adding support of the Activity object from describe
        if (sobjectDevName === 'Activity') {
            logger?.log(`Describing the "activity" sobject...`);
            return ACTIVITY_OBJECT_THAT_SHOULD_BE_RETURNED_BY_DESCRIBE;
        }
        // Let's start to check if we are 'allowed' to use the Salesforce API...
        this._watchDog?.beforeRequest(); // if limit has been reached, an error will be thrown here
        logger?.log(`Describing the sobject: ${sobjectDevName}.`);
        const object = await this._connection.describe(sobjectDevName);
        // Check the result
        if (object === undefined) {
            throw new Error(`The describe response was incorrect`);
        }
        // Here the call has been made, so we can check if we have reached the limit of Salesforce API usage
        this._watchDog?.afterRequest(); // if limit has been reached, an error will be thrown here
        // return the object as it is
        logger?.log(`Done describing the sobject: ${sobjectDevName}.`);
        return object;
    }
    
    /**
     * @see SalesforceManagerIntf.recordCount
     * @param {string} sobjectDevName - Name of the sobject
     * @param {SimpleLoggerIntf} logger - Logger
     * @returns {Promise<number>} Number of records
     * @throws {SalesforceError} If an error occurs during the query
     * @public
     * @async
     */
    public async recordCount(sobjectDevName: string, logger: SimpleLoggerIntf): Promise<number> {
        // Let's start to check if we are 'allowed' to use the Salesforce API...
        this._watchDog?.beforeRequest(); // if limit has been reached, an error will be thrown here
        logger?.log(`Counting the nb records for the sobject: ${sobjectDevName}.`);
        const result = await this._connection.request({ 
            url: `/services/data/v${this.apiVersion}.0/limits/recordCount?sObjects=${sobjectDevName}`, 
            method: 'GET' 
        });
        // Here the call has been made, so we can check if we have reached the limit of Salesforce API usage
        this._watchDog?.afterRequest(); // if limit has been reached, an error will be thrown here
        // return the first item of the sobjects property
        logger?.log(`Done counting for the sobject: ${sobjectDevName}.`);
        const resultObj = result as Record<string, unknown>;
        return (Array.isArray(resultObj?.sObjects) && (resultObj?.sObjects as unknown[])?.length === 1) ? (resultObj?.sObjects as Record<string, unknown>[])[0].count as number : 0;
    }

    /**
     * @see SalesforceManagerIntf.runAllTests
     * @param {SimpleLoggerIntf} logger - Logger
     * @returns {Promise<string>} Return the raw result of the call to the tooling API
     * @throws {SalesforceError} If an error occurs during the query
     * @public
     * @async
     */ 
    public async runAllTests(logger: SimpleLoggerIntf): Promise<string> {
        // Let's start to check if we are 'allowed' to use the Salesforce API...
        this._watchDog?.beforeRequest(); // if limit has been reached, an error will be thrown here
        logger?.log(`Asking to run asynchronously all tests in this org.`);
        const result = await this._connection.request({ 
            url: `/services/data/v${this.apiVersion}.0/tooling/runTestsAsynchronous`,
            method: 'POST',
            body: '{ "testLevel": "RunAllTestsInOrg", "skipCodeCoverage": false }', // double quote is mandatory by SFDC Json parser.
            headers: { 'Content-Type': 'application/json' }
        });
        // Here the call has been made, so we can check if we have reached the limit of Salesforce API usage
        this._watchDog?.afterRequest(); // if limit has been reached, an error will be thrown here
        // return the result as it is
        logger?.log(`Done asking to run asynchronously all tests in this org.`);
        return result as unknown as string;
    }

    /**
     * @see SalesforceManagerIntf.compileClasses
     * @param {string[]} apexClassIds - List of Apex Class IDs
     * @param {SimpleLoggerIntf} [logger] - Logger to use
     * @returns {Promise<Map<string, { isSuccess: boolean, reasons?: string[]}>} List of results by Apex Class ID
     * @throws {SalesforceError} If an error occurs during the query
     * @public
     * @async
     */ 
    public async compileClasses(apexClassIds: string[], logger: SimpleLoggerIntf): Promise<Map<string, { isSuccess: boolean; reasons?: string[]; }>> {
        // Let's start to check if we are 'allowed' to use the Salesforce API...
        this._watchDog?.beforeRequest(); // if limit has been reached, an error will be thrown here
        logger?.log(`Compiling all classes in this org.`);
        // Get the source code of the given classes
        const apexClasses = await this.readMetadataAtScale(SalesforceMetadataTypes.APEX_CLASS, apexClassIds, [], logger);
        // Check another time the limit
        this._watchDog?.beforeRequest(); // if limit has been reached, an error will be thrown here
        const timestamp = Date.now();
        // Each composite request starts with 2 sub requests (container and request), the remaining slots are for the classes
        const nbClassesPerBody = MAX_COMPOSITE_REQUEST_SIZE - 2;
        const bodies: CompositeBody[] = SPLIT_IN_CHUNKS(apexClasses.filter(apexClass => apexClass.Body), nbClassesPerBody).map((classesChunk, chunkIndex) => ({
            allOrNone: false,
            compositeRequest: [
                {
                    method: 'POST',
                    url: `/services/data/v${this.apiVersion}.0/tooling/sobjects/MetadataContainer`,
                    referenceId: 'container',
                    body: { Name : `container-${timestamp}-${chunkIndex + 1}` }
                },
                {
                    method: 'POST',
                    url: `/services/data/v${this.apiVersion}.0/tooling/sobjects/ContainerAsyncRequest`,
                    referenceId: 'request',
                    body: { MetadataContainerId: '@{container.id}', IsCheckOnly: true }
                },
                ...classesChunk.map((apexClass): CompositeSubRequest => ({ 
                    method: 'POST',
                    url: `/services/data/v${this.apiVersion}.0/tooling/sobjects/ApexClassMember`, 
                    referenceId: apexClass.Id as string,
                    body: { MetadataContainerId: '@{container.id}', ContentEntityId: apexClass.Id, Body: apexClass.Body }
                }))
            ]
        }));
        const responses = await LargeProcessor.runAll<unknown>(bodies.map((body) => async () => {
            // Here the call has been made, so we can check if we have reached the limit of Salesforce API usage
            this._watchDog?.afterRequest(); // if limit has been reached, we reject the promise with a specific error and stop the process
            // Call the tooling composite request
            return this._connection.tooling.request({
                url: `/services/data/v${this.apiVersion}.0/tooling/composite`,
                method: 'POST',
                body: JSON.stringify(body), 
                headers: { 'Content-Type': 'application/json' }
            });    
        }));
        // Here the call has been made, so we can check if we have reached the limit of Salesforce API usage
        this._watchDog?.afterRequest(); // if limit has been reached, an error will be thrown here
        type CompileCompositeResponseItem = { referenceId?: string; body?: Record<string, unknown> | unknown[]; errors?: unknown[] };
        type CompileCompositeResult = { compositeResponse: CompileCompositeResponseItem[] };
        // Map the responses to finalResult
        const finalResult: Map<string, { isSuccess: boolean; reasons?: string[]; }> = new Map();
        responses?.forEach(response => 
            (response as CompileCompositeResult).compositeResponse?.filter(compositeResponse => compositeResponse?.referenceId?.startsWith('01p'))
                .forEach(compositeResponse => {
                    const classId = compositeResponse?.referenceId?.substring(0, 15) ?? '';
                    const body = compositeResponse?.body as Record<string, unknown> | undefined;
                    if (body?.success === true) {
                        logger?.log(`Recompilation requested for classId ${classId}`);
                        finalResult.set(classId, { isSuccess: true });
                    } else {
                        let reasons;
                        if (compositeResponse?.body && Array.isArray(compositeResponse?.body)) {
                            reasons = compositeResponse.body;
                        } else if (compositeResponse?.errors && Array.isArray(compositeResponse?.errors)) {
                            reasons = compositeResponse.errors;
                        } else {
                            reasons = [ 'Unknown error during recompilation' ];
                        }
                        logger?.log(`Errors for classId ${classId}: ${(reasons as unknown[])?.map(reason => JSON.stringify(reason)).join(', ')}`);
                        finalResult.set(classId, { isSuccess: false, reasons: reasons as string[] } );
                    }
                })
        );

        // return the final result as it is
        logger?.log(`Done compiling all classes in this org.`);
        return finalResult;
    }
}

/**
 * @description Split a list of items into sub lists (chunks) of at most `chunkSize` items. 
 *              Typically used when one operation applies too many ids but the target API only accepts 
 *              a limited number of ids (or characters) per call.
 * @param {T[]} items - Items to split (undefined or empty gives no chunk)
 * @param {number} chunkSize - Maximum number of items per chunk (must be a positive integer)
 * @returns {T[][]} List of chunks, order of the items is preserved
 * @private
 */
const SPLIT_IN_CHUNKS = <T>(items: T[] | undefined, chunkSize: number): T[][] => {
    if (Number.isInteger(chunkSize) === false || chunkSize < 1) {
        throw new TypeError(`Given chunkSize must be a positive integer.`);
    }
    const chunks: T[][] = [];
    for (let i = 0; i < (items?.length ?? 0); i += chunkSize) {
        chunks.push((items as T[]).slice(i, i + chunkSize));
    }
    return chunks;
};

/** 
 * @description Metadata API returns an array or a single object!
 * @param {any} data - Data to transform
 * @returns {any[]} If data is not an array, created array containing the data, or the given data
 * @private
 */
const MAKE_IT_AN_ARRAY = (data: unknown): unknown[] => data ? (Array.isArray(data) ? data : [ data ]) : []; 

/**
 * @description Activity object that is not present in the describe API
 * @type {any}
 * @private
 */
const ACTIVITY_OBJECT_THAT_SHOULD_BE_RETURNED_BY_DESCRIBE: Record<string, unknown> = {
    name: 'Activity',
    label: 'Activity',
    labelPlural: 'Activities',
    customSetting: false,
    custom: false,
    keyPrefix: '00T'
};

/**
 * @description Case a DAFE ID to its 15-character version
 * @private
 */
const CASE_SAFE_ID = (id: string): string => {
    if (id && id?.length === 18) return id.substr(0, 15);
    return id;
};

/**
 * @description Substitute all the ids placeholders in a SOQL query with the given list of ids
 * @private
 */
const SUBSTITUTE_IDS_PLACEHOLDER = (query: string, ids: string[]): string => {
    return query.split(SOQL_IDS_PLACEHOLDER).join(`'${ids.join("','")}'`);
};