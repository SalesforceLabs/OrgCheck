export interface SalesforceAuthenticationOptions {
    accessToken: string; 
    instanceUrl?: string;
    version?: string;
}

export interface SalesforceManagerSetup {
    connection?: unknown;
    authenticationOptions?: SalesforceAuthenticationOptions;
}