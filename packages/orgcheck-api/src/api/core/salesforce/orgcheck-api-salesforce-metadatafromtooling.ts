/**
 * @description Metadata structure for Workflow
 * @see https://developer.salesforce.com/docs/platform/api-metadata/references/meta-types/metadata-workflow.html
 */
export interface SfdcMetadataWorkflow {
    description: string;
    active: boolean;
    actions: SfdcMetadataWorkflowAction[];
    workflowTimeTriggers: SfdcMetadataWorkflowTimeTrigger[];
}

/**
 * @description Metadata structure for Profile
 * @see https://developer.salesforce.com/docs/platform/api-metadata/references/meta-types/metadata-profile.html
 */
export interface SfdcMetadataProfile {
    loginHours: SfdcMetadataProfileLoginHours;
    loginIpRanges: SfdcMetadataProfileLoginIpRange[];
}

/**
 * @description Metadata structure for PageLayout
 * @see https://developer.salesforce.com/docs/platform/api-metadata/references/meta-types/metadata-layout.html
 */
export interface SfdcMetadataPageLayout {
    layoutSections: SfdcMetadataLayoutSection[];
    miniLayout: SfdcMetadataMiniLayout;
}

/**
 * @description Metadata structure for FlexiPage
 * @see https://developer.salesforce.com/docs/platform/api-metadata/references/meta-types/metadata-flexipage.html
 */
export interface SfdcMetadataFlexiPage {
    masterLabel: string;
    flexiPageRegions: SfdcMetadataFlexiPageRegion[]; 
}

/**
 * @description Metadata structure for CustomField
 * @see https://developer.salesforce.com/docs/platform/api-metadata/references/meta-types/metadata-customfield.html
 */
export interface SfdcMetadataCustomField {
    label: string;
    type: string;
    length: number;
    unique: boolean;
    encryptionScheme: string;
    externalId: boolean;
    indexed: boolean;
    defaultValue: string;
    formula: string;
    valueSet: SfdcMetadataValueSet | string;
}

/**
 * @description Metadata structure for Flow
 * @see https://developer.salesforce.com/docs/platform/api-metadata/references/meta-types/metadata-flow.html
 */
export interface SfdcMetadataFlow {
    actionCalls: unknown[] | undefined;
    apexPluginCalls: unknown[] | undefined;
    assignments: unknown[] | undefined;
    collectionProcessors: unknown[] | undefined;
    decisions: unknown[] | undefined;
    loops: unknown[] | undefined;
    orchestratedStages: unknown[] | undefined;
    recordLookups: unknown[] | undefined;
    recordRollbacks: unknown[] | undefined;
    screens: unknown[] | undefined;
    steps: unknown[] | undefined;
    waits: unknown[] | undefined;
    recordCreates: unknown[] | undefined;
    recordDeletes: unknown[] | undefined;
    recordUpdates: unknown[] | undefined;
    start: SfdcMetadataFlowStart;
    processMetadataValues: SfdcMetadataProcessMetadataValue[];
}

// --- DETAILS ---

interface SfdcMetadataWorkflowAction {
    name: string;
    type: string;
}

interface SfdcMetadataWorkflowTimeTrigger {
    name: string;
    type: string;
    offsetFromField: string;
    timeLength: number;
    workflowTimeTriggerUnit: string;
    actions: SfdcMetadataWorkflowAction[] | undefined;
}

interface SfdcMetadataProfileLoginHours {
    mondayStart: string;
    mondayEnd: string;
    tuesdayStart: string;
    tuesdayEnd: string;
    wednesdayStart: string;
    wednesdayEnd: string;
    thursdayStart: string;
    thursdayEnd: string;
    fridayStart: string;
    fridayEnd: string;
    saturdayEnd: string;
    saturdayStart: string;
    sundayEnd: string;
    sundayStart: string;
}

interface SfdcMetadataProfileLoginIpRange {
    description: string;
    startAddress: string;
    endAddress: string;
}

interface SfdcMetadataLayoutSection {
    layoutColumns: SfdcMetadataLayoutColumn[];
}

interface SfdcMetadataLayoutColumn {
    layoutItems: SfdcMetadataLayoutItem[];
}

interface SfdcMetadataLayoutItem {
    field: string;
}

interface SfdcMetadataMiniLayout {
    fields: string[];
}

interface SfdcMetadataFlowStart {
    object: string;
    triggerType: string;
    recordTriggerType: string;
}

interface SfdcMetadataProcessMetadataValue {
    name: string;
    value: SfdcMetadataFlowElementReferenceOrValue;
}

interface SfdcMetadataFlowElementReferenceOrValue {
    stringValue: string;
    numberValue: number;
    booleanValue: boolean;
    dateValue: string;
}

interface SfdcMetadataValueSet {
    restricted: boolean;
}

interface SfdcMetadataFlexiPageRegion {
    itemInstances: SfdcMetadataItemInstance[]; 
}

interface SfdcMetadataItemInstance { 
    componentInstance: SfdcMetadataComponentInstance;
    fieldInstance: SfdcMetadataFieldInstance;
}

interface SfdcMetadataComponentInstance {
    visibilityRule: SfdcMetadataUiFormulaRule;
}

interface SfdcMetadataFieldInstance {
    fieldItem: string;
    visibilityRule: SfdcMetadataUiFormulaRule;
}

interface SfdcMetadataUiFormulaRule {
    criteria: SfdcMetadataUiFormulaCriterion[];
}
    
interface SfdcMetadataUiFormulaCriterion {
    leftValue: string;
}
