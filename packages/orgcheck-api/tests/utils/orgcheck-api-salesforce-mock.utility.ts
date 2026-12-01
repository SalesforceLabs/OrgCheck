import { DataDependencies } from 'src/api/core/data/orgcheck-api-data-dependencies';
import { SimpleLoggerIntf } from 'src/api/core/logger/orgcheck-api-logger';
import { SalesforceUsageInformation } from 'src/api/core/salesforce/orgcheck-api-salesforce-watchdog';
import { SalesforceManagerIntf, SalesforceMetadataRequest, SalesforceQueryRequest } from 'src/api/core/salesforce/orgcheck-api-salesforcemanager';
import { SOQL_IDS_PLACEHOLDER } from 'src/api/core/salesforce/orgcheck-api-salesforcemanager-impl';

// Same budget (in encoded characters) as the real SalesforceManager, so that the mock splits the ids the same way
const MOCK_MAX_ENCODED_CHARACTERS_IN_QUERY_STRING = 1700;

export class SalesforceManagerMock_DoingNothing implements SalesforceManagerIntf {
    get apiVersion() { return 53; }
    get orgId() { return '00D00000000TEST000'; }
    caseSafeId(id: string) { return id; }
    isEditableManageableState(state: string) { return [ 'unmanaged', 'installedEditable' ].includes(state); }
    setupUrl(_id: string, _type: string, _parentId?: string, _parentType?: string): string { return '/'; }
    getObjectType(_objectName: any, isCustomSetting: any) { return isCustomSetting ? 'CustomSetting' : 'StandardObject'; }
    get dailyApiRequestLimitInformation(): SalesforceUsageInformation { return { currentUsageRatio: 0, currentUsagePercentage: "0%", 
      yellowThresholdPercentage: 0, redThresholdPercentage: 0, isGreenZone: true, isYellowZone: false,isRedZone: false }; }
    async soqlQuery(_queries: SalesforceQueryRequest | any[], _logger: SimpleLoggerIntf): Promise<Array<Array<any>>> { return [[]]; }
    async soslQuery(_queries: SalesforceQueryRequest | any[], _logger: SimpleLoggerIntf): Promise<Array<Array<any>>> { return [[]]; }
    async dependenciesQuery(_ids: string[], _logger: SimpleLoggerIntf): Promise<DataDependencies> { return { items: new Map(), relationships: [], errors: [] }; }
    async readMetadata(_metadatas: SalesforceMetadataRequest[], _expandWildcard: boolean, _logger: SimpleLoggerIntf): Promise<Map<string, Array<any>>> { return new Map(); }
    async readMetadataAtScale(_type: string, _ids: any[], _byPasses: string[], _logger: SimpleLoggerIntf): Promise<any[]> { return []; }
    async describeGlobal(_logger: SimpleLoggerIntf): Promise<any[]> { return []; }
    async describe(_sobjectDevName: string, _logger: SimpleLoggerIntf): Promise<any> { return {}; }
    async recordCount(_sobjectDevName: string, _logger: SimpleLoggerIntf): Promise<number> { return 0; }
    async runAllTests(_logger: SimpleLoggerIntf): Promise<string> { return ''; }
    async compileClasses(_apexClassIds: string[], _logger: SimpleLoggerIntf): Promise<Map<string, { isSuccess: boolean; reasons?: Array<string>; }>> { return new Map(); }
}

export class SalesforceManagerMock_SoqlQuery extends SalesforceManagerMock_DoingNothing {

  #soqlQueryResponses: Map<string, any> = new Map();
  #describeGlobal: any[] = [];
  #describe: Record<string, unknown> = {};
  #recordCounts: Map<string, number> = new Map();
  #soqlQueriesRan: string[] = [];

  addSoqlQueryResponse(queryMatch: string, response: any[]) {
    this.#soqlQueryResponses.set(queryMatch, response);
  }

  setDescribeGolbal(describeGlobal: any[]) {
    this.#describeGlobal = describeGlobal;
  }

  setDescribe(describe: Record<string, unknown>) {
    this.#describe = describe;
  }

  setRecordCount(sobjectDevName: string, recordCount: number) {
    this.#recordCounts.set(sobjectDevName, recordCount);
  }

  /**
   * @description All the queries that were sent to this mock, so that a test can verify that a given 
   *                query was ran (or, more interesting, that it was NOT ran at all).
   */
  get soqlQueriesRan(): string[] {
    return this.#soqlQueriesRan;
  }

  async soqlQuery(queries: SalesforceQueryRequest[], _logger: SimpleLoggerIntf) { 
    const soqlQueryResponsesKeys = Array.from(this.#soqlQueryResponses.keys());
    const results: Record<string, unknown>[][] = queries.map(() => []);
    queries.forEach((request, index) => {
      // The list of query strings to run for this request (one per batch of ids)
      const queryStrings: string[] = [];
      if (!request.ids) {
        queryStrings.push(request.string);
      } else if (request.ids.length > 0) {
        const queryParts = request.string.split(SOQL_IDS_PLACEHOLDER);
        const numberOfIdsPlaceholders = queryParts.length - 1;
        const fixedLength = queryParts.reduce((total, part) => total + encodeURIComponent(part).length, 0);
        const maxIdsInBatch = request.maxIds && request.maxIds > 0 ? request.maxIds : Number.POSITIVE_INFINITY;
        const substitute = (ids: string[]) => request.string.split(SOQL_IDS_PLACEHOLDER).join(`'${ids.join("','")}'`);
        let batch: string[] = [];
        let batchLength = fixedLength;
        request.ids.forEach((id) => {
          const idLength = numberOfIdsPlaceholders * encodeURIComponent(`'${id}',`).length;
          if (batch.length > 0 && (batch.length >= maxIdsInBatch || batchLength + idLength > MOCK_MAX_ENCODED_CHARACTERS_IN_QUERY_STRING)) {
            queryStrings.push(substitute(batch));
            batch = [];
            batchLength = fixedLength;
          }
          batch.push(id);
          batchLength += idLength;
        });
        queryStrings.push(substitute(batch));
      }
      // Run each query string and keep its records for the original request
      queryStrings.forEach((queryString) => {
        this.#soqlQueriesRan.push(queryString);
        const key = soqlQueryResponsesKeys.find((p) => queryString.indexOf(p) !== -1);
        const records = (key ? this.#soqlQueryResponses.get(key) : undefined) ?? [];
        results[index] = results[index].concat(records);
      });
    });
    return results;
  }
  async describeGlobal(_logger: SimpleLoggerIntf) { return this.#describeGlobal; }
  async describe(_sobjectDevName: string, _logger: SimpleLoggerIntf) { return this.#describe; }
  async recordCount(_sobjectDevName: string, _logger: SimpleLoggerIntf) { return this.#recordCounts.get(_sobjectDevName) ?? 0; }
}