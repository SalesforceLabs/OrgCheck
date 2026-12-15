import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';
import { DecorationContext } from 'src/ui/decoration/orgcheck-ui-decoration-context';
import { DecorationWhereToGetData, DecorationWhereToGetMultipleData } from 'src/ui/decoration/orgcheck-ui-decoration-wheretogetdata';
import { DecoratedValue } from 'src/ui/decoration/orgcheck-ui-decoration-value';

/**
 * @description Check if the context has multiple values
 * @param {DecorationContext} context - Decoration context information
 * @returns {boolean} True if the context has multiple values, false otherwise
 */
const HAS_MULTIPLE_VALUES = (context: DecorationContext): boolean => {
    return [DecorationType.TXTS, DecorationType.OBJS, DecorationType.URLS].includes(context.type);
}

/**
 * @description Check if the given field name is in the bad fields
 * @param {Record<string, unknown>} record - Record to check
 * @param {string} fieldName - Field name to check
 * @returns {boolean} True if the field name is in the bad fields, false otherwise
 */
const IS_BAD_FIELD = (record: Record<string, unknown>, fieldName: string): boolean => {
    return (record?.badFields as string[])?.includes(fieldName) ?? false;
}

/**
 * @description Get the value of the given property (could include nested properties using the dot sign) in the given value.
 * @param {unknown} value - Input value
 * @param {string} property - Name of the property to look for.
 * @returns {unknown} Value of the given property in the given value
 */
const RESOLVE = (value: unknown, property: string): unknown => {
    let reference: unknown = value;
    property?.split('.').forEach((p: string) => { if (reference && p !== '') reference = (reference as Record<string, unknown>)[p]; });
    return reference;
}

/**
 * @description Decorate the given value based on the given maximum length if the value is a string and its length is greater than the maximum length
 * @param {unknown} value - Value to decorate
 * @param {number} maximumLength - Maximum length to decorate
 * @returns {unknown} Decorated value
 */
const DECORATE_MAXLENGTH = (value: unknown, maximumLength: number): unknown => {
    if (typeof value === 'string' && value.length > maximumLength) {
        return value.substring(0, maximumLength);
    }
    return value;
}

/**
 * @description Decorate the given value based on the given value if empty if the value is a string and its length is 0
 * @param {unknown} value - Value to decorate
 * @param {string} valueIfEmpty - Value if empty to decorate
 * @returns {unknown} Decorated value
 */
const DECORATE_IFEMPTY = (value: unknown, valueIfEmpty: string): unknown => {
    if (value === undefined || value === null || (typeof value === 'string' && (value.length === 0 || value.trim().length === 0))) {
        return valueIfEmpty;
    }
    return value;
}

/**
 * @description Decorate the given value based on the given value if value is less than the minimum if the value is a number
 * @param {number} value - Value to decorate
 * @param {number} minimum - Minimum value to decorate
 * @param {string} valueBeforeMin - Value if value is less than the minimum to decorate
 * @returns {unknown} Decorated value
 */
const DECORATE_IFVALUEMIN = (value: unknown, minimum: number, valueBeforeMin: string): unknown => {
    if (typeof value === 'number' && value < minimum) {
        return valueBeforeMin;
    }
    return value;
}

/**
 * @description Decorate the given value based on the given value if value is greater than the maximum if the value is a number
 * @param {unknown} value - Value to decorate
 * @param {number} maximum - Maximum value to decorate
 * @param {string} valueAfterMax - Value if value is greater than the maximum to decorate
 * @returns {unknown} Decorated value
 */
const DECORATE_IFVALUEMAX = (value: unknown, maximum: number, valueAfterMax: string): unknown => {
    if (typeof value === 'number' && value > maximum) {
        return valueAfterMax;
    }
    return value;
}

/**
 * @description Decorate the given value based on the given value if value is a string or a number
 * @param {unknown} value - Value to decorate
 * @returns {unknown} Decorated value
 */
const DECORATE_FORMATAGE = (value: unknown): unknown => {
    if (typeof value !== 'string' && typeof value !== 'number') {
        return value;
    }
    let days: number = Math.floor((Date.now() - (typeof value === 'string' ? Date.parse(value) : value)) / (1000 * 60 * 60 * 24));
    if (days < 0) return undefined;
    return [
        { nbDays: 365, unit: 'year' },
        { nbDays: 30, unit: 'month' },
        { nbDays: 7, unit: 'week' },
        { nbDays: 1, unit: 'day' }
    ].map((r) => {
        if (days >= r.nbDays) {
            const nb = Math.floor(days / r.nbDays);
            days = days % r.nbDays;
            return `${nb} ${r.unit}${nb > 1 ? 's' : ''}`;
        }
        return undefined;
    })
    .filter((r) => r !== undefined)
    .join(', ')
    .replace(/,([^,]*)$/, ' and$1');
}

/**
 * @description Decorate the given value based on the given template if the value is a record
 * @param {unknown} value - Value to decorate
 * @param {function(unknown): unknown} template - Template to decorate
 * @returns {unknown} Decorated value
 */
const DECORATE_TEMPLATE = (value: unknown, template: (value: unknown) => unknown): unknown => {
    return template(value);
}

/**
 * @description Decorate the given value based on the given context (data and modifier)
 * @param {unknown} value - Value to decorate
 * @param {DecorationContext} context - Decoration context information
 * @returns {unknown | undefined} Decorated value or undefined if no decoration is needed
 */
const DECORATE_VALUE = (value: unknown, context: DecorationContext): unknown | undefined => {
    let decoration: unknown = value;
    // If the modifier has a maximum length and the value is a defined string, truncate the value if it is longer than the maximum length
    if (context.modifier?.maximumLength !== undefined && typeof context.modifier?.maximumLength === 'number') {
        decoration = DECORATE_MAXLENGTH(decoration, context.modifier.maximumLength as number);
    }
    // If the modifier has a "value if empty" and the value is really empty (as a string or as an array), return that if-empty string value
    if (context.modifier?.valueIfEmpty !== undefined && typeof context.modifier?.valueIfEmpty === 'string') {
        decoration = DECORATE_IFEMPTY(decoration, context.modifier.valueIfEmpty as string);
    }
    // If the modifier has a minimum and a "value before min" and the value is less than the minimum, return the "value before min"
    if (context.modifier?.minimum !== undefined && typeof context.modifier?.minimum === 'number' && 
        context.modifier?.valueBeforeMin !== undefined && typeof context.modifier?.valueBeforeMin === 'string') {
        decoration = DECORATE_IFVALUEMIN(decoration, context.modifier.minimum as number, context.modifier.valueBeforeMin as string);
    }
    // If the modifier has a maximum and a "value after max" and the value is greater than the maximum, return the "value after max"
    if (context.modifier?.maximum !== undefined && typeof context.modifier?.maximum === 'number' && 
        context.modifier?.valueAfterMax !== undefined && typeof context.modifier?.valueAfterMax === 'string') {
        decoration = DECORATE_IFVALUEMAX(decoration, context.modifier.maximum as number, context.modifier.valueAfterMax as string);
    }
    // If the modifier has a format and the value is a string, return the formatted value
    if (context.modifier?.format === 'age' && (typeof value === 'string' || typeof value === 'number')) {
        decoration = DECORATE_FORMATAGE(decoration);
    }
    // If the modifier has a template and the value is a record, return the template value
    if (context.modifier?.template !== undefined && typeof context.modifier?.template === 'function') {
        decoration = DECORATE_TEMPLATE(decoration, context.modifier.template);
    }
    // Finally returning the decorated value
    return decoration === value ? undefined : decoration;
}

/**
 * @description Decorate the given value based on the given context
 * @param {unknown | unknown[]} value - Value to decorate (can be an array of values or a single value)
 * @param {DecorationContext} context - Decoration context information
 * @returns {unknown | unknown[] | undefined} Decorated value or array of decorated values or undefined if no decoration is needed
 */
const DECORATE = (value: unknown | unknown[], context: DecorationContext): unknown | unknown[] | undefined => {
    if (Array.isArray(value)) {
        // Decorate each item of the array
        const array = value.map((item: unknown) => DECORATE_VALUE(item, context));
        // If the array only contains undefined values, that means no decoration 
        //   is needed (returning undefined) 
        // Else returning the array of decorated values
        return array.filter((item) => item !== undefined).length === 0 ? undefined : array;
    } else {
        // Decorate the value
        // If the item is undefined, that means no decoration is needed (returning undefined)
        return DECORATE_VALUE(value, context);
    }
}

export class DecorationValueFactory {

    /**
     * @description Create a decorated value based on its decoration context and its raw value
     * @param {DecorationContext} context - Decoration context information
     * @param {Record<string, unknown>} record - Record (aka 'Raw value') to decorate
     * @param {number | undefined} index - Index of the record (optional)
     * @returns {DecoratedValue} Output data
     * @static
     */
    static create(context: DecorationContext, record: Record<string, unknown>, index?: number): DecoratedValue {
        const hasMultipleValues = HAS_MULTIPLE_VALUES(context); // Item or list expected?
        let resolution: unknown | unknown[];
        if (context.type === DecorationType.IDX && index !== undefined && index >= 0 && typeof index === 'number') {
            resolution = index;
        } else if (hasMultipleValues === true) {
            const contextData = context.data as DecorationWhereToGetMultipleData;
            const values = RESOLVE(record, contextData.values) as unknown[];
            if (values) {
                const properties = Object.keys(contextData).filter((property) => property !== 'values');
                resolution = values.map((value: unknown) => {
                    const resolutionItem = {};
                    properties.forEach((property) => { 
                        resolutionItem[property] = RESOLVE(value, contextData[property]); 
                    });
                    if (properties.length === 1) return resolutionItem[Object.keys(resolutionItem)[0]];
                    return resolutionItem;
                });
            } else {
                resolution = [];
            }
        } else {
            const contextData = context.data as DecorationWhereToGetData;
            const properties = Object.keys(contextData);
            const resolutionItem = {};
            properties.forEach((property) => { resolutionItem[property] = RESOLVE(record, contextData[property]); });
            resolution = properties.length > 1 ? resolutionItem : resolutionItem[Object.keys(resolutionItem)[0]];
        }
        const decoratedResolution = DECORATE(resolution, context);
        const instance: DecoratedValue = { data: resolution };
        if (decoratedResolution !== undefined) instance.decoration = decoratedResolution;
        if (hasMultipleValues === true) {
            const contextData = context.data as DecorationWhereToGetMultipleData;
            if (IS_BAD_FIELD(record, contextData?.values as string)) instance.isbad = true;
        } else {
            const contextData = context.data as DecorationWhereToGetData;
            if (IS_BAD_FIELD(record, contextData?.value as string)) instance.isbad = true;
        }
        switch (context.type) {
            case DecorationType.IDX: instance.typeofindex = true; break;
            case DecorationType.SCR: instance.typeofscore = true; break;
            case DecorationType.TXT: instance.typeoftext = true; break;
            case DecorationType.TXTS: instance.typeoftexts = true; break;
            case DecorationType.NUM: instance.typeofnumeric = true; break;
            case DecorationType.PRC: instance.typeofpercentage = true; break;
            case DecorationType.URL: instance.typeofid = true; break;
            case DecorationType.URLS: instance.typeofids = true; break;
            case DecorationType.CHK: instance.typeofboolean = true; break;
            case DecorationType.DTM: instance.typeofdatetime = true; break;
            case DecorationType.DEP: instance.typeofdependencies = true; break;
            case DecorationType.OBJS: instance.typeofobjects = true; break;
        }
        return instance;
    }
}