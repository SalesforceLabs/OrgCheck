import { describe, it, expect, beforeEach } from '@jest/globals';
import { SalesforceManager, SOQL_IDS_PLACEHOLDER } from 'src/api/core/salesforce/orgcheck-api-salesforcemanager-impl';
import { SimpleLoggerMock_DoingNothing } from 'tests/utils/orgcheck-api-logger-mock.utility';
import jsforce from 'tests/utils/orgcheck-api-jsforce-mock.utility';

describe('tests.api.unit.SalesforceManager', () => {

  globalThis.jsforce = jsforce;
  const simpleLogger = new SimpleLoggerMock_DoingNothing();
  const manager = new SalesforceManager({
    authenticationOptions: {
      accessToken: 'ABC'
    }
  });

  describe('soqlQuery use cases', () => {
    it('checks if the salesforce manager implementation runs soqlQuery correctly with a good query', async () => {
      const results = await manager.soqlQuery([{ string: 'SELECT Id FROM Account #Records=10# #Wait900ms#' }], simpleLogger);
      expect(results).toBeDefined();
      expect(results?.length).toBe(1);
      expect(results[0].length).toBe(10);
    });

    it('checks if the salesforce manager implementation runs soqlQuery correctly with a wrong query', async () => {
      let hadError = false;
      let err: any;
      try {
        await manager.soqlQuery([{ string: 'SELECT Id FROM Account #Records=100# #Wait900ms# #Error=Error raised by the query#' }], simpleLogger);
      } catch (error) {
        hadError = true;
        err = error;
      } finally {
        expect(hadError).toBeTruthy();
        expect(err).toBeDefined();
        expect(err?.contextInformation).toBeDefined();
        expect(err?.contextInformation?.Cause).toBe('Error raised by the query');
      }
    });

    it('checks if the salesforce manager implementation runs soqlQuery correctly with multiple good queries', async () => {
      const results = await manager.soqlQuery([
        { string: 'SELECT Id FROM Account #Records=10#' },
        { string: 'SELECT Id FROM Account #Records=100# #Wait500ms#' },
        { string: 'SELECT Id FROM Account #Records=1000# #Wait900ms#' }
      ], simpleLogger);
      expect(results).toBeDefined();
      expect(results?.length).toBe(3);
      expect(results[0].length).toBe(10);
      expect(results[1].length).toBe(100);
      expect(results[2].length).toBe(1000);
    });

    it('checks if the salesforce manager implementation runs soqlQuery correctly with multiple good queries and one wrong query', async () => {
      let hadError = false;
      let err: any;
      try {
        await manager.soqlQuery([
          { string: 'SELECT Id FROM Account #Records=10# #Wait500ms#' },
          { string: 'SELECT Id FROM Account #Records=100# #Wait900ms#  #Error=Error raised by the query#' },
          { string: 'SELECT Id FROM Account #Records=1000# #Wait900ms#' }
        ], simpleLogger);
      } catch (error) {
        hadError = true;
        err = error;
      } finally {
        expect(hadError).toBeTruthy();
        expect(err).toBeDefined();
        expect(err.contextInformation).toBeDefined();
        expect(err.contextInformation.Cause).toBe('Error raised by the query');
      }
    });

    it('checks if the salesforce manager implementation runs soqlQuery correctly with queryMore standard retrieval', async () => {
      const results = await manager.soqlQuery([{ 
        string: 'SELECT Id, Name FROM Account #Records=10012# #SupportQueryMore,size=200#' 
      }], simpleLogger);
      expect(results).toBeDefined();
      expect(results?.length).toBe(1);
      expect(results[0].length).toBe(10012);
    });

    it('checks if the salesforce manager implementation runs soqlQuery correctly with queryMore custom retrieval without aggregate', async () => {
      const results = await manager.soqlQuery([{ 
        string: 'SELECT Id, Name FROM Account #Records=10012# #NoSupportQueryMore,max=2000#',
        queryMoreField: 'Id'
      }], simpleLogger);
      expect(results).toBeDefined();
      expect(results?.length).toBe(1);
      expect(results[0].length).toBe(10012);
    });

    it('checks if the salesforce manager implementation runs soqlQuery correctly with queryMore custom retrieval with aggregate', async () => {
      const results = await manager.soqlQuery([{ 
        string: 'SELECT Name FROM Account #Records=10012# #NoSupportQueryMore,max=2000# GROUP BY Name',
        queryMoreField: 'CreatedDate'
      }], simpleLogger);
      expect(results).toBeDefined();
      expect(results?.length).toBe(1);
      expect(results[0].length).toBe(10012);
    });

    it('checks if the salesforce manager implementation fails when running soqlQuery with queryMore custom retrieval + aggregate + field same as group by', async () => {
      let hadError = false;
      let err: any;
      try {
        await manager.soqlQuery([{ 
          string: 'SELECT Name FROM Account #Records=10012# #NoSupportQueryMore,max=2000# GROUP BY Name',
          queryMoreField: 'Name' // same as the group by of the previous request it should fail!
        }], simpleLogger);
      } catch (error) {
        hadError = true;
        err = error;
      } finally {
        expect(hadError).toBeTruthy();
        expect(err).toBeDefined();
        expect(err.contextInformation).toBeDefined();
        expect(err.contextInformation.Cause).toBe('Field used in GROUP BY');
      }
    });
  });

  describe('soqlQuery with ids use cases', () => {
    const manyIds = Array.from({ length: 1000 }, (_, i) => `001${String(i).padStart(12, '0')}`);
    const idsInQuery = (query: string) => Array.from(query.matchAll(/'(001\d{12})'/g), (m) => m[1]);
    // The SOQL queries sent by the manager of this file (its jsforce connection is the first one created)
    const sentQueries = (): string[] => jsforce.Connection.mock.results[0].value.query.mock.calls.map((call: unknown[]) => call[0] as string);

    beforeEach(() => {
      jsforce.Connection.mock.results[0].value.query.mockClear();
    });

    it('returns an empty list without sending any query when the list of ids is empty', async () => {
      const results = await manager.soqlQuery([{ string: `SELECT Id FROM Account WHERE Id IN (${SOQL_IDS_PLACEHOLDER}) #Records=10#`, ids: [] }], simpleLogger);
      expect(results).toEqual([[]]);
      expect(sentQueries()).toEqual([]);
    });

    it('throws an error when ids are given but the query has no placeholder', async () => {
      let err: any;
      try {
        await manager.soqlQuery([{ string: 'SELECT Id FROM Account', ids: ['001'] }], simpleLogger);
      } catch (error) {
        err = error;
      }
      expect(err).toBeDefined();
      expect(err.contextInformation?.Cause).toContain('Missing placeholder');
      expect(sentQueries()).toEqual([]);
    });

    it('splits a large list of ids in batches under the encoded length budget, and sends every id once', async () => {
      const results = await manager.soqlQuery([{ string: `SELECT Id FROM Account WHERE Id IN (${SOQL_IDS_PLACEHOLDER}) #Records=1#`, ids: manyIds }], simpleLogger);
      const queries = sentQueries();
      expect(queries.length).toBeGreaterThan(1);
      queries.forEach((query) => {
        expect(query).not.toContain(SOQL_IDS_PLACEHOLDER);
        expect(encodeURIComponent(query.replace(' #Records=1#', '')).length).toBeLessThanOrEqual(1700);
      });
      expect(queries.flatMap((query) => idsInQuery(query))).toEqual(manyIds);
      expect(results[0].length).toBe(queries.length); // the mock returns one record per query
    });

    it('respects the maxIds of the request', async () => {
      await manager.soqlQuery([{ string: `SELECT Id FROM Account WHERE Id IN (${SOQL_IDS_PLACEHOLDER})`, ids: manyIds.slice(0, 120), maxIds: 50 }], simpleLogger);
      expect(sentQueries().map((query) => idsInQuery(query).length).sort((a, b) => b - a)).toEqual([50, 50, 20]);
    });

    it('replaces every placeholder of the query', async () => {
      await manager.soqlQuery([{ string: `SELECT Id FROM Account WHERE Id IN (${SOQL_IDS_PLACEHOLDER}) OR ParentId IN (${SOQL_IDS_PLACEHOLDER})`, ids: ['001A', '001B'] }], simpleLogger);
      expect(sentQueries()).toEqual([`SELECT Id FROM Account WHERE Id IN ('001A','001B') OR ParentId IN ('001A','001B')`]);
    });

    it('does not truncate values that are 18 characters long', async () => {
      await manager.soqlQuery([{ string: `SELECT Id FROM EntityLimit WHERE EntityDefinitionId IN (${SOQL_IDS_PLACEHOLDER})`, ids: ['AccountContactRole', '001000000000001AAA'] }], simpleLogger);
      expect(sentQueries()).toEqual([`SELECT Id FROM EntityLimit WHERE EntityDefinitionId IN ('AccountContactRole','001000000000001AAA')`]);
    });

    it('merges the records of the batches in the right order with the other queries', async () => {
      const results = await manager.soqlQuery([
        { string: 'SELECT Id FROM Account #Records=10#' },
        { string: `SELECT Id FROM Account WHERE Id IN (${SOQL_IDS_PLACEHOLDER}) #Records=3#`, ids: manyIds },
        { string: 'SELECT Id FROM Account #Records=7#' }
      ], simpleLogger);
      const nbBatches = sentQueries().filter((query) => query.includes(' IN (')).length;
      expect(results.length).toBe(3);
      expect(results[0].length).toBe(10);
      expect(results[1].length).toBe(3 * nbBatches);
      expect(results[2].length).toBe(7);
    });
  });

  describe('metadataApi use cases', () => {
    it('checks if the salesforce manager implementation runs readMetadata correctly with explicit members', async () => {
      const results = await manager.readMetadata([{ type: 'ProfilePasswordPolicy #Members=4#', members: [ 'member0', 'member999' ] }], false,simpleLogger);
      expect(results).toBeDefined();
      expect(results instanceof Map).toBeTruthy();
      expect(results.size).toBe(1);
      const policies: any[] | undefined = results.get('ProfilePasswordPolicy #Members=4#');
      expect(policies instanceof Array).toBeTruthy();
      expect(policies?.length).toBe(1); // member0 exists, but member999 does not
    });

    it('checks if the salesforce manager implementation runs readMetadata correctly with star (*) with expandWildcard=true', async () => {
      const results = await manager.readMetadata([{ type: 'ProfilePasswordPolicy #Members=4#', members: [ '*' ] }], true, simpleLogger);
      expect(results).toBeDefined();
      expect(results instanceof Map).toBeTruthy();
      expect(results.size).toBe(1);
      const policies: any[] | undefined = results.get('ProfilePasswordPolicy #Members=4#');
      expect(policies instanceof Array).toBeTruthy();
      expect(policies?.length).toBe(4); // you put '*' with 4 members expected when expanding wildcards
    });

    it('checks if the salesforce manager implementation runs readMetadata correctly with star (*) with expandWildcard=false', async () => {
      const results = await manager.readMetadata([{ type: 'ProfilePasswordPolicy #Members=4#', members: [ '*' ] }], false, simpleLogger);
      expect(results).toBeDefined();
      expect(results instanceof Map).toBeTruthy();
      expect(results.size).toBe(1);
      const policies: any[] | undefined = results.get('ProfilePasswordPolicy #Members=4#');
      expect(policies instanceof Array).toBeTruthy();
      expect(policies?.length).toBe(0); // you put '*' with 4 members expected when expanding wildcards, but expandWildcard=false, so we should have zero!
    });
  });

  describe('readMetadataAtScale use cases', () => {
    it('checks if the salesforce manager implementation runs readMetadataAtScale correctly', async () => {
      const results = await manager.readMetadataAtScale('PageLayout', ['A','B','C'], [], simpleLogger);
      expect(results).toBeDefined();
      expect(results instanceof Array).toBeTruthy();
      expect(results?.length).toBe(3);
    });
  });

  describe('describe use cases', () => {
    it('checks if the salesforce manager implementation runs describe correctly', async () => {
      const result = await manager.describe('Account', simpleLogger);
      expect(result).toBeDefined();
      expect(result.name).toBe('Account');
    });
  });

  describe('describeGlobal use cases', () => {
    it('checks if the salesforce manager implementation runs describeGlobal correctly', async () => {
      const results = await manager.describeGlobal(simpleLogger);
      expect(results).toBeDefined();
      expect(results instanceof Array).toBeTruthy();
      expect(results?.length).toBe(1); // mock is returning an empty array but we artificially added the Activity object
      expect(results[0].name).toBe('Activity');
    });
  });

  describe('recordCount use cases', () => {
    it('checks if the salesforce manager implementation runs recordCount correctly', async () => {
      const result = await manager.recordCount('Account', simpleLogger);
      expect(result).toBeDefined();
      expect(result).toBe(0);
    });
  });

  describe('runAllTests use cases', () => {
    it('checks if the salesforce manager implementation runs runAllTests correctly', async () => {
      const result = await manager.runAllTests(simpleLogger);
      expect(result).toBeDefined();
    });
  });
});