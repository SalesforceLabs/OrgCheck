/**
 * @description Lightning Flow Scanner integration for OrgCheck. Scans flows using the LFS_Core.js static resource
 */
export class LightningFlowScanner {

    /**
     * @description Scan flows using Lightning Flow Scanner
     * @param {any[]} flowRecords - Flow metadata records from Tooling API
     * @param {Function} CaseSafeId - Function to convert 18-char IDs to 15-char
     * @public
     * @returns {Promise<Map<string, any[]>>} Map of flow version ID to LFS violations
     */
    public static async scanFlows(flowRecords: Record<string, unknown>[], CaseSafeId: (id: string) => string): Promise<Map<string, unknown[]>> {
        let results = new Map();
        try {
            // @ts-expect-error: lightningflowscanner is a global library injected at runtime and not declared in TypeScript's Window type definitions
            const lfsCore = typeof window !== 'undefined' ? window?.lightningflowscanner : globalThis?.lightningflowscanner ?? null;
            if (lfsCore) {
                // Convert flow records to LFS format
                const lfsFlows = flowRecords.filter(record => record.Metadata) // only if flows have metadata!
                    .map(record => {
                        const id15: string = CaseSafeId(record.Id as string);
                        return {
                            uri: id15,
                            flow: new lfsCore.Flow(id15, this._normalizeMetadata(record.Metadata))
                        };
                    });

                // Scan flows
                const scanResults = lfsCore.scan(lfsFlows);

                // Apply warning severity threshold via the LFS core if available (v6.19+)
                if (lfsCore.filterByThreshold) {
                    for (const result of scanResults) {
                        result.ruleResults = lfsCore.filterByThreshold(result.ruleResults, 'warning');
                    }
                }

                // Map results: flowVersionId -> violations
                results = this._mapResults(scanResults);
            }

        } catch (error) {
            console.info(`Error scanning flows with LFS: returning an empty map (error: ${error?.message})`);
        }
        return results;
    }

    /**
     * @description Map LFS scan results to OrgCheck format
     * @param {any[]} scanResults - LFS scan results
     * @returns {Map<string, {name: string, severity: string}[]>} Map of flow version ID to violations
     */
    private static _mapResults(scanResults: Record<string, unknown>[]): Map<string, { name: string; severity: string }[]> {
        const violationsMap = new Map();
        for (const result of scanResults) {
            const ruleResults = result.ruleResults as { occurs: boolean; ruleName: string; severity?: string }[];
            const violations = ruleResults
                .filter((ruleResult) => ruleResult.occurs === true)
                .map((ruleResult) => ({ name: ruleResult.ruleName, severity: ruleResult.severity ?? 'warning' }));
            if (violations?.length > 0) {
                violationsMap.set((result.flow as { uri: string }).uri, violations);
            }
        }
        return violationsMap;
    }

    /**
     * @description Normalize flow metadata from Tooling API format to LFS-compatible format.
     * The Tooling API returns null for empty node types, while LFS (which uses XML parser)
     * expects those properties to simply be missing. This also handles null elements in arrays.
     * @param {any} metadata - Flow metadata from Tooling API
     * @private
     * @returns {any} Normalized metadata compatible with LFS
     */
    private static _normalizeMetadata(metadata: unknown): unknown {
        if (metadata == null) return null;
        if (typeof metadata !== 'object') return metadata;
        if (Array.isArray(metadata)) {
            // Filter out null/undefined elements and normalize each remaining element
            return metadata
                .filter(item => item != null)
                .map(item => this._normalizeMetadata(item));
        }
        // For objects, recursively normalize and remove null/undefined properties
        const normalized: Record<string, unknown> = {};
        for (const key in (metadata as Record<string, unknown>)) {
            const value = (metadata as Record<string, unknown>)[key];
            if (value != null) {
                const normalizedValue = this._normalizeMetadata(value);
                // Only include non-null normalized values
                // Also skip empty arrays as LFS doesn't expect them
                if (normalizedValue != null && !(Array.isArray(normalizedValue) && normalizedValue?.length === 0)) {
                    normalized[key] = normalizedValue;
                }
            }
        }
        return normalized;
    }
}