---
layout: default
title: 📝 Queries
permalink: /queries/
---

# Queries Per Dataset

This section provides a detailed breakdown of all queries performed by each dataset, 
including SOQL queries, Metadata API calls, Tooling API calls, SOSL queries, and other 
database access methods with their characteristics.

---


## Queries performed by the Apex Classes dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-apexclasses.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-apexclasses.ts)

### Tooling SOQL Queries

#### Query on ApexClass
```
SELECT Id, Name, ApiVersion, NamespacePrefix, Body, LengthWithoutComments, 
   SymbolTable, CreatedDate, LastModifiedDate
FROM ApexClass
WHERE ManageableState IN ('installedEditable', 'unmanaged') 
ORDER BY Id
```

#### Query on AsyncApexJob
```
SELECT ApexClassId
FROM AsyncApexJob
WHERE JobType = 'ScheduledApex'
AND ApexClass.ManageableState IN ('installedEditable', 'unmanaged')
```

#### Query on ApexTestResult
```
SELECT ApexClassId, MethodName, ApexTestRunResult.CreatedDate, RunTime, 
   Outcome, StackTrace, (SELECT Cpu, AsyncCalls, Sosl, Soql, QueryRows, 
   DmlRows, Dml FROM ApexTestResults LIMIT 1)
FROM ApexTestResult
WHERE (Outcome != 'Pass' OR RunTime > 20000)
AND ApexTestRunResult.Status = 'Completed'
AND ApexClass.ManageableState IN ('installedEditable', 'unmanaged')
ORDER BY ApexClassId, ApexTestRunResult.CreatedDate desc, MethodName
```

#### Query on ApexCodeCoverage
This query is run in batches with 500 apex class IDs max (see `subsetIds`).
```
SELECT ApexClassOrTriggerId, ApexTestClassId 
FROM ApexCodeCoverage 
WHERE ApexClassOrTriggerId IN (<subsetIds>)
AND ApexTestClass.ManageableState IN ('installedEditable', 'unmanaged')
GROUP BY ApexClassOrTriggerId, ApexTestClassId 
```

#### Query on ApexCodeCoverageAggregate
This query is run in batches with 500 apex class IDs max (see `subsetIds`).
```
SELECT ApexClassOrTriggerId, NumLinesCovered, NumLinesUncovered, Coverage
FROM ApexCodeCoverageAggregate 
WHERE ApexClassOrTriggerId IN (<subsetIds>)
```

### Tooling Composite + Tooling SOQL

#### Query on MetadataComponentDependency
This query is run with composite using batch size=500.
Each SOQL query can include a maximum of 100 IDs.
Below is an example of such a composite query (version and IDs in `url` will vary):
```
POST /tooling/composite
[ 
   { 
      method: 'GET', 
      url: '/services/data/v66.0/tooling/query?q=SELECT+MetadataComponentId,
            +MetadataComponentName,+MetadataComponentType,+RefMetadataComponentId,
            +RefMetadataComponentName,+RefMetadataComponentType+FROM
            +MetadataComponentDependency+WHERE+RefMetadataComponentId+IN
            +('xyz000000000001','xyz000000000002',...)+OR+MetadataComponentId+IN
            +('xyz000000000001','xyz000000000002',...)' 
   }, 
   { 
      method: 'GET', 
      url: '/services/data/v66.0/tooling/query?q=SELECT+MetadataComponentId,
            +MetadataComponentName,+MetadataComponentType,+RefMetadataComponentId,
            +RefMetadataComponentName,+RefMetadataComponentType+FROM
            +MetadataComponentDependency+WHERE+RefMetadataComponentId+IN
            +('xyz000000000101','xyz000000000102',...)+OR+MetadataComponentId+IN
            +('xyz000000000101','xyz000000000102',...)' 
   }, 
   ...
]
```

---


## Queries performed by the Apex Triggers dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-apextriggers.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-apextriggers.ts)

### Tooling SOQL Queries

#### Query on ApexTrigger
```
SELECT Id, Name, ApiVersion, Status, NamespacePrefix, Body, UsageBeforeInsert,
   UsageAfterInsert, UsageBeforeUpdate, UsageAfterUpdate, UsageBeforeDelete, 
   UsageAfterDelete, UsageAfterUndelete, UsageIsBulk, LengthWithoutComments, 
   EntityDefinition.QualifiedApiName, CreatedDate, LastModifiedDate 
FROM ApexTrigger 
WHERE ManageableState IN ('installedEditable', 'unmanaged')
```

### Tooling Composite + Tooling SOQL

#### Query on MetadataComponentDependency
This query is run with composite using batch size=500.
Each SOQL query can include a maximum of 100 IDs.
Below is an example of such a composite query (version and IDs in `url` will vary):
```
POST /tooling/composite
[ 
   { 
      method: 'GET', 
      url: '/services/data/v66.0/tooling/query?q=SELECT+MetadataComponentId,
            +MetadataComponentName,+MetadataComponentType,+RefMetadataComponentId,
            +RefMetadataComponentName,+RefMetadataComponentType+FROM
            +MetadataComponentDependency+WHERE+RefMetadataComponentId+IN
            +('xyz000000000001','xyz000000000002',...)+OR+MetadataComponentId+IN
            +('xyz000000000001','xyz000000000002',...)' 
   }, 
   { 
      method: 'GET', 
      url: '/services/data/v66.0/tooling/query?q=SELECT+MetadataComponentId,
            +MetadataComponentName,+MetadataComponentType,+RefMetadataComponentId,
            +RefMetadataComponentName,+RefMetadataComponentType+FROM
            +MetadataComponentDependency+WHERE+RefMetadataComponentId+IN
            +('xyz000000000101','xyz000000000102',...)+OR+MetadataComponentId+IN
            +('xyz000000000101','xyz000000000102',...)' 
   }, 
   ...
]
```
---


## Queries performed by the Applications dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-applications.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-applications.ts)

### SOQL Queries

#### Query on AppMenuItem
```
SELECT ApplicationId, Name, Label, NamespacePrefix
FROM AppMenuItem
WHERE Type = 'TabSet'
```

---


## Queries performed by the Application Permissions dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-apppermissions.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-apppermissions.ts)

### SOQL Queries

#### Query on AppMenuItem
```
SELECT ApplicationId, IsAccessible, IsVisible
FROM AppMenuItem
WHERE Type = 'TabSet'
```

#### Query on SetupEntityAccess
```
SELECT SetupEntityId, ParentId, Parent.IsOwnedByProfile, Parent.ProfileId
FROM SetupEntityAccess
WHERE SetupEntityType = 'TabSet'
```

---


## Queries performed by the Browsers dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-browsers.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-browsers.ts)

### SOQL Queries

#### Query on LoginHistory
```
SELECT Browser, COUNT(Id) CntBrowser
FROM LoginHistory
WHERE LoginType = 'Application'
GROUP BY Browser
```

---


## Queries performed by the Chatter Groups dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-collaborationgroups.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-collaborationgroups.ts)

### SOQL Queries

#### Query on CollaborationGroup
if Chatter is not enabled in the Org, you will get an `INVALID_TYPE` error (which is logical).
```
SELECT Id, InformationBody, Description, Name, CreatedDate, LastModifiedDate
FROM CollaborationGroup
```

---


## Queries performed by the Current User Permissions dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-currentuserpermissions.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-currentuserpermissions.ts)

### SOQL Queries

#### Query on UserPermissionAccess
We perform an SOQL by permission we are interested in (see `field`). In some case, if
 the permission is not available in the org, we assume `false` and it does not block 
 us from getting the other permissions.
```
SELECT Permissions<field> 
FROM UserPermissionAccess
```

---


## Queries performed by the Custom Fields dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-customfields.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-customfields.ts)

### Tooling SOQL Queries

#### Query on CustomField
```
SELECT Id, ManageableState, EntityDefinition.QualifiedApiName,
   EntityDefinition.IsCustomSetting, EntityDefinition.KeyPrefix 
FROM CustomField 
```
When a specific object is selected, the following clause is added:
```
WHERE EntityDefinition.QualifiedApiName = '<object_api_name>'
```

### Tooling Composite + Tooling SOQL

#### Query on MetadataComponentDependency
This query is run with composite using batch size=500.
Each SOQL query can include a maximum of 100 IDs.
Below is an example of such a composite query (version and IDs in `url` will vary):
```
POST /tooling/composite
[ 
   { 
      method: 'GET', 
      url: '/services/data/v66.0/tooling/query?q=SELECT+MetadataComponentId,
            +MetadataComponentName,+MetadataComponentType,+RefMetadataComponentId,
            +RefMetadataComponentName,+RefMetadataComponentType+FROM
            +MetadataComponentDependency+WHERE+RefMetadataComponentId+IN
            +('xyz000000000001','xyz000000000002',...)+OR+MetadataComponentId+IN
            +('xyz000000000001','xyz000000000002',...)' 
   }, 
   { 
      method: 'GET', 
      url: '/services/data/v66.0/tooling/query?q=SELECT+MetadataComponentId,
            +MetadataComponentName,+MetadataComponentType,+RefMetadataComponentId,
            +RefMetadataComponentName,+RefMetadataComponentType+FROM
            +MetadataComponentDependency+WHERE+RefMetadataComponentId+IN
            +('xyz000000000101','xyz000000000102',...)+OR+MetadataComponentId+IN
            +('xyz000000000101','xyz000000000102',...)' 
   }, 
   ...
]
```

### Tooling Composite + Tooling SObjects Record describe
Note: This type of access is performed by the method we call `readMetadataAtScale()`. 

#### Query on CustomField
This query is run with composite using batch size=1000.
Each Record describe is about a unique id (obviously).
Below is an example of such a composite query (version and id in `url` will vary):
```
POST /tooling/composite
[ 
    { method: 'GET', url: '/services/data/v66.0/tooling/sobjects/CustomField/xyz000000000001' }, 
    { method: 'GET', url: '/services/data/v66.0/tooling/sobjects/CustomField/xyz000000000002' }, 
    { method: 'GET', url: '/services/data/v66.0/tooling/sobjects/CustomField/xyz000000000003' }, 
    ...
]
```

---


## Queries performed by the Custom Labels dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-customlabels.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-customlabels.ts)

### Tooling SOQL Queries

#### Query on ExternalString
```
SELECT Id, Name, NamespacePrefix, Category, IsProtected, Language, MasterLabel, 
   Value, CreatedDate, LastModifiedDate, ManageableState
FROM ExternalString
```

### Tooling Composite + Tooling SOQL

#### Query on MetadataComponentDependency
This query is executed via the Tooling composite API to retrieve dependencies of 
all custom labels returned by the initial query. The composite batches IDs (up to 
500 per batch) and may split into multiple SOQL calls (up to 100 IDs per call).
Below is an example of such a composite query (version and IDs in `url` will vary):
```
POST /tooling/composite
[ 
   { 
      method: 'GET', 
      url: '/services/data/v66.0/tooling/query?q=SELECT+MetadataComponentId,
            +MetadataComponentName,+MetadataComponentType,+RefMetadataComponentId,
            +RefMetadataComponentName,+RefMetadataComponentType+FROM
            +MetadataComponentDependency+WHERE+RefMetadataComponentId+IN
            +('xyz000000000001','xyz000000000002',...)+OR+MetadataComponentId+IN
            +('xyz000000000001','xyz000000000002',...)' 
   }, 
   { 
      method: 'GET', 
      url: '/services/data/v66.0/tooling/query?q=SELECT+MetadataComponentId,
            +MetadataComponentName,+MetadataComponentType,+RefMetadataComponentId,
            +RefMetadataComponentName,+RefMetadataComponentType+FROM
            +MetadataComponentDependency+WHERE+RefMetadataComponentId+IN
            +('xyz000000000101','xyz000000000102',...)+OR+MetadataComponentId+IN
            +('xyz000000000101','xyz000000000102',...)' 
   }, 
   ...
]
```

---


## Queries performed by the Custom Tabs dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-customtabs.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-customtabs.ts)

### Tooling SOQL Queries

#### Query on CustomTab
```
SELECT Id, DeveloperName, Type, Url, CreatedDate, Description, 
       LastModifiedDate, NamespacePrefix, ManageableState
FROM CustomTab
```

### Tooling Composite + Tooling SOQL

#### Query on MetadataComponentDependency
Dependencies for custom tabs are retrieved via the Tooling composite API using the 
Ids from the CustomTab query. Batches up to 500 IDs, with up to 100 IDs per SOQL 
call in each composite request.
Below is an example of such a composite query (version and IDs in `url` will vary):
```
POST /tooling/composite
[ 
   { 
      method: 'GET', 
      url: '/services/data/v66.0/tooling/query?q=SELECT+MetadataComponentId,
            +MetadataComponentName,+MetadataComponentType,+RefMetadataComponentId,
            +RefMetadataComponentName,+RefMetadataComponentType+FROM
            +MetadataComponentDependency+WHERE+RefMetadataComponentId+IN
            +('xyz000000000001','xyz000000000002',...)+OR+MetadataComponentId+IN
            +('xyz000000000001','xyz000000000002',...)' 
   }, 
   { 
      method: 'GET', 
      url: '/services/data/v66.0/tooling/query?q=SELECT+MetadataComponentId,
            +MetadataComponentName,+MetadataComponentType,+RefMetadataComponentId,
            +RefMetadataComponentName,+RefMetadataComponentType+FROM
            +MetadataComponentDependency+WHERE+RefMetadataComponentId+IN
            +('xyz000000000101','xyz000000000102',...)+OR+MetadataComponentId+IN
            +('xyz000000000101','xyz000000000102',...)' 
   }, 
   ...
]
```

---


## Queries performed by the Dashboards dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-dashboards.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-dashboards.ts)

### SOQL Queries

#### Query on Dashboard
```
SELECT Id, FolderName, FolderId, Title, DeveloperName, NamespacePrefix, 
       Description, CreatedById, CreatedDate, LastModifiedDate, 
       Type, LastViewedDate, LastReferencedDate, 
       DashboardResultRefreshedDate
FROM Dashboard
```

---


## Queries performed by the Documents dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-documents.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-documents.ts)

### SOQL Queries

#### Query on Document
```
SELECT Id, Name, Url, BodyLength, ContentType, CreatedDate, Description,
   DeveloperName, Folder.Name, Folder.Id, LastModifiedDate, NamespacePrefix
FROM Document
```

---


## Queries performed by the Email Templates dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-emailtemplates.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-emailtemplates.ts)

### SOQL Queries

#### Query on EmailTemplate
```
SELECT Id, Name, ApiVersion, IsActive, HtmlValue, Body, Markup, CreatedDate, 
       LastModifiedDate, FolderId, FolderName, Description, LastUsedDate, 
       TimesUsed, UiType, TemplateType, NamespacePrefix
FROM EmailTemplate
```

---


## Queries performed by the Field Permissions dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-fieldpermissions.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-fieldpermissions.ts)

### Tooling SOQL Queries

#### Query on FieldPermissions
```
SELECT Id, ParentId, SobjectType, Field, PermissionsEdit, PermissionsRead, 
   CreatedDate, LastModifiedDate
FROM FieldPermissions
```

---


## Queries performed by the Flow and Process Builder dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-flows.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-flows.ts)

### Tooling SOQL Queries

#### Query on FlowDefinition
```
SELECT Id, DeveloperName, ApiVersion, Description, ActiveVersionId, 
   LatestVersionId, CreatedDate, LastModifiedDate 
FROM FlowDefinition
```

#### Query on Flow
```
SELECT DefinitionId, COUNT(Id) NbVersions FROM Flow GROUP BY DefinitionId
```

### Tooling Composite + Tooling SObjects Record describe
Note: This type of access is performed by the method we call `readMetadataAtScale()`. 

#### Query on Flow
This query is run with composite using batch size=1000.
Each Record describe is about a unique id (obviously).
Below is an example of such a composite query (version and id in `url` will vary):
```
POST /tooling/composite
[ 
    { method: 'GET', url: '/services/data/v66.0/tooling/sobjects/Flow/xyz000000000001' }, 
    { method: 'GET', url: '/services/data/v66.0/tooling/sobjects/Flow/xyz000000000002' }, 
    { method: 'GET', url: '/services/data/v66.0/tooling/sobjects/Flow/xyz000000000003' }, 
    ...
]
```

---


## Queries performed by the Public Groups and Queues dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-groups.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-groups.ts)

### SOQL Queries

#### Query on Group
```
SELECT Id, Name, DeveloperName, DoesIncludeBosses, Type, RelatedId, 
   Related.Name, (SELECT UserOrGroupId From GroupMembers) 
FROM Group
```

---


## Queries performed by the Homepage Components dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-homepagecomponents.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-homepagecomponents.ts)

### Tooling SOQL Queries

#### Query on Homepagecomponent
```
SELECT Id, Name, Body, CreatedDate, LastModifiedDate, NamespacePrefix 
FROM Homepagecomponent 
WHERE ManageableState IN ('installedEditable', 'unmanaged')
```

---


## Queries performed by the External Active Users dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-externalactiveusers.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-externalactiveusers.ts)

### SOQL Queries

#### Query on User
```
SELECT Id, Name, ProfileId, UserType, LastLoginDate, LastPasswordChangeDate, 
   NumberOfFailedLogins, UserPreferencesUserDebugModePref 
FROM User 
WHERE IsActive = true 
AND ContactId != NULL 
AND Profile.Id != NULL
```

#### Query on PermissionSetAssignment
```
SELECT Id, AssigneeId, PermissionSetId, PermissionSet.IsOwnedByProfile 
FROM PermissionSetAssignment 
WHERE Assignee.IsActive = true 
AND Assignee.ContactId != NULL 
AND Assignee.Profile.Id != NULL
```

#### Query on ObjectPermissions
```
SELECT Id, SobjectType, ParentId, Parent.Label, Parent.IsOwnedByProfile, Parent.Profile.Name, 
   PermissionsViewAllRecords, PermissionsModifyAllRecords 
FROM ObjectPermissions 
WHERE (PermissionsViewAllRecords = true OR PermissionsModifyAllRecords = true) 
AND ParentId IN (
   SELECT PermissionSetId 
   FROM PermissionSetAssignment 
   WHERE Assignee.IsActive = true 
   AND Assignee.ContactId != NULL
)
```

---


## Queries performed by the Internal Active Users dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-internalactiveusers.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-internalactiveusers.ts)

### SOQL Queries

#### Query on User
```
SELECT Id, Name, ProfileId, LastLoginDate, LastPasswordChangeDate, 
   NumberOfFailedLogins, UserPreferencesLightningExperiencePreferred, 
   UserPreferencesUserDebugModePref 
FROM User 
WHERE IsActive = true 
AND ContactId = NULL 
AND Profile.Id != NULL
```

#### Query on PermissionSetAssignment
```
SELECT Id, AssigneeId, PermissionSetId, PermissionSet.IsOwnedByProfile, 
   PermissionSet.PermissionsModifyAllData, PermissionSet.PermissionsViewAllData, 
   PermissionSet.PermissionsManageUsers, PermissionSet.PermissionsCustomizeApplication
FROM PermissionSetAssignment 
WHERE Assignee.IsActive = true 
AND Assignee.ContactId = NULL 
AND Assignee.Profile.Id != NULL
```

#### Query on LoginHistory
```
SELECT UserId, LoginType, AuthMethodReference, Status, COUNT(Id) CntLogin 
FROM LoginHistory 
WHERE (LoginType = 'Application' 
OR LoginType LIKE '%SSO%') 
GROUP BY UserId, LoginType, AuthMethodReference, Status
```

---


## Queries performed by the Knowledge Articles dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-knowledgearticles.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-knowledgearticles.ts)

### SOSL Queries

#### Query on KnowledgeArticleVersion
```
FIND { .salesforce.com OR .force.* } IN ALL FIELDS 
RETURNING KnowledgeArticleVersion (Id, KnowledgeArticleId, ArticleNumber, 
   CreatedDate, LastModifiedDate, PublishStatus, Title, UrlName )
```

---


## Queries performed by the Aura Components dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-lightningauracomponents.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-lightningauracomponents.ts)

### Tooling SOQL Queries

#### Query on AuraDefinitionBundle
```
SELECT Id, MasterLabel, ApiVersion, NamespacePrefix, Description, 
   CreatedDate, LastModifiedDate 
FROM AuraDefinitionBundle 
WHERE ManageableState IN ('installedEditable', 'unmanaged')
```

---


## Queries performed by the Lightning Pages dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-lightningpages.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-lightningpages.ts)

### Tooling SOQL Queries

#### Query on FlexiPage
```
SELECT Id, MasterLabel, EntityDefinition.QualifiedApiName, Type, 
   NamespacePrefix, Description, ManageableState, CreatedDate, LastModifiedDate 
FROM FlexiPage 
```

---


## Queries performed by the Lightning Web Components dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-lightningwebcomponents.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-lightningwebcomponents.ts)

### Tooling SOQL Queries

#### Query on LightningComponentBundle
```
SELECT Id, MasterLabel, ApiVersion, NamespacePrefix, Description, 
   CreatedDate, LastModifiedDate 
FROM LightningComponentBundle 
WHERE ManageableState IN ('installedEditable', 'unmanaged')
```

---


## Queries performed by the SObject dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-object.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-object.ts)

### Tooling SOQL Queries

#### Query on EntityDefinition
```
SELECT Id, DurableId, DeveloperName, Description, NamespacePrefix, 
   ExternalSharingModel, InternalSharingModel, 
   (SELECT Id, Status FROM ApexTriggers), 
   (SELECT Id, MasterLabel, Description FROM FieldSets), 
   (SELECT Id, Name, LayoutType FROM Layouts), 
   (SELECT DurableId, Label, Max, Remaining, Type FROM Limits), 
   (SELECT Id, Active, Description, ErrorDisplayField, ErrorMessage,
      ValidationName, NamespacePrefix, CreatedDate, LastModifiedDate 
      FROM ValidationRules), 
   (SELECT Id, Name, Url, LinkType, OpenType, Description, 
      CreatedDate, LastModifiedDate, NamespacePrefix 
      FROM WebLinks) 
FROM EntityDefinition 
WHERE QualifiedApiName = '<object_api_name>' 
LIMIT 1
```

#### Query on FieldDefinition
```
SELECT DurableId, QualifiedApiName, Description, IsIndexed 
FROM FieldDefinition 
WHERE EntityDefinition.QualifiedApiName = '<object_api_name>'
```

---


## Queries performed by the SObject permissions dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-objectpermissions.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-objectpermissions.ts)

### SOQL Queries

#### Query on ObjectPermissions
```
SELECT ParentId, Parent.IsOwnedByProfile, Parent.ProfileId, 
   SobjectType, CreatedDate, LastModifiedDate,PermissionsRead, 
   PermissionsCreate, PermissionsEdit, PermissionsDelete, 
   PermissionsViewAllRecords, PermissionsModifyAllRecords 
FROM ObjectPermissions
```

---


## Queries performed by the SObjects dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-objects.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-objects.ts)

### Tooling SOQL Queries

#### Query on EntityDefinition
```
SELECT DurableId, NamespacePrefix, DeveloperName, QualifiedApiName, ExternalSharingModel, InternalSharingModel 
FROM EntityDefinition 
WHERE KeyPrefix <> null 
AND DeveloperName <> null 
AND (NOT(KeyPrefix IN ('00a', '017', '02c', '02e', '0D5', '1CE'))) 
AND (NOT(QualifiedApiName like '%_hd'))
```

#### Query on CustomField
```
SELECT EntityDefinitionId, COUNT(Id) NbCustomFields 
FROM CustomField 
GROUP BY EntityDefinitionId
```

#### Query on Layout
```
SELECT EntityDefinitionId, COUNT(Id) NbPageLayouts 
FROM Layout 
GROUP BY EntityDefinitionId
```

#### Query on RecordType
```
SELECT EntityDefinitionId, COUNT(Id) NbRecordTypes 
FROM RecordType 
GROUP BY EntityDefinitionId
```

#### Query on WorkflowRule
```
SELECT TableEnumOrId, COUNT(Id) NbWorkflowRules 
FROM WorkflowRule 
GROUP BY TableEnumOrId
```

#### Query on ValidationRule
```
SELECT EntityDefinitionId, Active, COUNT(Id) NbValidationRules 
FROM ValidationRule 
GROUP BY EntityDefinitionId, Active
```

#### Query on ApexTrigger
```
SELECT EntityDefinitionId, Status, COUNT(Id) NbTriggers 
FROM ApexTrigger 
GROUP BY EntityDefinitionId, Status
```

#### Query on EntityDefinition Limits
```
SELECT DurableId, (SELECT Max, Remaining, Type FROM Limits WHERE Type IN ('SharingRules', 'CbsSharingRules'))
FROM EntityDefinition
WHERE KeyPrefix <> null
AND DeveloperName <> null
AND (NOT(KeyPrefix IN ('00a', '017', '02c', '02e', '0D5', '1CE')))
AND (NOT(QualifiedApiName like '%_hd'))
```

---


## Queries performed by the Sharing Rules dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-sharingrules.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-sharingrules.ts)

### Tooling SOQL Queries

#### Query on CustomObject
This query is used to list custom objects that can have a sharing model before reading sharing rule metadata.
```
SELECT NamespacePrefix, DeveloperName
FROM CustomObject
WHERE SharingModel != ''
```

### Metadata API Calls

#### Query on SharingRules
This dataset uses the Metadata API to retrieve sharing rules for standard objects plus all custom objects returned by the previous query.
```
readMetadata({
    type: 'SharingRules',
    members: [ '*', '<namespace>__<CustomObject>__c', ... ]
})
```

---


## Queries performed by the Object Types dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-objecttypes.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-objecttypes.ts)

Not accessing any data

---


## Queries performed by the Organization Information dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-organization.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-organization.ts)

### SOQL Queries

#### Query on Organization
```
SELECT Id, Name, IsSandbox, OrganizationType, TrialExpirationDate, NamespacePrefix 
FROM Organization 
LIMIT 1
```

---


## Queries performed by the Packages dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-packages.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-packages.ts)

### Tooling SOQL Queries

#### Query on InstalledSubscriberPackage
```
SELECT Id, SubscriberPackage.NamespacePrefix, SubscriberPackage.Name 
FROM InstalledSubscriberPackage 
```

#### Query on Organization
```
SELECT NamespacePrefix FROM Organization LIMIT 1
```

---


## Queries performed by the Page Layouts dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-pagelayouts.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-pagelayouts.ts)

### Tooling SOQL Queries

#### Query on Layout
```
SELECT Id, Name, NamespacePrefix, LayoutType, EntityDefinition.DurableId, 
   EntityDefinition.QualifiedApiName, CreatedDate, LastModifiedDate 
FROM Layout 
```

#### Query on ProfileLayout
```
SELECT LayoutId, COUNT(ProfileId) CountAssignment 
FROM ProfileLayout 
WHERE Profile.Name != null 
GROUP BY LayoutId 
```

---


## Queries performed by the Permission Set Licenses dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-permissionsetlicenses.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-permissionsetlicenses.ts)

### SOQL Queries

#### Query on PermissionSetLicense
```
SELECT Id, MasterLabel, CreatedDate, LastModifiedDate, TotalLicenses, Status, 
   ExpirationDate, UsedLicenses, IsAvailableForIntegrations 
FROM PermissionSetLicense 
```

#### Query on PermissionSet
```
SELECT Id, LicenseId 
FROM PermissionSet 
WHERE IsOwnedByProfile = false 
AND LicenseId <> NULL 
```

#### Query on PermissionSetAssignment
```
SELECT AssigneeId, PermissionSet.LicenseId 
FROM PermissionSetAssignment 
WHERE Assignee.IsActive = TRUE 
AND PermissionSet.LicenseId <> NULL 
AND PermissionSet.IsOwnedByProfile = FALSE 
ORDER BY PermissionSetId 
```

---


## Queries performed by the Permission Sets dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-permissionsets.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-permissionsets.ts)

### SOQL Queries

#### Query on PermissionSet
```
SELECT Id, Name, Description, IsCustom, License.Name, NamespacePrefix, Type, 
   PermissionsApiEnabled, PermissionsViewSetup, PermissionsModifyAllData, 
   PermissionsViewAllData, PermissionsManageUsers, PermissionsCustomizeApplication, 
   CreatedDate, LastModifiedDate 
FROM PermissionSet 
WHERE IsOwnedByProfile = FALSE 
ORDER BY Id
```

#### Query on PermissionSet
```
SELECT Id, PermissionSetGroupId, PermissionSetGroup.Description 
FROM PermissionSet 
WHERE PermissionSetGroupId != null 
ORDER BY Id
```

#### Query on ObjectPermissions
```
SELECT ParentId, COUNT(SobjectType) CountObject 
FROM ObjectPermissions 
WHERE Parent.IsOwnedByProfile = FALSE 
GROUP BY ParentId 
```

#### Query on FieldPermissions
```
SELECT ParentId, COUNT(Field) CountField 
FROM FieldPermissions 
WHERE Parent.IsOwnedByProfile = FALSE 
GROUP BY ParentId 
```

#### Query on PermissionSetAssignment
```
SELECT PermissionSetId, COUNT(Id) CountAssignment 
FROM PermissionSetAssignment 
WHERE PermissionSet.IsOwnedByProfile = FALSE 
AND Assignee.IsActive = TRUE 
GROUP BY PermissionSetId 
```

#### Query on PermissionSetGroupComponent
```
SELECT PermissionSetGroupId, PermissionSetId 
FROM PermissionSetGroupComponent 
WHERE PermissionSet.IsOwnedByProfile = FALSE 
ORDER BY PermissionSetGroupId 
```

---


## Queries performed by the Profile Password Policies dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-profilepasswordpolicies.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-profilepasswordpolicies.ts)

### Metadata API Calls

#### Query on ProfilePasswordPolicy
This dataset uses the Metadata API to retrieve ProfilePasswordPolicy metadata.
```
readMetadata({
    type: 'ProfilePasswordPolicy',
    members: [ '*' ]
})
```
---


## Queries performed by the Profile Restrictions dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-profilerestrictions.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-profilerestrictions.ts)

### SOQL Queries

#### Query on Profile
```
SELECT Id FROM Profile
```

### Tooling Composite + Tooling SObjects Record describe
Note: This type of access is performed by the method we call `readMetadataAtScale()`. 

#### Query on Profile
This query is run with composite using batch size=1000.
Each Record describe is about a unique id (obviously).
Below is an example of such a composite query (version and id in `url` will vary):
```
POST /tooling/composite
[ 
    { method: 'GET', url: '/services/data/v66.0/tooling/sobjects/Profile/xyz000000000001' }, 
    { method: 'GET', url: '/services/data/v66.0/tooling/sobjects/Profile/xyz000000000002' }, 
    { method: 'GET', url: '/services/data/v66.0/tooling/sobjects/Profile/xyz000000000003' }, 
    ...
]
```

---


## Queries performed by the Profiles dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-profiles.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-profiles.ts)

### SOQL Queries

#### Query on PermissionSet
```
SELECT ProfileId, Profile.Name, Profile.Description, IsCustom, License.Name, NamespacePrefix, 
   PermissionsApiEnabled, PermissionsViewSetup, PermissionsModifyAllData, PermissionsViewAllData, 
   PermissionsManageUsers, PermissionsCustomizeApplication, 
   CreatedDate, LastModifiedDate 
FROM PermissionSet 
WHERE isOwnedByProfile = TRUE 
ORDER BY ProfileId
```

#### Query on ObjectPermissions
```
SELECT Parent.ProfileId, COUNT(SobjectType) CountObject
FROM ObjectPermissions
WHERE Parent.IsOwnedByProfile = TRUE
GROUP BY Parent.ProfileId
```

#### Query on ObjectPermissions (writable)
```
SELECT Parent.ProfileId, COUNT(SobjectType) CountWritableObject
FROM ObjectPermissions
WHERE Parent.IsOwnedByProfile = TRUE
AND (PermissionsCreate = TRUE OR PermissionsEdit = TRUE
OR PermissionsDelete = TRUE OR PermissionsModifyAllRecords = TRUE)
GROUP BY Parent.ProfileId
```

#### Query on FieldPermissions
```
SELECT Parent.ProfileId, COUNT(Field) CountField
FROM FieldPermissions
WHERE Parent.IsOwnedByProfile = TRUE
GROUP BY Parent.ProfileId
```

#### Query on PermissionSetAssignment
```
SELECT PermissionSet.ProfileId, COUNT(Id) CountAssignment 
FROM PermissionSetAssignment 
WHERE PermissionSet.IsOwnedByProfile = TRUE 
AND Assignee.IsActive = TRUE 
GROUP BY PermissionSet.ProfileId 
```
---


## Queries performed by the Record Types dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-recordtypes.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-recordtypes.ts)

### SOQL Queries

#### Query on RecordType
```
SELECT DeveloperName, NamespacePrefix, Id, Name, SobjectType, IsActive 
FROM RecordType
```

#### Query on Profile
```
SELECT Id FROM Profile
```

### Tooling Composite + Tooling SObjects Record describe
Note: This type of access is performed by the method we call `readMetadataAtScale()`. 

#### Query on Profile
This query is run with composite using batch size=1000.
Each Record describe is about a unique id (obviously).
Below is an example of such a composite query (version and id in `url` will vary):
```
POST /tooling/composite
[ 
    { method: 'GET', url: '/services/data/v66.0/tooling/sobjects/Profile/xyz000000000001' }, 
    { method: 'GET', url: '/services/data/v66.0/tooling/sobjects/Profile/xyz000000000002' }, 
    { method: 'GET', url: '/services/data/v66.0/tooling/sobjects/Profile/xyz000000000003' }, 
    ...
]
```

---


## Queries performed by the Release Updates dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-releaseupdates.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-releaseupdates.ts)

### Tooling SOQL Queries

#### Query on ReleaseUpdate
```
SELECT DurableId, Title, Category, DueDate, IsReleased,
   NumCompSteps, NumSteps, ReleaseLabel, Status
FROM ReleaseUpdate
```

---


## Queries performed by the Reports dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-reports.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-reports.ts)

### SOQL Queries

#### Query on Report
```
SELECT Id, Description, DeveloperName, FolderName, Format, Name, 
   NamespacePrefix, CreatedById, CreatedDate, LastModifiedDate, LastRunDate, 
   LastViewedDate, LastReferencedDate 
FROM Report
```
---


## Queries performed by the Static Resources dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-staticresources.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-staticresources.ts)

### SOQL Queries

#### Query on StaticResource
```
SELECT Id, Name, ContentType, CreatedDate, LastModifiedDate, 
   Description, NamespacePrefix 
FROM StaticResource
```

### Tooling API Calls

#### Query on Dependencies
This dataset uses the Tooling API to retrieve dependencies for static resources.
```
dependenciesQuery(<resourceIds>)
```
---


## Queries performed by the User Roles dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-userroles.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-userroles.ts)

### SOQL Queries

#### Query on UserRole
```
SELECT Id, DeveloperName, Name, ParentRoleId, 
   (SELECT Id FROM Users WHERE IsActive = true AND ContactId = NULL AND Profile.Id != NULL) 
FROM UserRole 
WHERE PortalType = 'None'
```

---


## Queries performed by the Validation Rules dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-validationrules.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-validationrules.ts)

### Tooling SOQL Queries

#### Query on ValidationRule
```
SELECT Id, Active, Description, ErrorDisplayField, ErrorMessage, ValidationName, 
   EntityDefinition.QualifiedApiName, NamespacePrefix, CreatedDate, LastModifiedDate 
FROM ValidationRule
```

---


## Queries performed by the Visualforce Components dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-visualforcecomponents.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-visualforcecomponents.ts)

### Tooling SOQL Queries

#### Query on ApexComponent
```
SELECT Id, Name, NamespacePrefix, Description, CreatedDate, LastModifiedDate 
FROM ApexComponent
```

---


## Queries performed by the Visualforce Pages dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-visualforcepages.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-visualforcepages.ts)

### Tooling SOQL Queries

#### Query on ApexPage
```
SELECT Id, Name, NamespacePrefix, Description, CreatedDate, LastModifiedDate 
FROM ApexPage
```

---


## Queries performed by the Web Links dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-weblinks.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-weblinks.ts)

### Tooling SOQL Queries

#### Query on WebLink
```
SELECT Id, Name, Url, LinkType, OpenType, Description, CreatedDate, 
   LastModifiedDate, NamespacePrefix, ManageableState, EntityDefinition.DurableId
FROM WebLink
```

---


## Queries performed by the Workflows dataset
Source: [packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-workflows.ts](https://github.com/SalesforceLabs/OrgCheck/blob/main/packages/orgcheck-api/src/api/dataset/orgcheck-api-dataset-workflows.ts)

### Tooling SOQL Queries

#### Query on WorkflowRule
```
SELECT Id
FROM WorkflowRule
```

### Tooling Composite + Tooling SObjects Record describe
Note: This type of access is performed by the method we call `readMetadataAtScale()`.

#### Query on WorkflowRule
This query is run with composite using batch size=1000.
Each Record describe is about a unique id (obviously).
Below is an example of such a composite query (version and id in `url` will vary):
```
POST /tooling/composite
[
    { method: 'GET', url: '/services/data/v66.0/tooling/sobjects/WorkflowRule/xyz000000000001' },
    { method: 'GET', url: '/services/data/v66.0/tooling/sobjects/WorkflowRule/xyz000000000002' },
    { method: 'GET', url: '/services/data/v66.0/tooling/sobjects/WorkflowRule/xyz000000000003' },
    ...
]
```
