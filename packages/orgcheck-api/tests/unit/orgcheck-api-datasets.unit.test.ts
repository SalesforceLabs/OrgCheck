import { describe, it, expect } from '@jest/globals';
import { SimpleLoggerMock_DoingNothing } from 'tests/utils/orgcheck-api-logger-mock.utility';
import { DataFactoryMock_AllIsOK } from 'tests/utils/orgcheck-api-datafactory-mock.utility';
import { DataFactory } from 'src/api/core/data/orgcheck-api-datafactory-impl';
import { SalesforceManagerMock_SoqlQuery } from 'tests/utils/orgcheck-api-salesforce-mock.utility';
import { DatasetApexClasses } from 'src/api/dataset/orgcheck-api-dataset-apexclasses';
import { DatasetApexTriggers } from 'src/api/dataset/orgcheck-api-dataset-apextriggers';
import { DatasetAppPermissions } from 'src/api/dataset/orgcheck-api-dataset-apppermissions';
import { DatasetCurrentUserPermissions } from 'src/api/dataset/orgcheck-api-dataset-currentuserpermissions';
import { DatasetCustomFields } from 'src/api/dataset/orgcheck-api-dataset-customfields';
import { DatasetCustomLabels } from 'src/api/dataset/orgcheck-api-dataset-customlabels';
import { DatasetDashboards } from 'src/api/dataset/orgcheck-api-dataset-dashboards';
import { DatasetDocuments } from 'src/api/dataset/orgcheck-api-dataset-documents';
import { DatasetFieldPermissions } from 'src/api/dataset/orgcheck-api-dataset-fieldpermissions';
import { DatasetFlows } from 'src/api/dataset/orgcheck-api-dataset-flows';
import { DatasetGroups } from 'src/api/dataset/orgcheck-api-dataset-groups';
import { DatasetLightningAuraComponents } from 'src/api/dataset/orgcheck-api-dataset-lightningauracomponents';
import { DatasetLightningPages } from 'src/api/dataset/orgcheck-api-dataset-lightningpages';
import { DatasetLightningWebComponents } from 'src/api/dataset/orgcheck-api-dataset-lightningwebcomponents';
import { DatasetObject } from 'src/api/dataset/orgcheck-api-dataset-object';
import { DatasetObjectPermissions } from 'src/api/dataset/orgcheck-api-dataset-objectpermissions';
import { DatasetObjects } from 'src/api/dataset/orgcheck-api-dataset-objects';
import { DatasetObjectTypes } from 'src/api/dataset/orgcheck-api-dataset-objecttypes';
import { DatasetOrganization } from 'src/api/dataset/orgcheck-api-dataset-organization';
import { DatasetPackages } from 'src/api/dataset/orgcheck-api-dataset-packages';
import { DatasetPageLayouts } from 'src/api/dataset/orgcheck-api-dataset-pagelayouts';
import { DatasetPermissionSetLicenses } from 'src/api/dataset/orgcheck-api-dataset-permissionsetlicenses';
import { DatasetPermissionSets } from 'src/api/dataset/orgcheck-api-dataset-permissionsets';
import { DatasetProfilePasswordPolicies } from 'src/api/dataset/orgcheck-api-dataset-profilepasswordpolicies';
import { DatasetProfileRestrictions } from 'src/api/dataset/orgcheck-api-dataset-profilerestrictions';
import { DatasetProfiles } from 'src/api/dataset/orgcheck-api-dataset-profiles';
import { SfdcProfile } from 'src/api/data/orgcheck-api-data-profile';
import { DatasetReports } from 'src/api/dataset/orgcheck-api-dataset-reports';
import { DatasetUserRoles } from 'src/api/dataset/orgcheck-api-dataset-userroles';
import { DatasetInternalActiveUsers, DatasetExternalActiveRiskyUsers } from 'src/api/dataset/orgcheck-api-dataset-activeusers';
import { DatasetValidationRules } from 'src/api/dataset/orgcheck-api-dataset-validationrules';
import { DatasetVisualForceComponents } from 'src/api/dataset/orgcheck-api-dataset-visualforcecomponents';
import { DatasetVisualForcePages } from 'src/api/dataset/orgcheck-api-dataset-visualforcepages';
import { DatasetWorkflows } from 'src/api/dataset/orgcheck-api-dataset-workflows';
import { DatasetRecordTypes } from 'src/api/dataset/orgcheck-api-dataset-recordtypes';
import { DatasetReleaseUpdates } from 'src/api/dataset/orgcheck-api-dataset-releaseupdates';
import { DatasetCollaborationGroups } from 'src/api/dataset/orgcheck-api-dataset-collaborationgroups';
import { DatasetHomePageComponents } from 'src/api/dataset/orgcheck-api-dataset-homepagecomponents';
import { DatasetCustomTabs } from 'src/api/dataset/orgcheck-api-dataset-customtabs';
import { DatasetEmailTemplates } from 'src/api/dataset/orgcheck-api-dataset-emailtemplates';
import { OrgCheckGlobalParameter } from 'src/api/core/orgcheck-api-globalparameter';

describe('tests.api.unit.Datasets', () => {

  describe('Basic test for all datasets', () => {
    // Mocking Lightning Flow Scanner to avoid errors in tests for datasets that do
    //  not use it, but still test that the integration does not cause issues
    globalThis.lightningflowscanner = {
      Flow: function() { return {}; },
      scan: function() { return [];}
    }; 
    [
      DatasetApexClasses, DatasetApexTriggers, DatasetAppPermissions, 
      DatasetCurrentUserPermissions, DatasetCustomFields, 
      DatasetCustomLabels, DatasetDashboards, DatasetDocuments, DatasetFieldPermissions, 
      DatasetFlows, DatasetGroups, DatasetLightningAuraComponents, 
      DatasetLightningPages, DatasetLightningWebComponents, 
      /*DatasetObject, */ DatasetObjectPermissions, DatasetObjects, 
      DatasetObjectTypes, DatasetOrganization, DatasetPackages, 
      DatasetPageLayouts, DatasetPermissionSetLicenses, 
      DatasetPermissionSets, DatasetProfilePasswordPolicies, 
      DatasetProfileRestrictions, DatasetProfiles, DatasetReports, DatasetUserRoles, 
      DatasetInternalActiveUsers, DatasetExternalActiveRiskyUsers, DatasetValidationRules, 
      DatasetVisualForceComponents, DatasetVisualForcePages, 
      DatasetWorkflows, DatasetRecordTypes, DatasetCollaborationGroups, 
      DatasetHomePageComponents, DatasetCustomTabs, DatasetEmailTemplates,
      DatasetReleaseUpdates
    ].forEach((datasetClass) => {
      const dataset = new datasetClass();
      it(`checks if ${dataset.constructor.name} runs correctly`, async () => {
        const sfdcManager = new SalesforceManagerMock_SoqlQuery();
        let hadError = false;
        let errorMessageIfAny: string | undefined = undefined;
        try {
          const results: any = await dataset.run(sfdcManager, new DataFactoryMock_AllIsOK(), new SimpleLoggerMock_DoingNothing(), new Map());
          expect(results).toBeDefined();
          expect(results instanceof Map).toBeTruthy();
          expect(results.size).toBeDefined();
        } catch (error: any) {
          hadError = true;
          errorMessageIfAny = error?.message;
        } finally {
          // hadError = true -> OK
          // hadError = false AND msg startsWith.... = true -> OK
          // hadError = false AND msg startsWith.... = false -> KO
          expect(hadError === false && errorMessageIfAny?.startsWith(`${dataset.constructor.name}: `) === false).toBeFalsy();
        }
      });
    });
  });

  describe('Specific test for DatasetApexClasses', () => {
    const dataset = new DatasetApexClasses();      
    it('checks if regex are correct', async() => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      sfdcManager.addSoqlQueryResponse('FROM ApexClass ', [
        {
          Id: '01',
          Name: 'TestA',
          SymbolTable: { tableDeclaration: { modifiers: [ 'testMethod' ] }},
          Body: "@isTest \nprivate class TestA {\n public static void test() {\n assert.fail ();\n //Assert.fail();\n /*Assert.areEqual(true, '', 'ii'); aSSert.isFalse(1 == 1, 'false');*/\n}\n}"
        },
        {
          Id: '02',
          Name: 'TestB',
          SymbolTable: { tableDeclaration: { modifiers: [ 'testMethod' ] }},
          Body: "@isTest (SeeAllData=true) \nprivate class TestB {\n public static void test() {\n assert.fail ();\n Assert.fail();\n /*Assert.areEqual(true, '', 'ii'); aSSert.isFalse(1 == 1, 'false');*/\n}\n}"
        },
        {
          Id: '03',
          Name: 'TestC',
          SymbolTable: { tableDeclaration: { modifiers: [ 'testMethod' ] }},
          Body: "@isTest (SeeAllData=false) \nprivate class TestC {\n public static void test() {\n assert.fail ();\n Assert.fail();\n Assert.areEqual(true, '', 'ii'); aSSert.isFalse(1 == 1, 'false');\n}\n}"
        },
        {
          Id: '04',
          Name: 'C',
          SymbolTable: { tableDeclaration: { modifiers: [] }},
          Body: "public class C {\n public static void doSomething() {\n assert.fail ();\n}\n}"
        },
        {
          Id: '05',
          Name: 'TestD',
          SymbolTable: { tableDeclaration: { modifiers: [ 'testMethod' ] }},
          Body: "@isTest(SeeAllData=true) \nprivate class TestD {\n public static void test() {\n}\n}"
        },
        {
          Id: '06',
          Name: 'AccountRest',
          SymbolTable: {
            tableDeclaration: { modifiers: [ 'global', 'with sharing' ], annotations: [{ name: 'RestResource' }] },
            methods: [{ name: 'doGet', modifiers: [ 'global', 'static' ] }]
          },
          Body: "@RestResource(urlMapping='/Account/*') \nglobal with sharing class AccountRest {\n @HttpGet global static void doGet() {\n}\n}"
        },
        {
          Id: '07',
          Name: 'AccountSoap',
          SymbolTable: {
            tableDeclaration: { modifiers: [ 'global' ], annotations: [] },
            methods: [{ name: 'sayHello', modifiers: [ 'global', 'static', 'webservice' ] }]
          },
          Body: "global class AccountSoap {\n webservice static String sayHello(String name) {\n return name;\n}\n}"
        },
        {
          Id: '08',
          Name: 'PlainClass',
          SymbolTable: {
            tableDeclaration: { modifiers: [ 'public' ], annotations: [{ name: 'Deprecated' }] },
            methods: [{ name: 'run', modifiers: [ 'public', 'static' ] }]
          },
          Body: "public class PlainClass {\n public static void run() {\n}\n}"
        }
      ])
      const results: Map<string, any> = await dataset.run(sfdcManager, new DataFactoryMock_AllIsOK(), new SimpleLoggerMock_DoingNothing());
      expect(results).toBeDefined();
      expect(results instanceof Map).toBeTruthy();
      expect(results.size).toBe(8);
      expect(results.get('01').name).toBe('TestA');
      expect(results.get('01').isTest).toBeTruthy();
      expect(results.get('01').isTestSeeAllData).toBeFalsy();
      expect(results.get('01').nbSystemAsserts).toBe(1);
      expect(results.get('02').name).toBe('TestB');
      expect(results.get('02').isTest).toBeTruthy();
      expect(results.get('02').isTestSeeAllData).toBeTruthy();
      expect(results.get('02').nbSystemAsserts).toBe(2);
      expect(results.get('03').name).toBe('TestC');
      expect(results.get('03').isTest).toBeTruthy();
      expect(results.get('03').isTestSeeAllData).toBeFalsy();
      expect(results.get('03').nbSystemAsserts).toBe(4);
      expect(results.get('04').name).toBe('C');
      expect(results.get('04').isTest).toBeFalsy();
      expect(results.get('04').isTestSeeAllData).toBeFalsy();
      expect(results.get('04').nbSystemAsserts).toBeUndefined();
      expect(results.get('05').name).toBe('TestD');
      expect(results.get('05').isTest).toBeTruthy();
      expect(results.get('05').isTestSeeAllData).toBeTruthy();
      expect(results.get('05').nbSystemAsserts).toBe(0);
      expect(results.get('06').isRestResource).toBeTruthy();
      expect(results.get('06').isSoapService).toBeFalsy();
      expect(results.get('07').isRestResource).toBeFalsy();
      expect(results.get('07').isSoapService).toBeTruthy();
      expect(results.get('08').isRestResource).toBeFalsy();
      expect(results.get('08').isSoapService).toBeFalsy();
    });
  });

  describe('Specific test for DatasetGroups', () => {
    const dataset = new DatasetGroups();      
    it('checks if mapping is correct', async() => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      sfdcManager.addSoqlQueryResponse('FROM Group ', [
        { Id: '01', Name: 'n01', DeveloperName: 'dn01', DoesIncludeBosses: true,  Type: 'Regular' },
        { Id: '02', Name: 'n02', DeveloperName: 'dn02', DoesIncludeBosses: false, Type: 'Regular' },
        { Id: '03', Name: 'n03', DeveloperName: 'dn03', DoesIncludeBosses: false, Type: 'Queue' },
        { Id: '04', Name: 'n04', DeveloperName: 'dn04', DoesIncludeBosses: true,  Type: 'Role', RelatedId: '0A', Related: { Name: 'n0A' } },
        { Id: '05', Name: 'n05', DeveloperName: 'dn05', DoesIncludeBosses: false, Type: 'RoleAndSubordinates', RelatedId: '0B', Related: { Name: 'n0B' }},
        { Id: '06', Name: 'n06', DeveloperName: 'dn06', DoesIncludeBosses: false, Type: 'RoleAndSubordinatesInternal' },
        { Id: '07', Name: 'n07', DeveloperName: 'dn07', DoesIncludeBosses: false, Type: 'AllCustomerPortal' },
        { Id: '08', Name: 'n08', DeveloperName: 'dn08', DoesIncludeBosses: false, Type: 'Organization' },
        { Id: '09', Name: 'n09', DeveloperName: 'dn09', DoesIncludeBosses: false, Type: 'PRMOrganization' },
        { Id: '10', Name: 'n10', DeveloperName: 'dn10', DoesIncludeBosses: false, Type: 'GuestUserGroup' },
      ]);
      const results: Map<string, any> = await dataset.run(sfdcManager, new DataFactoryMock_AllIsOK(), new SimpleLoggerMock_DoingNothing());
      expect(results).toBeDefined();
      expect(results instanceof Map).toBeTruthy();
      expect(results.size).toBe(10);
      expect(results.get('01').name).toBe('n01');
      expect(results.get('01').developerName).toBe('dn01');
      expect(results.get('01').type).toBe('PublicGroup');
      expect(results.get('01').isPublicGroup).toBeTruthy();
      expect(results.get('01').isQueue).toBeFalsy();
      expect(results.get('01').nbDirectMembers).toBe(0);
      expect(results.get('01').directUserIds?.length).toBe(0);
      expect(results.get('01').directGroupIds?.length).toBe(0);
      expect(results.get('01').includeBosses).toBeTruthy();
      expect(results.get('01').includeSubordinates).toBeFalsy();
      expect(results.get('01').relatedId).toBeUndefined();
      expect(results.get('03').name).toBe('n03');
      expect(results.get('03').developerName).toBe('dn03');
      expect(results.get('03').type).toBe('Queue');
      expect(results.get('03').isPublicGroup).toBeFalsy();
      expect(results.get('03').isQueue).toBeTruthy();
      expect(results.get('03').nbDirectMembers).toBe(0);
      expect(results.get('03').directUserIds?.length).toBe(0);
      expect(results.get('03').directGroupIds?.length).toBe(0);
      expect(results.get('03').includeBosses).toBeFalsy();
      expect(results.get('03').includeSubordinates).toBeFalsy();
      expect(results.get('03').relatedId).toBeUndefined();
      expect(results.get('04').name).toBe('n0A'); // should be the name of the related role!
      expect(results.get('04').developerName).toBeUndefined(); // no developer name for roles
      expect(results.get('04').type).toBe('UserRole');
      expect(results.get('04').isPublicGroup).toBeFalsy();
      expect(results.get('04').isQueue).toBeFalsy();
      expect(results.get('04').nbDirectMembers).toBe(0);
      expect(results.get('04').directUserIds?.length).toBe(0);
      expect(results.get('04').directGroupIds?.length).toBe(0);
      expect(results.get('04').includeBosses).toBeFalsy();
      expect(results.get('04').includeSubordinates).toBeFalsy();
      expect(results.get('04').relatedId).toBe('0A');
      expect(results.get('06').name).toBe('(unknown)'); // In this case we do not have a related role so name is unknown!
      expect(results.get('06').developerName).toBeUndefined(); // no developer name for roles
      expect(results.get('06').type).toBe('UserRole');
      expect(results.get('06').isPublicGroup).toBeFalsy();
      expect(results.get('06').isQueue).toBeFalsy();
      expect(results.get('06').nbDirectMembers).toBe(0);
      expect(results.get('06').directUserIds?.length).toBe(0);
      expect(results.get('06').directGroupIds?.length).toBe(0);
      expect(results.get('06').includeBosses).toBeFalsy();
      expect(results.get('06').includeSubordinates).toBeTruthy();
      expect(results.get('06').relatedId).toBeUndefined(); // In this case we do not have a related role so relatedId is undefined!
    });
  });

  describe('Specific test for DatasetRecordTypes', () => { 
    const dataset = new DatasetRecordTypes();
    it('checks if regex are correct', async() => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      const results = await dataset.run(sfdcManager, new DataFactoryMock_AllIsOK(), new SimpleLoggerMock_DoingNothing());
      expect(results).toBeDefined();
      expect(results instanceof Map).toBeTruthy();
      expect(results.size).toBe(0);
    });
    it('checks if we get the correct data', async() => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      sfdcManager.addSoqlQueryResponse('FROM RecordType ', [
        {
          DeveloperName: 'RecordType1', 
          Id: '01', 
          Name: 'Name1', 
          SobjectType: 'Account'
        }
      ]);
      const results: Map<string, any> = await dataset.run(sfdcManager, new DataFactoryMock_AllIsOK(), new SimpleLoggerMock_DoingNothing());
      expect(results).toBeDefined();
      expect(results instanceof Map).toBeTruthy();
      expect(results.size).toBe(1);
      expect(results.get('01')).toBeDefined();
      expect(results.get('01').name).toBe('Name1');
      expect(results.get('01').developerName).toBe('RecordType1');
      expect(results.get('01').objectId).toBe('Account'); 
    });
  });

  describe('Specific test for DatasetCurrentUserPermissions', () => {  
    const dataset = new DatasetCurrentUserPermissions();  
    it('checks if this dataset class runs correctly', async () => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      sfdcManager.addSoqlQueryResponse('SELECT PermissionsA FROM UserPermissionAccess', [{ attributes: {}, PermissionsA: true }]);
      sfdcManager.addSoqlQueryResponse('SELECT PermissionsB FROM UserPermissionAccess', [{ attributes: {}, PermissionsB: false }]);
      sfdcManager.addSoqlQueryResponse('SELECT PermissionsC FROM UserPermissionAccess', [{ attributes: {}, PermissionsC: false }]);
      const parameters = new Map([ ['permissions', ['A', 'B', 'c']] ]); // note the case difference on c!
      const results = await dataset.run(sfdcManager, new DataFactoryMock_AllIsOK(), new SimpleLoggerMock_DoingNothing(), parameters);
      expect(results).toBeDefined();
      expect(results instanceof Map).toBeTruthy();
      expect(results.size).toBe(2); // a and b are present, c is ignored because not the same case
      // PermissionsA is returned by Mock SOQL + the name matches the first parameters (capital A after "Permissions")
      expect(results.has('A')).toBeTruthy(); // the key is present in the result map
      expect(results.get('A')).toBeTruthy(); // and the value is true (value comes from Mock SOQL)
      // PermissionsB is returned by Mock SOQL + the name matches the second parameters (capital B after "Permissions")
      expect(results.has('B')).toBeTruthy(); // the key is present in the result map
      expect(results.get('B')).toBeFalsy(); // and the value is false (value comes from Mock SOQL)
      // PermissionsC is returned by Mock SOQL + BUT the name DOES NOT matches the third `parameters` map (lower c after "Permissions")
      expect(results.has('C')).toBeFalsy(); // the key is therefore NOT present in the result map
      expect(results.get('C')).toBeUndefined();  // Getting this key results of an undefined value
      // Permissionsc is NOT returned by Mock SOQL + BUT the name matches the third parameters (lower c after "Permissions")
      expect(results.has('c')).toBeFalsy(); // the key is not even present in the result map
      expect(results.get('c')).toBeUndefined();  // Getting this key results of an undefined value because Mock SOQL did not return it
    });
    it('checks if this dataset class runs correctly when one of the permission is not defined in the org', async () => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      sfdcManager.addSoqlQueryResponse('SELECT PermissionsA FROM UserPermissionAccess', [{ attributes: {}, PermissionsA: true }]);
      sfdcManager.addSoqlQueryResponse('SELECT PermissionsZ FROM UserPermissionAccess', []); // PermissionsZ is an invalid field for this org but as we byPass 'INVALID_FIELD', the manager return an empty array
      const resultsKO = await dataset.run(sfdcManager, new DataFactoryMock_AllIsOK(), new SimpleLoggerMock_DoingNothing(), new Map([ ['permissions', ['A', 'Z']] ]));
      expect(resultsKO).toBeDefined();
    });
  });

  describe('Specific test for DatasetProfiles', () => {
    const dataset = new DatasetProfiles();
    const profileRecord = (id: string, name: string) => ({
      ProfileId: id,
      Profile: { Name: name, Description: `${name} description` },
      IsCustom: true,
      License: { Name: 'Salesforce' },
      NamespacePrefix: '',
      PermissionsApiEnabled: false,
      PermissionsViewSetup: false,
      PermissionsModifyAllData: false,
      PermissionsViewAllData: false,
      PermissionsManageUsers: false,
      PermissionsCustomizeApplication: false,
      CreatedDate: 0,
      LastModifiedDate: 0
    });

    it('computes read-only object flags from aggregates', async () => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      sfdcManager.addSoqlQueryResponse('SELECT ProfileId, Profile.Name', [
        profileRecord('00eRO1', 'Read Only Profile'),
        profileRecord('00eWR1', 'Writable Objects Profile'),
        profileRecord('00eNP1', 'No Permissions Profile')
      ]);
      sfdcManager.addSoqlQueryResponse('COUNT(SobjectType) CountObject', [
        { ProfileId: '00eRO1', CountObject: 5 },
        { ProfileId: '00eWR1', CountObject: 8 }
      ]);
      sfdcManager.addSoqlQueryResponse('COUNT(SobjectType) CountWritableObject', [
        { ProfileId: '00eWR1', CountWritableObject: 3 }
      ]);
      sfdcManager.addSoqlQueryResponse('FROM FieldPermissions', [
        { ProfileId: '00eRO1', CountField: 10 },
        { ProfileId: '00eWR1', CountField: 2 }
      ]);
      sfdcManager.addSoqlQueryResponse('FROM PermissionSetAssignment', []);

      const results = await dataset.run(sfdcManager, new DataFactoryMock_AllIsOK(), new SimpleLoggerMock_DoingNothing()) as Map<string, SfdcProfile>;
      expect(results).toBeDefined();
      expect(results.size).toBe(3);

      const readOnly = results.get('00eRO1');
      expect(readOnly?.nbObjectPermissions).toBe(5);
      expect(readOnly?.nbWritableObjectPermissions).toBe(0);
      expect(readOnly?.isFullyReadOnlyObjects).toBe(true);
      expect(readOnly?.nbFieldPermissions).toBe(10);

      const writableObjects = results.get('00eWR1');
      expect(writableObjects?.nbObjectPermissions).toBe(8);
      expect(writableObjects?.nbWritableObjectPermissions).toBe(3);
      expect(writableObjects?.isFullyReadOnlyObjects).toBe(false);
      expect(writableObjects?.nbFieldPermissions).toBe(2);

      const noPermissions = results.get('00eNP1');
      expect(noPermissions?.nbObjectPermissions).toBe(0);
      expect(noPermissions?.nbWritableObjectPermissions).toBe(0);
      expect(noPermissions?.isFullyReadOnlyObjects).toBe(true);
      expect(noPermissions?.nbFieldPermissions).toBe(0);
    });
  });

  describe('Specific test for DatasetFieldPermissions', () => {
    const dataset = new DatasetFieldPermissions();      
    it('checks if this dataset class runs correctly', async () => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      sfdcManager.addSoqlQueryResponse('FROM FieldPermissions', [
        { Field: 'Account.Name', PermissionsRead: true, PermissionsEdit: true, ParentId: '0MQ123', Parent: null},
        { Field: 'Account.Name', PermissionsRead: true, PermissionsEdit: true, ParentId: '0PS123', Parent: { IsOwnedByProfile: false, ProfileId: null }},
        { Field: 'Account.Name', PermissionsRead: true, PermissionsEdit: false, ParentId: '0PS456', Parent: { IsOwnedByProfile: true, ProfileId: '00eABC' }},
        { Field: 'Account.Name', PermissionsRead: false, PermissionsEdit: false, ParentId: '0PS789', Parent: { IsOwnedByProfile: true, ProfileId: 'XYZ' }}
      ]);
      const results = await dataset.run(sfdcManager, new DataFactoryMock_AllIsOK(), new SimpleLoggerMock_DoingNothing(), new Map([ ['sobject','Account'] ]));
      expect(results).toBeDefined();
      expect(results instanceof Map).toBeTruthy();
      expect(results.size).toBe(3);
    });
  });

  describe('Specific test for DatasetObject', () => {
    const dataset = new DatasetObject();      
    it('checks if this dataset class runs correctly', async () => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      sfdcManager.addSoqlQueryResponse('FROM EntityDefinition', [
        { DurableId: 'Account', NamespacePrefix: null, DeveloperName: 'Account', QualifiedApiName: 'Account', ExternalSharingModel: 'private', InternalSharingModel: 'private' }
      ]);
      const result = await dataset.run(sfdcManager, new DataFactoryMock_AllIsOK(), new SimpleLoggerMock_DoingNothing(), new Map([ ['sobject','Account'] ]));
      expect(result).toBeDefined();
      expect(result instanceof Map).toBeFalsy();
      expect(result instanceof Object).toBeTruthy();
      expect(result).toHaveProperty('id');
      expect(result.id).toBe('Account');
    });

    it('checks if this dataset sets "last modified record" to "undefined" when the object has no record', async () => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      sfdcManager.setDescribe({ 
        name: 'Account', label: 'Account', queryable: true, custom: false,
        fields: [
          { id: 'Account.CreatedDate', name: 'CreatedDate', type: 'datetime', nillable: false, isIndexed: true },
          { id: 'Account.CreatedById', name: 'CreatedById', type: 'reference', nillable: false, isIndexed: false },
          { id: 'Account.LastModifiedDate', name: 'LastModifiedDate', type: 'datetime', nillable: false, isIndexed: true },
          { id: 'Account.LastModifiedById', name: 'LastModifiedById', type: 'reference', nillable: false, isIndexed: false },
        ]
      });
      sfdcManager.addSoqlQueryResponse('FROM EntityDefinition', [
        { DurableId: 'Account', NamespacePrefix: null, DeveloperName: 'Account', QualifiedApiName: 'Account', 
          ExternalSharingModel: 'private', InternalSharingModel: 'private' }
      ]);
      const dataFactory = new DataFactoryMock_AllIsOK();
      const logger = new SimpleLoggerMock_DoingNothing();
      const parameters = new Map([ ['sobject','Account'] ]);
      sfdcManager.setRecordCount('Account', 0);
      const result = await dataset.run(sfdcManager, dataFactory, logger, parameters);
      expect(result.recordCount).toBe(0);
      expect(sfdcManager.soqlQueriesRan).toHaveLength(4);
      expect(result.lastModifiedRecordDate).toBeUndefined();
    });

    it('checks if this dataset set "last modified record" correctly when the object has count of records > 0', async () => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      sfdcManager.setDescribe({ 
        name: 'Account', label: 'Account', queryable: true, custom: false,
        fields: [
          { id: 'CreatedDate', name: 'CreatedDate', type: 'datetime', nillable: false, isIndexed: true },
          { id: 'CreatedById', name: 'CreatedById', type: 'reference', nillable: false, isIndexed: false },
          { id: 'LastModifiedDate', name: 'LastModifiedDate', type: 'datetime', nillable: false, isIndexed: true },
          { id: 'LastModifiedById', name: 'LastModifiedById', type: 'reference', nillable: false, isIndexed: false },
        ]
      });
      sfdcManager.addSoqlQueryResponse('FROM EntityDefinition', [
        { DurableId: 'Account', NamespacePrefix: null, DeveloperName: 'Account', QualifiedApiName: 'Account', 
          ExternalSharingModel: 'private', InternalSharingModel: 'private' }
      ]);
      sfdcManager.addSoqlQueryResponse('FROM FieldDefinition', [
        {  DurableId: 'Account.CreatedDate', QualifiedApiName: 'CreatedDate', Description: 'Created Date', IsIndexed: true },
        {  DurableId: 'Account.LastModifiedById', QualifiedApiName: 'LastModifiedById', Description: 'Last Modified By', IsIndexed: false },
        {  DurableId: 'Account.LastModifiedDate', QualifiedApiName: 'LastModifiedDate', Description: 'Last Modified Date', IsIndexed: true },
        {  DurableId: 'Account.CreatedById', QualifiedApiName: 'CreatedById', Description: 'Created By', IsIndexed: false },
      ]);
      const lastModificationDate = Date.parse('2019-03-01T08:30:00.000Z');
      sfdcManager.addSoqlQueryResponse(' FROM Account ORDER BY ', [
        { LastModifiedDate: lastModificationDate }
      ]);
      const dataFactory = new DataFactoryMock_AllIsOK();
      const logger = new SimpleLoggerMock_DoingNothing();
      const parameters = new Map([ ['sobject','Account'] ]);
      sfdcManager.setRecordCount('Account', 42);
      const result = await dataset.run(sfdcManager, dataFactory, logger, parameters);
      expect(result.recordCount).toBe(42);
      expect(sfdcManager.soqlQueriesRan).toHaveLength(5);
      expect(sfdcManager.soqlQueriesRan.some((query) => query.includes(
        'SELECT LastModifiedDate FROM Account ORDER BY LastModifiedDate DESC LIMIT 1'))).toBeTruthy();
      expect(result.lastModifiedRecordDate).toBe(lastModificationDate);
    });

    it('checks if this dataset gets the last modification date of a custom object', async () => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      sfdcManager.setDescribe({ name: 'MyObject__c', label: 'My Object', queryable: true, custom: true, fields: [
        { id: 'LastModifiedDate', name: 'LastModifiedDate', type: 'datetime', nillable: false, isIndexed: true },
        { id: 'CreatedDate', name: 'CreatedDate', type: 'datetime', nillable: false, isIndexed: true },
      ] });
      sfdcManager.setRecordCount('MyObject__c', 0);
      const lastModifiedDate = Date.parse('2019-03-01T08:30:00.000Z');
      sfdcManager.addSoqlQueryResponse('FROM EntityDefinition', [
        { DurableId: '01I000000000001', NamespacePrefix: null, DeveloperName: 'MyObject', QualifiedApiName: 'MyObject__c', 
          ExternalSharingModel: 'private', InternalSharingModel: 'private', LastModifiedDate: lastModifiedDate }
      ]);
      const result = await dataset.run(sfdcManager, new DataFactoryMock_AllIsOK(), new SimpleLoggerMock_DoingNothing(), new Map([ ['sobject','MyObject__c'] ]));
      expect(result.lastModifiedDate).toBe(lastModifiedDate);
      // The creation date is asked for that specific custom object, based on the durable id of the entity
      expect(sfdcManager.soqlQueriesRan.some((query) => query.includes(`FROM EntityDefinition WHERE QualifiedApiName = 'MyObject__c' LIMIT 1`))).toBeTruthy();
    });
  });

  describe('Specific test for DatasetObjects', () => {
    const dataset = new DatasetObjects();      
    it('checks if this dataset runs correctly', async () => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      sfdcManager.setDescribeGolbal([
        { name: 'a', customSetting: false, label: 'Object A' },
        { name: 'b', customSetting: false, label: 'Object B' },
        { name: 'c', customSetting: false, label: 'Object C' },
      ]);
      sfdcManager.addSoqlQueryResponse('FROM EntityDefinition', [
        { DurableId: 'a', NamespacePrefix: null, DeveloperName: 'a', QualifiedApiName: 'a__c', ExternalSharingModel: 'private', InternalSharingModel: 'private' },
        { DurableId: 'b', NamespacePrefix: 'test', DeveloperName: 'b', QualifiedApiName: 'test__b__c', ExternalSharingModel: 'private', InternalSharingModel: 'private' },
        { DurableId: 'c', NamespacePrefix: null, DeveloperName: 'c', QualifiedApiName: 'c__c', ExternalSharingModel: 'private', InternalSharingModel: 'private' }
      ]);
      const results = await dataset.run(
        sfdcManager, 
        new DataFactoryMock_AllIsOK(), 
        new SimpleLoggerMock_DoingNothing(), 
        new Map([[ OrgCheckGlobalParameter.OBJECTS_MODE, OrgCheckGlobalParameter.OBJECTS_MODE_FULL]])
      );
      expect(results).toBeDefined();
      expect(results instanceof Map).toBeTruthy();
      expect(results.size).toBe(0);
    });
    it('checks if we do not have a regression for issue #476', async () => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      const describeGlobal: any[] = [
        {
          activateable: false, associateEntityType: "ChangeEvent", associateParentEntity: "Activation__c",
          createable: false, custom: false, customSetting: false, deepCloneable: false, deletable: false, 
          deprecatedAndHidden: false, feedEnabled: false, hasSubtypes: false, isInterface: false, 
          isSubtype: false, keyPrefix: null, layoutable: false, mergeable: false, mruEnabled: false,
          label: "Change Event: Activation", labelPlural: "Change Event: Activation", name: "Activation__ChangeEvent", 
          queryable: false, replicateable: false, retrieveable: true, searchable: false, triggerable: true, 
          undeletable: false, updateable: false,
          urls: {
            rowTemplate: "/services/data/v66.0/sobjects/Activation__ChangeEvent/{ID}",
            eventSchema: "/services/data/v66.0/sobjects/Activation__ChangeEvent/eventSchema",
            describe: "/services/data/v66.0/sobjects/Activation__ChangeEvent/describe",
            sobject: "/services/data/v66.0/sobjects/Activation__ChangeEvent"
          }
        },
        {
          activateable: false, associateEntityType: "Feed", associateParentEntity: "Activation__c",
          createable: false, custom: false, customSetting: false, deepCloneable: false, deletable: true, 
          deprecatedAndHidden: false, feedEnabled: false, hasSubtypes: false, isInterface: false, 
          isSubtype: false, keyPrefix: null, layoutable: false, mergeable: false, mruEnabled: false, 
          label: "Feed: Activation", labelPlural: "Feed: Activation", name: "Activation__Feed", 
          queryable: true, replicateable: true, retrieveable: true, searchable: false, triggerable: false, 
          undeletable: false, updateable: false,
          urls: {
            rowTemplate: "/services/data/v66.0/sobjects/Activation__Feed/{ID}",
            describe: "/services/data/v66.0/sobjects/Activation__Feed/describe",
            sobject: "/services/data/v66.0/sobjects/Activation__Feed"
          }
        }, {
          activateable: false, associateEntityType: null, associateParentEntity: null, createable: true, 
          custom: true, customSetting: false, deepCloneable: false, deletable: true, deprecatedAndHidden: false, 
          feedEnabled: true, hasSubtypes: false, isInterface: false, isSubtype: false, keyPrefix: "a3L", 
          layoutable: true, mergeable: false, mruEnabled: true, queryable: true, replicateable: true, 
          label: "Activation", labelPlural: "Activations", name: "Activation__c", 
          retrieveable: true, searchable: true, triggerable: true, undeletable: true, updateable: true,
          urls: {
            compactLayouts: "/services/data/v66.0/sobjects/Activation__c/describe/compactLayouts",
            rowTemplate: "/services/data/v66.0/sobjects/Activation__c/{ID}",
            approvalLayouts: "/services/data/v66.0/sobjects/Activation__c/describe/approvalLayouts",
            describe: "/services/data/v66.0/sobjects/Activation__c/describe",
            quickActions: "/services/data/v66.0/sobjects/Activation__c/quickActions",
            layouts: "/services/data/v66.0/sobjects/Activation__c/describe/layouts",
            sobject: "/services/data/v66.0/sobjects/Activation__c"
          }
        }, {
          activateable: false, associateEntityType: null, associateParentEntity: null, createable: true, 
          custom: true, customSetting: false, deepCloneable: false, deletable: true, deprecatedAndHidden: false, 
          feedEnabled: true, hasSubtypes: false, isInterface: false, isSubtype: false, keyPrefix: "a3V", 
          layoutable: true, mergeable: false, mruEnabled: true, queryable: true, replicateable: true, 
          label: "CR Volunteers", labelPlural: "CR Volunteers", name: "CR_Volunteers__c", 
          retrieveable: true, searchable: true, triggerable: true, undeletable: true, updateable: true,
          urls: {
            compactLayouts: "/services/data/v66.0/sobjects/CR_Volunteers__c/describe/compactLayouts",
            rowTemplate: "/services/data/v66.0/sobjects/CR_Volunteers__c/{ID}",
            approvalLayouts: "/services/data/v66.0/sobjects/CR_Volunteers__c/describe/approvalLayouts",
            describe: "/services/data/v66.0/sobjects/CR_Volunteers__c/describe",
            quickActions: "/services/data/v66.0/sobjects/CR_Volunteers__c/quickActions",
            layouts: "/services/data/v66.0/sobjects/CR_Volunteers__c/describe/layouts",
            sobject: "/services/data/v66.0/sobjects/CR_Volunteers__c"
          }
        }
      ];
      const entityDefinitions = [
        { DurableId: '0117V000000VJvx', NamespacePrefix: '', DeveloperName: 'Activation', 
          QualifiedApiName: 'Activation__c', ExternalSharingModel: 'private', InternalSharingModel: 'private' },
        { DurableId: '0117V000000VJw7', NamespacePrefix: null, DeveloperName: 'CR_Volunteers', 
          QualifiedApiName: 'CR_Volunteers__c', ExternalSharingModel: 'private', InternalSharingModel: 'private' }
      ];
      for (let o = 0; o < 10; o++) {
        entityDefinitions.push({ 
          DurableId: `0117V000000${o}`, NamespacePrefix: '', DeveloperName: `${o}`, 
          QualifiedApiName: `${o}__c`, ExternalSharingModel: 'private', InternalSharingModel: 'private' });
        describeGlobal.push({ activateable: false, associateEntityType: null, associateParentEntity: null,
          createable: true, custom: true, customSetting: false, deepCloneable: false,
          deletable: true, deprecatedAndHidden: false, feedEnabled: true, hasSubtypes: false,
          isInterface: false, isSubtype: false, keyPrefix: "a3V", label: `${o}`,
          labelPlural: `${o}s`, layoutable: true, mergeable: false, mruEnabled: true,
          name: `${o}__c`, queryable: true, replicateable: true, retrieveable: true,
          searchable: true, triggerable: true, undeletable: true, updateable: true, urls: {
            rowTemplate: "/services/data/v66.0/sobjects/${o}__c/{ID}",
            eventSchema: "/services/data/v66.0/sobjects/${o}__c/eventSchema",
            describe: "/services/data/v66.0/sobjects/${o}__c/describe",
            sobject: "/services/data/v66.0/sobjects/${o}__c"
          }
        });
      }
      sfdcManager.setDescribeGolbal(describeGlobal);
      sfdcManager.addSoqlQueryResponse('FROM EntityDefinition', entityDefinitions);
      const results = await dataset.run(
        sfdcManager, 
        new DataFactoryMock_AllIsOK(), 
        new SimpleLoggerMock_DoingNothing(),
        new Map([[ OrgCheckGlobalParameter.OBJECTS_MODE, OrgCheckGlobalParameter.OBJECTS_MODE_FULL]])
      );
      expect(results).toBeDefined();
      expect(results instanceof Map).toBeTruthy();
      expect(results.size).toBe(12);
      expect(results.has('Activation__c')).toBeTruthy();
      expect(results.has('CR_Volunteers__c')).toBeTruthy();
      expect(results.has('0__c')).toBeTruthy();
      expect(results.has('9__c')).toBeTruthy();
    });
    it('checks if apex trigger counts are split by status for issue #730', async () => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      sfdcManager.setDescribeGolbal([
        { name: 'Account', customSetting: false, label: 'Account' },
        { name: 'Contact', customSetting: false, label: 'Contact' }
      ]);
      sfdcManager.addSoqlQueryResponse('FROM EntityDefinition', [
        { DurableId: 'AccountId', NamespacePrefix: null, DeveloperName: 'Account', QualifiedApiName: 'Account', ExternalSharingModel: 'private', InternalSharingModel: 'private' },
        { DurableId: 'ContactId', NamespacePrefix: null, DeveloperName: 'Contact', QualifiedApiName: 'Contact', ExternalSharingModel: 'private', InternalSharingModel: 'private' }
      ]);
      sfdcManager.addSoqlQueryResponse('FROM ApexTrigger', [
        { EntityDefinitionId: 'AccountId', Status: 'Active', NbTriggers: 2 },
        { EntityDefinitionId: 'AccountId', Status: 'Inactive', NbTriggers: 1 },
        { EntityDefinitionId: 'ContactId', Status: 'Active', NbTriggers: 3 }
      ]);
      const results = await dataset.run(
        sfdcManager,
        new DataFactoryMock_AllIsOK(),
        new SimpleLoggerMock_DoingNothing(),
        new Map([[ OrgCheckGlobalParameter.OBJECTS_MODE, OrgCheckGlobalParameter.OBJECTS_MODE_FULL]])
      );
      expect(results.size).toBe(2);
      const account = results.get('Account');
      expect(account).toBeDefined();
      expect(account?.nbApexTriggers).toBe(3);
      expect(account?.nbActiveApexTriggers).toBe(2);
      expect(account?.nbInactiveApexTriggers).toBe(1);
      const contact = results.get('Contact');
      expect(contact).toBeDefined();
      expect(contact?.nbApexTriggers).toBe(3);
      expect(contact?.nbActiveApexTriggers).toBe(3);
      expect(contact?.nbInactiveApexTriggers).toBe(0);
    });
    it('checks if validation rule counts are split by activation for issue #729', async () => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      sfdcManager.setDescribeGolbal([
        { name: 'Account', customSetting: false, label: 'Account' },
        { name: 'Contact', customSetting: false, label: 'Contact' }
      ]);
      sfdcManager.addSoqlQueryResponse('FROM EntityDefinition', [
        { DurableId: 'AccountId', NamespacePrefix: null, DeveloperName: 'Account', QualifiedApiName: 'Account', ExternalSharingModel: 'private', InternalSharingModel: 'private' },
        { DurableId: 'ContactId', NamespacePrefix: null, DeveloperName: 'Contact', QualifiedApiName: 'Contact', ExternalSharingModel: 'private', InternalSharingModel: 'private' }
      ]);
      sfdcManager.addSoqlQueryResponse('FROM ValidationRule', [
        { EntityDefinitionId: 'AccountId', Active: true, NbValidationRules: 2 },
        { EntityDefinitionId: 'AccountId', Active: false, NbValidationRules: 1 },
        { EntityDefinitionId: 'ContactId', Active: true, NbValidationRules: 3 }
      ]);
      const results = await dataset.run(
        sfdcManager,
        new DataFactoryMock_AllIsOK(),
        new SimpleLoggerMock_DoingNothing(),
        new Map([[ OrgCheckGlobalParameter.OBJECTS_MODE, OrgCheckGlobalParameter.OBJECTS_MODE_FULL]])
      );
      expect(results.size).toBe(2);
      const account = results.get('Account');
      expect(account).toBeDefined();
      expect(account?.nbValidationRules).toBe(3);
      expect(account?.nbActiveValidationRules).toBe(2);
      expect(account?.nbInactiveValidationRules).toBe(1);
      const contact = results.get('Contact');
      expect(contact).toBeDefined();
      expect(contact?.nbValidationRules).toBe(3);
      expect(contact?.nbActiveValidationRules).toBe(3);
      expect(contact?.nbInactiveValidationRules).toBe(0);
    });
  });

  describe('Specific test for DatasetOrganization', () => {
    const dataset = new DatasetOrganization();
    it('checks if this dataset class runs correctly', async () => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      sfdcManager.addSoqlQueryResponse('FROM Organization', [
        { Id: '00Dxxxx', Name: 'name', IsSandbox: 'false', OrganizationType: 'Production', TrialExpirationDate: null, NamespacePrefix: '' }
      ]);
      const result = await dataset.run(sfdcManager, new DataFactoryMock_AllIsOK(), new SimpleLoggerMock_DoingNothing());
      expect(result).toBeDefined();
      expect(result instanceof Map).toBeFalsy();
      expect(result instanceof Object).toBeTruthy();
      expect(result).toHaveProperty('id');
      expect(result.id).toBe('00Dxxxx');
    });
  });

  describe('Specific test for DatasetPackages', () => {
    const dataset = new DatasetPackages();      
    it('checks if this dataset class runs correctly', async () => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      sfdcManager.addSoqlQueryResponse('FROM Organization', [
        { Id: '00Dxxxx', Name: 'name', IsSandbox: 'false', OrganizationType: 'Production', TrialExpirationDate: null, NamespacePrefix: 'me' }
      ]);
      sfdcManager.addSoqlQueryResponse('FROM InstalledSubscriberPackage', [
        { Id: '0000000', SubscriberPackage: { NamespacePrefix: 'test', Name: 'Testing Package' }},
        { Id: '0000001', SubscriberPackage: { NamespacePrefix: 'starwars', Name: 'Padawan Package' }}
      ]);
      const results = await dataset.run(sfdcManager, new DataFactoryMock_AllIsOK(), new SimpleLoggerMock_DoingNothing());
      expect(results).toBeDefined();
      expect(results instanceof Map).toBeTruthy();
      expect(results.size).toBe(3);
    });
  });

  describe('Specific test for DatasetUserRoles', () => {  
    const dataset = new DatasetUserRoles();
    it('checks if this dataset class runs correctly', async () => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      sfdcManager.addSoqlQueryResponse('FROM UserRole', [
        { Id: '001', DeveloperName: '001', Name: '001', ParentRoleId: undefined, PortalType: 'None' }, // LEVEL 1
        { Id: '002', DeveloperName: '002', Name: '002', ParentRoleId: '001', PortalType: 'None' }, // LEVEL 2
        { Id: '003', DeveloperName: '003', Name: '003', ParentRoleId: '001', PortalType: 'None' }, // LEVEL 2
        { Id: '004', DeveloperName: '004', Name: '004', ParentRoleId: '002', PortalType: 'None' }, // LEVEL 3
        { Id: '005', DeveloperName: '005', Name: '005', ParentRoleId: '002', PortalType: 'None' }, // LEVEL 3
        { Id: '006', DeveloperName: '006', Name: '006', ParentRoleId: '004', PortalType: 'None' }, // LEVEL 4
        { Id: '007', DeveloperName: '007', Name: '007', ParentRoleId: '004', PortalType: 'None' }, // LEVEL 4
        { Id: '008', DeveloperName: '008', Name: '008', ParentRoleId: '007', PortalType: 'None' }, // LEVEL 5
        { Id: '009', DeveloperName: '009', Name: '009', ParentRoleId: '006', PortalType: 'None' }, // LEVEL 5
        { Id: '010', DeveloperName: '010', Name: '010', ParentRoleId: '001', PortalType: 'None' }  // LEVEL 2
      ]);
      const results: Map<string, any> = await dataset.run(sfdcManager, new DataFactoryMock_AllIsOK(), new SimpleLoggerMock_DoingNothing());
      expect(results).toBeDefined();
      expect(results instanceof Map).toBeTruthy();
      expect(results.size).toBe(10);
      expect(results.get('001')).toBeDefined();
      expect(results.get('001').level).toBe(1);
      expect(results.get('002')).toBeDefined();
      expect(results.get('002').level).toBe(2);
      expect(results.get('003')).toBeDefined();
      expect(results.get('003').level).toBe(2);
      expect(results.get('004')).toBeDefined();
      expect(results.get('004').level).toBe(3);
      expect(results.get('005')).toBeDefined();
      expect(results.get('005').level).toBe(3);
      expect(results.get('006')).toBeDefined();
      expect(results.get('006').level).toBe(4);
      expect(results.get('007')).toBeDefined();
      expect(results.get('007').level).toBe(4);
      expect(results.get('008')).toBeDefined();
      expect(results.get('008').level).toBe(5);
      expect(results.get('009')).toBeDefined();
      expect(results.get('009').level).toBe(5);
      expect(results.get('010')).toBeDefined();
      expect(results.get('010').level).toBe(2);
    });
  });

  describe('Specific test for DatasetInternalActiveUsers', () => {  
    const dataset = new DatasetInternalActiveUsers();
    it('checks if this dataset class runs correctly', async () => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      sfdcManager.addSoqlQueryResponse('FROM User ', [
        { Id: '001', Name: 'User is OK', ProfileId: '001', LastLoginDate: new Date(), LastPasswordChangeDate: new Date(), NumberOfFailedLogins: 0, UserPreferencesLightningExperiencePreferred: true, UserPreferencesUserDebugModePref: false },
        { Id: '002', Name: 'User never logged', ProfileId: '001', LastLoginDate: null, LastPasswordChangeDate: new Date(), NumberOfFailedLogins: 0, UserPreferencesLightningExperiencePreferred: true, UserPreferencesUserDebugModePref: false },
        { Id: '003', Name: 'User never changed pwd', ProfileId: '001', LastLoginDate: new Date(), LastPasswordChangeDate: null, NumberOfFailedLogins: 0, UserPreferencesLightningExperiencePreferred: true, UserPreferencesUserDebugModePref: false },
        { Id: '004', Name: 'User has failed logins', ProfileId: '001', LastLoginDate: new Date(), LastPasswordChangeDate: new Date(), NumberOfFailedLogins: 5, UserPreferencesLightningExperiencePreferred: true, UserPreferencesUserDebugModePref: false },
        { Id: '005', Name: 'User is still under classic', ProfileId: '001', LastLoginDate: new Date(), LastPasswordChangeDate: new Date(), NumberOfFailedLogins: 0, UserPreferencesLightningExperiencePreferred: false, UserPreferencesUserDebugModePref: false },
        { Id: '006', Name: 'User has debug mode on', ProfileId: '001', LastLoginDate: new Date(), LastPasswordChangeDate: new Date(), NumberOfFailedLogins: 0, UserPreferencesLightningExperiencePreferred: true, UserPreferencesUserDebugModePref: true },
      ]);
      sfdcManager.addSoqlQueryResponse('FROM LoginHistory ', [
        { UserId: '001', LoginType: 'Application', Status: 'Success', CntLogins: 92 }, // nbDirectLoginWithoutMFA += 92 for user 001
        { UserId: '001', LoginType: 'Application', Status: 'Failure', CntLogins: 12 },
        { UserId: '001', LoginType: 'zz SSO 1', Status: 'Success', CntLogins: 4 }, // nbSSOLogins += 4 for user 001
        { UserId: '001', LoginType: 'zz SSO 2', Status: 'Success', CntLogins: 9 }, // nbSSOLogins += 9 for user 001
        { UserId: '001', LoginType: 'zz SSO 2', Status: 'Failure', CntLogins: 1 },
        { UserId: '002', LoginType: 'Application', Status: 'Success', CntLogins: 1 }, // nbDirectLoginsWithoutMFA += 1 for user 002
        { UserId: '002', LoginType: 'zz SSO 1', Status: 'Failure', CntLogins: 1 }, 
        { UserId: '002', LoginType: 'zz SSO 2', Status: 'Success', CntLogins: 2 } // nbSSOLogins += 2 for user 002
      ]);
      sfdcManager.addSoqlQueryResponse('FROM VerificationHistory ', [ 
        { UserId: '001', Policy: 'TwoFactorAuthentication', CntVerifications: 91 }, // nbDirectLoginsWithMFA += 91 for user 001
        { UserId: '001', Policy: 'other', CntVerifications: 21 },
        { UserId: '002', Policy: 'TwoFactorAuthentication', CntVerifications: 0 }, // nbDirectLoginsWithMFA += 0 for user 002
        { UserId: '002', Policy: 'other', CntVerifications: 0 },
      ]);
      const results: Map<string, any> = await dataset.run(sfdcManager, new DataFactoryMock_AllIsOK(), new SimpleLoggerMock_DoingNothing());
      expect(results).toBeDefined();
      expect(results instanceof Map).toBeTruthy();
      expect(results.size).toBe(6);
      expect(results.get('002').lastLogin).toBe(null);
      expect(results.get('005').onLightningExperience).toBe(false);
      expect(results.get('006').hasDebugMode).toBe(true);
      expect(results.get('001').nbDirectLogins).toBe(92);
      expect(results.get('001').nbDirectLoginsWithMFA).toBe(91);
      expect(results.get('001').nbDirectLoginsWithoutMFA).toBe(21);
      expect(results.get('001').nbSSOLogins).toBe(13);
      expect(results.get('002').nbDirectLogins).toBe(1);
      expect(results.get('002').nbDirectLoginsWithMFA).toBe(0);
      expect(results.get('002').nbDirectLoginsWithoutMFA).toBe(0);
      expect(results.get('002').nbSSOLogins).toBe(2);
    });
  });

  describe('Specific test for DatasetExternalActiveRiskyUsers', () => {
    const dataset = new DatasetExternalActiveRiskyUsers();
    it('merges the counts of risky permission sets and risky object permission sets per user', async () => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      // Users having profile/permission sets with risky system permissions (Modify All Data, etc.)
      sfdcManager.addSoqlQueryResponse('CntRiskyPermissionSets ', [
        { AssigneeId: '001', CntRiskyPermissionSets: 2 },
        { AssigneeId: '002', CntRiskyPermissionSets: 1 }
      ]);
      // Permission sets / profiles with View All or Modify All on at least one object
      sfdcManager.addSoqlQueryResponse('SELECT ParentId', [
        { ParentId: 'PS_A', CntRiskyObjectPermissions: 2 },
        { ParentId: 'PS_B', CntRiskyObjectPermissions: 1 }
      ]);
      // Users assigned to at least one of these permission sets / profiles
      sfdcManager.addSoqlQueryResponse('CntRiskyObjectPermissionSets ', [
        { AssigneeId: '002', CntRiskyObjectPermissionSets: 1 },
        { AssigneeId: '003', CntRiskyObjectPermissionSets: 2 }
      ]);
      // Information about these users
      sfdcManager.addSoqlQueryResponse('FROM User ', [
        { Id: '001', Name: 'Ext with risky permsets only', ProfileId: 'P1' },
        { Id: '002', Name: 'Ext with both', ProfileId: 'P2' },
        { Id: '003', Name: 'Ext with risky object permsets only', ProfileId: 'P2' }
      ]);
      const results: Map<string, any> = await dataset.run(sfdcManager, new DataFactoryMock_AllIsOK(), new SimpleLoggerMock_DoingNothing());
      expect(results).toBeDefined();
      expect(results instanceof Map).toBeTruthy();
      expect(results.size).toBe(3);
      expect(results.get('001').name).toBe('Ext with risky permsets only');
      expect(results.get('001').profileId).toBe('P1');
      expect(results.get('001').nbRiskyPermissionSets).toBe(2);
      expect(results.get('001').nbRiskyObjectPermissionSets).toBe(0);
      expect(results.get('002').profileId).toBe('P2');
      expect(results.get('002').nbRiskyPermissionSets).toBe(1);
      expect(results.get('002').nbRiskyObjectPermissionSets).toBe(1);
      expect(results.get('003').nbRiskyPermissionSets).toBe(0);
      expect(results.get('003').nbRiskyObjectPermissionSets).toBe(2);
    });
    it('quotes the ids used in the IN clauses of the follow-up queries', async () => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      sfdcManager.addSoqlQueryResponse('CntRiskyPermissionSets ', [ { AssigneeId: '001', CntRiskyPermissionSets: 1 } ]);
      sfdcManager.addSoqlQueryResponse('SELECT ParentId', [
        { ParentId: 'PS_A', CntRiskyObjectPermissions: 2 },
        { ParentId: 'PS_B', CntRiskyObjectPermissions: 1 }
      ]);
      sfdcManager.addSoqlQueryResponse('CntRiskyObjectPermissionSets ', [ { AssigneeId: '002', CntRiskyObjectPermissionSets: 1 } ]);
      sfdcManager.addSoqlQueryResponse('FROM User ', []);
      await dataset.run(sfdcManager, new DataFactoryMock_AllIsOK(), new SimpleLoggerMock_DoingNothing());
      expect(sfdcManager.soqlQueriesRan.some((q) => q.includes(`PermissionSetId IN ('PS_A','PS_B')`))).toBeTruthy();
      expect(sfdcManager.soqlQueriesRan.some((q) => q.includes('FROM User ') && q.includes(`Id IN ('001','002')`))).toBeTruthy();
    });
    it('splits a large list of permission set ids in several queries', async () => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      const bigList = Array.from({ length: 1000 }, (_, i) => `PS${String(i).padStart(13, '0')}`);
      sfdcManager.addSoqlQueryResponse('SELECT ParentId', bigList.map((id) => ({ ParentId: id, CntRiskyObjectPermissions: 1 })));
      await dataset.run(sfdcManager, new DataFactoryMock_AllIsOK(), new SimpleLoggerMock_DoingNothing());
      const psQueries = sfdcManager.soqlQueriesRan.filter((q) => q.includes('PermissionSetId IN ('));
      expect(psQueries.length).toBeGreaterThan(1);
      // every id is sent exactly once
      const sentIds = psQueries.flatMap((q) => Array.from(q.matchAll(/'(PS\d{13})'/g), (m) => m[1]));
      expect(sentIds.sort()).toEqual([...bigList].sort());
    });

    it('returns no user and does not query the users when nobody is risky', async () => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      const results: Map<string, any> = await dataset.run(sfdcManager, new DataFactoryMock_AllIsOK(), new SimpleLoggerMock_DoingNothing());
      expect(results instanceof Map).toBeTruthy();
      expect(results.size).toBe(0);
      expect(sfdcManager.soqlQueriesRan.some((q) => q.includes('FROM User '))).toBeFalsy();
      expect(sfdcManager.soqlQueriesRan.some((q) => q.includes('IN ()'))).toBeFalsy();
    });
  });

  describe('Specific test for DatasetObject', () => {
    const dataset = new DatasetObject();
    it('creates fields, layouts and web links with (empty) dependencies using the real data factory', async () => {
      // Regression test: the dependencies given to the data factory must have items, relationships and errors,
      // otherwise the object documentation fails with "Cannot read properties of undefined (reading 'filter')".
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      sfdcManager.setDescribe({
        name: 'Account',
        label: 'Account',
        labelPlural: 'Accounts',
        custom: false,
        customSetting: false,
        keyPrefix: '001',
        fields: [ { name: 'Id', label: 'Account ID', type: 'id', nillable: false, unique: false } ],
        recordTypeInfos: [],
        childRelationships: []
      });
      sfdcManager.addSoqlQueryResponse('FROM EntityDefinition ', [{
        Id: '01', DurableId: 'Account', DeveloperName: 'Account', NamespacePrefix: null, ExternalSharingModel: 'Private', InternalSharingModel: 'Read', LastModifiedDate: 1,
        ApexTriggers: { records: [] }, FieldSets: { records: [] }, Limits: { records: [] }, ValidationRules: { records: [] },
        Layouts: { records: [ { Id: '00h000000000001', Name: 'Account Layout', LayoutType: 'Standard' } ] },
        WebLinks: { records: [ { Id: '00b000000000001', Name: 'My link', Url: 'https://example.com', LinkType: 'url', OpenType: 'newWindow', NamespacePrefix: null } ] }
      }]);
      sfdcManager.addSoqlQueryResponse('FROM FieldDefinition ', [ { DurableId: 'Account.Id', QualifiedApiName: 'Id', Description: 'The id', IsIndexed: true } ]);
      const parameters = new Map<string, unknown>([ [ 'sobject', 'Account' ] ]);
      const result: any = await dataset.run(sfdcManager, new DataFactory(), new SimpleLoggerMock_DoingNothing(), parameters);
      expect(result).toBeDefined();
      expect(result.apiname).toBe('Account');
      expect(result.standardFields.length).toBe(1);
      expect(result.standardFields[0].dependencies.hadError).toBe(false);
      expect(result.standardFields[0].dependencies.using).toEqual([]);
      expect(result.layouts.length).toBe(1);
      expect(result.layouts[0].dependencies.hadError).toBe(false);
      expect(result.webLinks.length).toBe(1);
      expect(result.webLinks[0].dependencies.hadError).toBe(false);
    });

    it('computes standard field dependencies from Page Layouts, FlexiPages, and Custom Formula Fields', async () => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      sfdcManager.setDescribe({
        name: 'Account',
        label: 'Account',
        labelPlural: 'Accounts',
        custom: false,
        customSetting: false,
        keyPrefix: '001',
        fields: [
          { name: 'Name', label: 'Account Name', type: 'string', nillable: false, unique: false },
          { name: 'Industry', label: 'Industry', type: 'picklist', nillable: true, unique: false },
          { name: 'Description', label: 'Description', type: 'textarea', nillable: true, unique: false },
          { name: 'UnusedField', label: 'Unused Field', type: 'string', nillable: true, unique: false }
        ],
        recordTypeInfos: [],
        childRelationships: []
      });
      sfdcManager.addSoqlQueryResponse('FROM EntityDefinition ', [{
        Id: '01', DurableId: 'Account', DeveloperName: 'Account', NamespacePrefix: null, ExternalSharingModel: 'Private', InternalSharingModel: 'Read', LastModifiedDate: 1,
        ApexTriggers: { records: [] }, FieldSets: { records: [] }, Limits: { records: [] }, ValidationRules: { records: [] }, WebLinks: { records: [] },
        Layouts: { records: [ { Id: '00h000000000001', Name: 'Account Layout', LayoutType: 'Standard' } ] }
      }]);
      sfdcManager.addSoqlQueryResponse('FROM FieldDefinition ', [
        { DurableId: 'Account.Name', QualifiedApiName: 'Name', Description: 'Account Name', IsIndexed: true },
        { DurableId: 'Account.Industry', QualifiedApiName: 'Industry', Description: 'Industry', IsIndexed: false },
        { DurableId: 'Account.Description', QualifiedApiName: 'Description', Description: 'Description', IsIndexed: false },
        { DurableId: 'Account.UnusedField', QualifiedApiName: 'UnusedField', Description: 'Unused', IsIndexed: false },
        { DurableId: 'Account.00N000000000001', QualifiedApiName: 'Summary__c', Description: 'Formula field', IsIndexed: false }
      ]);
      sfdcManager.addSoqlQueryResponse('FROM FlexiPage ', [
        { Id: '0M0000000000001', MasterLabel: 'Account Record Page' }
      ]);
      sfdcManager.readMetadataAtScale = async (type: string) => {
        if (type === 'Layout') {
          return [{
            Id: '00h000000000001',
            Name: 'Account Layout',
            Metadata: {
              layoutSections: [{
                layoutColumns: [{
                  layoutItems: [
                    { field: 'Name' },
                    { field: 'Name' } // duplicate in layout sections should be deduplicated
                  ]
                }]
              }],
              miniLayout: {
                fields: ['Name', 'Industry']
              }
            }
          }];
        }
        if (type === 'FlexiPage') {
          return [{
            Id: '0M0000000000001',
            MasterLabel: 'Account Record Page',
            Metadata: {
              flexiPageRegions: [{
                itemInstances: [
                  {
                    fieldInstance: {
                      fieldItem: 'Record.Name',
                      visibilityRule: {
                        criteria: [{ leftValue: '{!$Record.Industry}' }]
                      }
                    }
                  },
                  {
                    componentInstance: {
                      visibilityRule: {
                        criteria: [{ leftValue: 'Record.Description' }]
                      }
                    }
                  }
                ]
              }]
            }
          }];
        }
        if (type === 'CustomField') {
          return [{
            Id: '00N000000000001',
            DeveloperName: 'Summary',
            Metadata: {
              // Matches Name and industry (case-insensitive); ignores UnusedField in comment/string, $User.Description, Owner.Description, and TEXT()
              formula: "/* UnusedField */ 'UnusedField' & Name & TEXT(industry) & $User.Description & Owner.Description"
            }
          }];
        }
        return [];
      };

      const parameters = new Map<string, unknown>([ [ 'sobject', 'Account' ] ]);
      const result: any = await dataset.run(sfdcManager, new DataFactory(), new SimpleLoggerMock_DoingNothing(), parameters);

      const byName = new Map<string, any>(result.standardFields.map((f: any) => [f.name, f]));

      // Name: referenced by Layout (deduplicated), FlexiPage, and CustomField
      const nameField = byName.get('Name');
      expect(nameField.score).toBe(0);
      expect(nameField.dependencies.hadError).toBe(false);
      expect(nameField.dependencies.referenced).toHaveLength(3);
      expect(nameField.dependencies.referencedByTypes.Layout).toBe(1);
      expect(nameField.dependencies.referencedByTypes.FlexiPage).toBe(1);
      expect(nameField.dependencies.referencedByTypes.CustomField).toBe(1);

      // Industry: referenced by Layout (miniLayout), FlexiPage (visibilityRule), and CustomField (case-insensitive)
      const industryField = byName.get('Industry');
      expect(industryField.dependencies.referenced).toHaveLength(3);
      expect(industryField.dependencies.referencedByTypes.Layout).toBe(1);
      expect(industryField.dependencies.referencedByTypes.FlexiPage).toBe(1);
      expect(industryField.dependencies.referencedByTypes.CustomField).toBe(1);

      // Description: referenced only by FlexiPage componentInstance visibilityRule (NOT by $User.Description or Owner.Description)
      const descField = byName.get('Description');
      expect(descField.dependencies.referenced).toHaveLength(1);
      expect(descField.dependencies.referencedByTypes.FlexiPage).toBe(1);
      expect(descField.dependencies.referencedByTypes.CustomField).toBeUndefined();

      // UnusedField: not referenced anywhere (comment & string literal ignored)
      const unusedField = byName.get('UnusedField');
      expect(unusedField.dependencies.referenced).toHaveLength(0);
    });
  });

  describe('Specific test for DatasetReports', () => {
    const dataset = new DatasetReports();
    it('stores CreatedById as a case-safe id', async () => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      sfdcManager.caseSafeId = (id: string) => id?.length === 18 ? id.substring(0, 15) : id;
      sfdcManager.addSoqlQueryResponse('FROM Report ', [{
        Id: '00O000000000001AAA',
        Name: 'My Report',
        DeveloperName: 'My_Report',
        Description: 'desc',
        Format: 'Tabular',
        FolderName: 'Public',
        NamespacePrefix: '',
        CreatedById: '005000000000001AAA',
        CreatedDate: 1,
        LastModifiedDate: 2,
        LastRunDate: 3,
        LastViewedDate: 4,
        LastReferencedDate: 5
      }]);
      const results: Map<string, any> = await dataset.run(sfdcManager, new DataFactoryMock_AllIsOK(), new SimpleLoggerMock_DoingNothing());
      expect(results.size).toBe(1);
      expect(results.get('00O000000000001').createdById).toBe('005000000000001');
      expect(results.get('00O000000000001').createdByRef).toBeUndefined();
    });
  });

  describe('Specific test for DatasetDashboards', () => {
    const dataset = new DatasetDashboards();
    it('stores CreatedById as a case-safe id', async () => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      sfdcManager.caseSafeId = (id: string) => id?.length === 18 ? id.substring(0, 15) : id;
      sfdcManager.addSoqlQueryResponse('FROM Dashboard ', [{
        Id: '01Z000000000001AAA',
        Title: 'My Dashboard',
        DeveloperName: 'My_Dashboard',
        Description: 'desc',
        FolderName: 'Public',
        FolderId: '00l000000000001',
        NamespacePrefix: '',
        Type: 'SpecifiedUser',
        CreatedById: '005000000000001AAA',
        CreatedDate: 1,
        LastModifiedDate: 2,
        LastViewedDate: 3,
        LastReferencedDate: 4,
        DashboardResultRefreshedDate: 5
      }]);
      const results: Map<string, any> = await dataset.run(sfdcManager, new DataFactoryMock_AllIsOK(), new SimpleLoggerMock_DoingNothing());
      expect(results.size).toBe(1);
      expect(results.get('01Z000000000001').createdById).toBe('005000000000001');
      expect(results.get('01Z000000000001').createdByRef).toBeUndefined();
    });
  });

  describe('Specific test for DatasetCustomTabs about items from a package', () => {
    const dataset = new DatasetCustomTabs();
    it('returns the packaged items but does not flag them', async () => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      // None of these tabs have a description nor any dependency, so the editable ones are 
      // expected to be flagged, whereas the one from a locked installed package is not.
      sfdcManager.addSoqlQueryResponse('FROM CustomTab ', [
        { Id: '001', DeveloperName: 'Unmanaged', ManageableState: 'unmanaged' },
        { Id: '002', DeveloperName: 'Editable', ManageableState: 'installedEditable', NamespacePrefix: 'pkg' },
        { Id: '003', DeveloperName: 'Locked', ManageableState: 'installed', NamespacePrefix: 'pkg' }
      ]);
      const results: Map<string, any> = await dataset.run(sfdcManager, new DataFactory(), new SimpleLoggerMock_DoingNothing());
      expect(results.size).toBe(3);
      expect(results.get('001').isEditable).toBeTruthy();
      expect(results.get('001').score).toBeGreaterThan(0);
      expect(results.get('002').isEditable).toBeTruthy();
      expect(results.get('002').score).toBeGreaterThan(0);
      expect(results.get('003').isEditable).toBeFalsy();
      expect(results.get('003').score).toBe(0);
      expect(results.get('003').badFields.length).toBe(0);
    });
  });

  describe('Specific test for DatasetCustomFields about items from a package', () => {
    const dataset = new DatasetCustomFields();
    it('returns the packaged items but does not flag them', async () => {
      const sfdcManager = new SalesforceManagerMock_SoqlQuery();
      sfdcManager.addSoqlQueryResponse('FROM CustomField ', [
        { Id: '001', ManageableState: 'unmanaged', EntityDefinition: { QualifiedApiName: 'Account', IsCustomSetting: false, KeyPrefix: '001' }},
        { Id: '002', ManageableState: 'installed', EntityDefinition: { QualifiedApiName: 'Account', IsCustomSetting: false, KeyPrefix: '001' }}
      ]);
      // The instances are built from the metadata records, not from the SOQL records
      sfdcManager.readMetadataAtScale = async () => [
        { Id: '001', DeveloperName: 'Unmanaged__c', Metadata: { label: 'Unmanaged', type: 'Text' }},
        { Id: '002', DeveloperName: 'Locked__c', NamespacePrefix: 'pkg', Metadata: { label: 'Locked', type: 'Text' }}
      ];
      const results: Map<string, any> = await dataset.run(sfdcManager, new DataFactory(), new SimpleLoggerMock_DoingNothing(), new Map());
      expect(results.size).toBe(2);
      expect(results.get('001').isEditable).toBeTruthy();
      expect(results.get('001').score).toBeGreaterThan(0);
      expect(results.get('002').isEditable).toBeFalsy();
      expect(results.get('002').score).toBe(0);
      expect(results.get('002').badFields.length).toBe(0);
    });
  });

});