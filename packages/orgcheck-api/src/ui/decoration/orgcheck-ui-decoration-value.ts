export interface DecoratedValue {

    /**
     * @description Data to decorate. Could be a record, an array, a string, etc...
     * @type {unknown}
     */
    data: unknown;

    /**
     * @description Decoration value. To be used for the UI to display alternative value. We keep the original value and show the decoreated value in the UI.
     * @type {unknown | undefined}
     */
    decoration?: unknown | undefined;
    
    /**
     * @description Whether the value is considered as bad. To be used for the UI to display the value in a different color for example. This is a computed property based on the badFields property of the value.
     * @type {boolean | undefined}
     */
    isbad?: boolean | undefined;

    /**
     * @description Whether the value is considered as an index.
     * @type {boolean | undefined}
     */
    typeofindex?: boolean | undefined;

    /**
     * @description Whether the value is considered as a score.
     * @type {boolean | undefined}
     */
    typeofscore?: boolean | undefined;

    /**
     * @description Whether the value is considered as an ID.
     * @type {boolean | undefined}
     */
    typeofid?: boolean | undefined;

    /**
     * @description Whether the value is considered as multiple IDs.
     * @type {boolean | undefined}
     */
    typeofids?: boolean | undefined;

    /**
     * @description Whether the value is considered as a text.
     * @type {boolean | undefined}
     */
    typeoftext?: boolean | undefined;

    /**
     * @description Whether the value is considered as multiple texts.
     * @type {boolean | undefined}
     */
    typeoftexts?: boolean | undefined;

    /**
     * @description Whether the value is considered as a numeric.
     * @type {boolean | undefined}
     */
    typeofnumeric?: boolean | undefined;

    /**
     * @description Whether the value is considered as a percentage.
     * @type {boolean | undefined}
     */
    typeofpercentage?: boolean | undefined;
    
    /**
     * @description Whether the value is considered as a boolean.
     * @type {boolean | undefined}
     */
    typeofboolean?: boolean | undefined;

    /**
     * @description Whether the value is considered as a datetime.
     * @type {boolean | undefined}
     */
    typeofdatetime?: boolean | undefined;

    /**
     * @description Whether the value is considered as dependencies.
     * @type {boolean | undefined}
     */
    typeofdependencies?: boolean | undefined;

    /**
     * @description Whether the value is considered as objects.
     * @type {boolean | undefined}
     */
    typeofobjects?: boolean | undefined;
}