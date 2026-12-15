export interface DecorationModifier {

    /**
     * @description If value is empty (undefined, empty string, numerical zero, empty list, etc...), this is the substitute text to use
     * @type {string}
     */
    valueIfEmpty?: string;

    /**
     * @description If text value has more than this maximum length of characters, the string will be truncated accordingly.
     * @type {number}
     */
    maximumLength?: number;

    /**
     * @description If the value is less that this value, the text will be substituted.
     * @type {number}
     */
    minimum?: number;

    /**
     * @description If value is less than 'min', this is the substitute text to use
     * @type {string}
     */
    valueBeforeMin?: string;

    /**
     * @description If the value is greater that this value, the text will be substituted.
     * @type {number}
     */
    maximum?: number;

    /**
     * @description If value is greater than 'max', this is the substitute text to use
     * @type {string}
     */
    valueAfterMax?: string;

    /**
     * @description Format to use (e.g. 'age' for age in days, or 'date' for date in format YYYY-MM-DD)
     * @type {string}
     */
    format?: string;

    /**
     * @description Template to use to format the value
     * @type {function(Record<string, unknown>): string}
     */
    template?: (value: Record<string, unknown>) => string;
}