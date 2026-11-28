import { DataAliases } from 'src/api/core/data/orgcheck-api-data-aliases';
import { DataFactoryIntf } from 'src/api/core/data/orgcheck-api-datafactory';
import { Dataset } from 'src/api/core/dataset/orgcheck-api-dataset';
import { SimpleLoggerIntf } from 'src/api/core/logger/orgcheck-api-logger';
import { MediumProcessor } from 'src/api/core/orgcheck-api-processor';
import { SalesforceMetadataTypes } from 'src/api/core/salesforce/orgcheck-api-salesforce-metadatatypes';
import { SalesforceManagerIntf } from 'src/api/core/salesforce/orgcheck-api-salesforcemanager';
import { SfdcUser } from 'src/api/data/orgcheck-api-data-user';

// Maximum number of ids sent in one IN clause of a SOQL query
const BATCH_SIZE = 500;

export class DatasetInternalActiveUsers implements Dataset {

    /**
     * @description Run the dataset and return the result
     * @param {SalesforceManagerIntf} sfdcManager - The salesforce manager to use
     * @param {DataFactoryIntf} dataFactory - The data factory to use
     * @param {SimpleLoggerIntf} logger - Logger
     * @returns {Promise<Map<string, SfdcUser>>} The result of the dataset
     */
    async run(sfdcManager: SalesforceManagerIntf, dataFactory: DataFactoryIntf, logger: SimpleLoggerIntf): Promise<Map<string, SfdcUser>> {

        // First SOQL queries
        logger?.log(`Querying REST API about internal active users in the org...`);            
        const results = await sfdcManager.soqlQuery([{
            // List all internal active users
            string: 'SELECT Id, Name, ProfileId, LastLoginDate, LastPasswordChangeDate, NumberOfFailedLogins, ' +
                        'UserPreferencesLightningExperiencePreferred, UserPreferencesUserDebugModePref ' +
                    'FROM User ' +
                    'WHERE IsActive = true ' + // we only want active users
                    'AND ContactId = NULL ' + // only internal users
                    'AND Profile.Id != NULL ' + // we do not want the Automated Process users!
                    `AND Profile.UserLicense.LicenseDefinitionKey IN ('SFDC','AUL','AUL1','AUL_LIGHT',` +
                        `'FDC_ONE','FDC_SUB','PID_FDC_FREE','PID_CHATTER','PID_CONTENT','PID_KNOWLEDGE',`+
                        `'PID_IDEAS','PID_Identity_User') `
                    // see https://developer.salesforce.com/docs/atlas.en-us.260.0.object_reference.meta/object_reference/sforce_api_objects_userlicense.htm
        }, {
            // List all permission set assignments to internal active users
            // This is to guess if users have at least one of the following permissions:
            // - Modify All Data
            // - View All Data
            // - Manage Users
            // - Customize Application
            string: 'SELECT Id, AssigneeId, PermissionSetId, PermissionSet.IsOwnedByProfile, ' +
                        'PermissionSet.PermissionsModifyAllData, ' +
                        'PermissionSet.PermissionsViewAllData, ' +
                        'PermissionSet.PermissionsManageUsers, ' +
                        'PermissionSet.PermissionsCustomizeApplication ' +
                    'FROM PermissionSetAssignment ' +
                    'WHERE Assignee.IsActive = true ' +
                    'AND Assignee.ContactId = NULL ' +
                    'AND Assignee.Profile.Id != NULL'
        }, {
            // List login history for the past 30 days
            string: 'SELECT UserId, Status, LoginType, COUNT(Id) CntLogins ' +
                    'FROM LoginHistory ' +
                    'WHERE LoginTime = LAST_N_DAYS:30 '+
                    `AND (LoginType = 'Application' OR LoginType LIKE '%SSO%') ` + 
                        // Note: the option 'queryMoreField' will add a final AND so that's 
                        //       why we have parenthesis here around the OR statement
                    'GROUP BY UserId, Status, LoginType ',
            queryMoreField: 'LoginTime' // aggregate does not support calling QueryMore, use the custom instead
        }, {
            // List verification history for the past 30 days
            string: 'SELECT UserId, Policy, COUNT(Id) CntVerifications ' +
                    'FROM VerificationHistory ' +
                    'WHERE VerificationTime = LAST_N_DAYS:30 '+
                    `AND Activity = 'Login' ` +
                    `AND Status IN ('AutomatedSuccess', 'Succeeded') ` +
                    `AND (LoginHistory.LoginType = 'Application') ` +
                    'GROUP BY UserId, Policy ',
            queryMoreField: 'VerificationTime' // aggregate does not support calling QueryMore, use the custom instead
        }], logger);

        // Init the factory and records
        const userDataFactory = dataFactory.getInstance(DataAliases.SfdcUser);

        // Create the map
        const userRecords = results[0];
        const assignmentRecords = results[1];
        const loginRecords = results[2];
        const verifRecords = results[3];
        logger?.log(`Parsing ${userRecords?.length} users...`);
        const users: Map<string, SfdcUser> = new Map(await MediumProcessor.map(userRecords, async (record: Record<string, unknown>) => {
        
            // Get the ID15 of this user
            const id = sfdcManager.caseSafeId(record.Id as string);

            // Create the instance
            const user: SfdcUser = userDataFactory.create({
                properties: {
                    id: id,
                    name: record.Name,
                    lastLogin: record.LastLoginDate,
                    numberFailedLogins: record.NumberOfFailedLogins,
                    onLightningExperience: record.UserPreferencesLightningExperiencePreferred === true,
                    lastPasswordChange: record.LastPasswordChangeDate,
                    profileId: sfdcManager.caseSafeId(record.ProfileId as string),
                    permissionSetIds: [],
                    isAdminLike: false,
                    hasDebugMode: record.UserPreferencesUserDebugModePref === true,
                    nbDirectLogins: 0,
                    nbDirectLoginsWithMFA: 0,
                    nbDirectLoginsWithoutMFA: 0,
                    nbSSOLogins: 0,
                    url: sfdcManager.setupUrl(id, SalesforceMetadataTypes.USER)
                }
            });

            // Add it to the map  
            return [ user.id, user ];
        }));

        // Now process the permission set assignments
        logger?.log(`Parsing ${assignmentRecords?.length} permission set assignments...`);
        assignmentRecords.forEach((record: Record<string, unknown>) => {
            const assigneeId = sfdcManager.caseSafeId(record.AssigneeId as string);
            const permissionSetId = sfdcManager.caseSafeId(record.PermissionSetId as string);
            const user = users.get(assigneeId);
            if (user) {
                const permissionSet = record.PermissionSet as Record<string, unknown> | undefined;
                // Add permission set id to the user (only persets or PSGs)
                if (permissionSet?.IsOwnedByProfile === false) {
                    // IsOwnedByProfile === false means it's a PermSet or PSG (not a Profile)
                    user.permissionSetIds.push(permissionSetId);
                }
                // Check for admin-like permissions for this user via this Permission Set / PSG / Profile
                if (permissionSet?.PermissionsModifyAllData === true ||
                    permissionSet?.PermissionsViewAllData === true ||
                    permissionSet?.PermissionsManageUsers === true ||
                    permissionSet?.PermissionsCustomizeApplication === true) {
                    user.isAdminLike = true;                    
                }
            }
        });

        // Now process the user logins aggregates
        logger?.log(`Parsing ${loginRecords?.length} user logins aggregates...`);
        await MediumProcessor.forEach(loginRecords, async (record: Record<string, unknown>) => {

            // Only successful logins are interesting
            if (record.Status === 'Success') { // filter not possible in SOQL!
                const userId = sfdcManager.caseSafeId(record.UserId as string);
                const user = users.get(userId);
                if (user) {
                    // depending on the login access (direct or sso)
                    if (record.LoginType === 'Application') {
                        // Direct login access via browser
                        user.nbDirectLogins += record.CntLogins as number;
                    } else {
                        // SSO login access via IDP
                        user.nbSSOLogins += record.CntLogins as number;
                    }
                }
            }
        });

        // Now process the user verifications aggregates
        logger?.log(`Parsing ${verifRecords?.length} user verifications aggregates...`);
        await MediumProcessor.forEach(verifRecords, async (record: Record<string, unknown>) => {

            const userId = sfdcManager.caseSafeId(record.UserId as string);
            const user = users.get(userId);
            if (user) {
                // If MFA is used for internal logins
                if (record.Policy === 'TwoFactorAuthentication') {
                    user.nbDirectLoginsWithMFA += record.CntVerifications as number;
                } else {
                    user.nbDirectLoginsWithoutMFA += record.CntVerifications as number;
                }
            }
        });

        // FINALLY!!!! Compute the score of all items
        logger?.log(`Computing scores for ${users.size} users...`);
        await MediumProcessor.forEach(users, async (user: SfdcUser) => {
            userDataFactory.computeScore(user);
        });

        // Return data as map
        logger?.log(`Done.`);
        return users;
    } 
}

export class DatasetExternalActiveRiskyUsers implements Dataset {

    /**
     * @description Run the dataset and return the result
     * @param {SalesforceManagerIntf} sfdcManager - The salesforce manager to use
     * @param {DataFactoryIntf} dataFactory - The data factory to use
     * @param {SimpleLoggerIntf} logger - Logger
     * @returns {Promise<Map<string, SfdcUser>>} The result of the dataset
     */
    async run(sfdcManager: SalesforceManagerIntf, dataFactory: DataFactoryIntf, logger: SimpleLoggerIntf): Promise<Map<string, SfdcUser>> {

        // First SOQL queries
        logger?.log(`Querying REST API about external active risky users in the org...`);
        const results = await sfdcManager.soqlQuery([{
            // List how many risky permission sets and profiles are assigned to external active users
            // "Risky" here means that the user has at least one of the following system-wide permissions set to true:
            // - Modify All Data
            // - View All Data
            // - Manage Users
            // - Customize Application
            string: 'SELECT AssigneeId, COUNT(Id) CntRiskyPermissionSets ' +
                    'FROM PermissionSetAssignment ' +
                    'WHERE Assignee.IsActive = true ' +
                    'AND Assignee.ContactId != NULL ' +
                    'AND Assignee.Profile.Id != NULL ' +
                    'AND (PermissionSet.PermissionsModifyAllData = true ' +
                    'OR PermissionSet.PermissionsViewAllData = true ' +
                    'OR PermissionSet.PermissionsManageUsers = true ' +
                    'OR PermissionSet.PermissionsCustomizeApplication = true) ' +
                    'GROUP BY AssigneeId'
        }, {
            // List the permission set and profile Ids that are assigned to external active users
            // and that have CRUD to see all records or modify all records to at least one object
            string: 'SELECT ParentId, COUNT(Id) CntRiskyObjectPermissions ' +
                    'FROM ObjectPermissions ' +
                    'WHERE (PermissionsViewAllRecords = true ' +
                    'OR PermissionsModifyAllRecords = true) ' +
                    'AND ParentId IN (' +
                        'SELECT PermissionSetId ' +
                        'FROM PermissionSetAssignment ' +
                        'WHERE Assignee.IsActive = true ' +
                        'AND Assignee.ContactId != NULL) ' +
                    'GROUP BY ParentId'
        }], logger);

        // Init the factory and records
        const userDataFactory = dataFactory.getInstance(DataAliases.SfdcUser);

        // Create the map
        const riskyUsersRecords = results[0];
        const riskyObjectPermSetsRecords = results[1];

        // Get the risky object permission set ids
        const riskyObjectPermSetIds: string[] = (riskyObjectPermSetsRecords ?? []).map((record: Record<string, unknown>) => {
            return sfdcManager.caseSafeId(record.ParentId as string);
        });

        // Get the external users that are assigned to at least one the risky object permission sets
        // (the ids are sent by batches, so the counts of a same user may need to be summed)
        const usersWithRiskyObjectPermissionSetsRecords: Record<string, unknown>[] = [];
        for (let i = 0; i < riskyObjectPermSetIds.length; i += BATCH_SIZE) {
            const subsetIds = `'${riskyObjectPermSetIds.slice(i, i + BATCH_SIZE).join("','")}'`;
            const batchResults = await sfdcManager.soqlQuery([{
                string: 'SELECT AssigneeId, COUNT(Id) CntRiskyObjectPermissionSets ' +
                        'FROM PermissionSetAssignment ' +
                        `WHERE PermissionSetId IN (${subsetIds}) ` +
                        'AND Assignee.IsActive = true ' +
                        'AND Assignee.ContactId != NULL ' +
                        'GROUP BY AssigneeId'
            }], logger);
            usersWithRiskyObjectPermissionSetsRecords.push(...(batchResults[0] ?? []));
        }

        const usersMap: Map<string, { nbRiskyPermissionSets: number, nbRiskyObjectPermissionSets: number }> = new Map();

        // Start creating the map with users and their risky permission sets count
        logger?.log(`Parsing ${riskyUsersRecords?.length} users with risky permission sets...`);
        (riskyUsersRecords ?? []).forEach((record: Record<string, unknown>) => {
            const id = sfdcManager.caseSafeId(record.AssigneeId as string);
            usersMap.set(id, { 
                nbRiskyPermissionSets: record.CntRiskyPermissionSets as number, 
                nbRiskyObjectPermissionSets: 0 
            });
        });

        // Continue appending the map with users and their risky object permission sets count
        logger?.log(`Parsing ${usersWithRiskyObjectPermissionSetsRecords.length} users with risky object permission sets...`);
        usersWithRiskyObjectPermissionSetsRecords.forEach((record: Record<string, unknown>) => {
            const id = sfdcManager.caseSafeId(record.AssigneeId as string);
            const user = usersMap.get(id);
            if (user) {
                user.nbRiskyObjectPermissionSets += record.CntRiskyObjectPermissionSets as number;
            } else {
                usersMap.set(id, { 
                    nbRiskyPermissionSets: 0, 
                    nbRiskyObjectPermissionSets: record.CntRiskyObjectPermissionSets as number 
                });
            }
        });

        // If there is no risky user, no need to go further
        if (usersMap.size === 0) {
            logger?.log(`No risky external user found. Done.`);
            return new Map();
        }

        // Get information of the risky users (by batches of ids)
        const riskyUserIds = Array.from(usersMap.keys());
        const riskyUsersDataRecords: Record<string, unknown>[] = [];
        for (let i = 0; i < riskyUserIds.length; i += BATCH_SIZE) {
            const subsetIds = `'${riskyUserIds.slice(i, i + BATCH_SIZE).join("','")}'`;
            const batchResults = await sfdcManager.soqlQuery([{
                string: 'SELECT Id, Name, ProfileId ' +
                        'FROM User ' +
                        `WHERE Id IN (${subsetIds})`
            }], logger);
            riskyUsersDataRecords.push(...(batchResults[0] ?? []));
        }

        // Finally create the risky external users
        logger?.log(`Parsing ${riskyUsersDataRecords.length} user information records...`);
        const users: Map<string, SfdcUser> = new Map(await MediumProcessor.map(riskyUsersDataRecords, async (record: Record<string, unknown>) => {

            // Get the ID15 of this user
            const id = sfdcManager.caseSafeId(record.Id as string);

            // Get the user information from the map
            const userInfo = usersMap.get(id);

            // Create the instance
            // Note: onLightningExperience is voluntarily not set (not relevant for external users)
            const user: SfdcUser = userDataFactory.create({
                properties: {
                    id: id,
                    name: record.Name,
                    profileId: sfdcManager.caseSafeId(record.ProfileId as string),
                    nbRiskyPermissionSets: userInfo?.nbRiskyPermissionSets as number,
                    nbRiskyObjectPermissionSets: userInfo?.nbRiskyObjectPermissionSets as number,
                    url: sfdcManager.setupUrl(id, SalesforceMetadataTypes.USER)
                }
            });

            // Add it to the map
            return [ user.id, user ];
        }));

        // Return data as map
        logger?.log(`Done.`);
        return users;
    }
}
