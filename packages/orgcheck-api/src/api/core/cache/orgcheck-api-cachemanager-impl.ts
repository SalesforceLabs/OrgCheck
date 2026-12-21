import { CacheItem } from 'src/api/data/orgcheck-api-data-cacheitem';
import { DataCacheManagerIntf, ItemInCache, MetadataItemInCache, DataItemInCache } from 'src/api/core/cache/orgcheck-api-cachemanager';
import { CompressorIntf } from 'src/api/core/cache/orgcheck-api-compressor';
import { StorageIntf } from 'src/api/core/cache/orgcheck-api-storage';
import { DataAliases } from 'src/api/core/data/orgcheck-api-data-aliases';
import { LoggerUtil } from '../logger/orgcheck-api-loggerutil';

enum DATA_CACHE_TYPE {
    MAP = 'map',
    ARRAY = 'array',
    OBJECT = 'object'
}

/** 
 * @description Cache Manager class implementation
 */
export class DataCacheManager implements DataCacheManagerIntf {

    /**
     * @description Compression to use before storing the data
     * @type {CompressorIntf}
     */
    private _compressor: CompressorIntf;

    /**
     * @description Storage to save/retrieve the data
     * @type {StorageIntf}
     */
    private _storage: StorageIntf;

    /**
     * @description Cache Manager constructor
     * @param {CompressorIntf} compressor - the compressor to use before storing the data
     * @param {StorageIntf} storage - the storage to save/retrieve the data
     * @public
     */
    constructor(compressor: CompressorIntf, storage: StorageIntf) {
        this._compressor = compressor;
        this._storage = storage;
    }

    /**
     * @description Get the entry from the cache (based on the data entry this time!)
     * @param {string} key - the key to retrieve the entry from the cache
     * @returns {any} the entry from the cache, or null if not found or any error occurred
     * @public
     */
    public get(key: string): unknown {
        const metadataPhysicalKey = GENERATE_PHYSICAL_KEY_METADATA(key);
        const dataPhysicalKey = GENERATE_PHYSICAL_KEY_DATA(key);
        // Get information about this key in the metadata first
        const metadataEntry = this._getEntryFromCache<MetadataItemInCache>(metadataPhysicalKey);
        if (metadataEntry === null) {
            // making sure the metadata and related data are removed from local storage if necessary
            this._storage.removeItem(metadataPhysicalKey);
            this._storage.removeItem(dataPhysicalKey);  
            // return null as the metadata is not in the cache
            return null;
        }
        // now get the data from the local storage
        const dataEntry = this._getEntryFromCache<DataItemInCache>(dataPhysicalKey);
        if (dataEntry === null) {
            // here the metadata is in the cache but the data is not -- strange!
            // let's correct this by removing the metadata and return null
            this._storage.removeItem(metadataPhysicalKey);
            return null;
        }
        // Make sure the metadata is up to date with the data (a plain object has no length, it always counts as one item)
        metadataEntry.length = metadataEntry.type === DATA_CACHE_TYPE.OBJECT ? 1 : (dataEntry.content?.length ?? 0);
        // ... and is saved encrypted!
        this._setItemToCache(metadataPhysicalKey, JSON.stringify(metadataEntry));
        // if the data is a map
        if (metadataEntry.type === DATA_CACHE_TYPE.MAP) {
            try {
                // create the map from the data (double array structure)
                return new Map(dataEntry.content as [unknown, unknown][]);
            } catch (error) {
                console.error(`Error occurred when trying to create a map for key ${key}. We just removed the key from the cache.`, error);
                // something went wrong when trying to create the map, so destroying everything!
                this._storage.removeItem(metadataPhysicalKey);
                this._storage.removeItem(dataPhysicalKey);  
                // return null as the metadata is not in the cache anymore
                return null;
            }
        } else { // if the data is something else
            return dataEntry.content;
        }
    }

    /**
     * @description Set an entry into the cache with a given key
     * @param {string} key - the key to set the entry in the cache
     * @param {any} value - the value to set in the cache, can be a Map or an Array, or null to remove the entry
     * @public
     */
    public set(key: string, value: unknown): void {
        const metadataPhysicalKey = GENERATE_PHYSICAL_KEY_METADATA(key);
        const dataPhysicalKey = GENERATE_PHYSICAL_KEY_DATA(key);
        if (value === null || value === undefined) {
            this._storage.removeItem(metadataPhysicalKey);
            this._storage.removeItem(dataPhysicalKey);
        } else {
            const now = Date.now();
            const metadataEntry: MetadataItemInCache = value instanceof Map ? {
                type: DATA_CACHE_TYPE.MAP, length: value.size, created: now
            } : ( Array.isArray(value) ? {
                type: DATA_CACHE_TYPE.ARRAY, length: value?.length, created: now
            } : {
                type: DATA_CACHE_TYPE.OBJECT, length: 1, created: now
            });
            const dataEntry: DataItemInCache = value instanceof Map ? {
                content: LoggerUtil.MapToArraysWithoutRef(value) as unknown[], created: now
            } : {
                content: value as unknown[], created: now
            };
            try {
                this._setItemToCache(dataPhysicalKey, JSON.stringify(dataEntry)); // this is more likely to throw an error if data exceeds the local storage limit, so do it first!
                this._setItemToCache(metadataPhysicalKey, JSON.stringify(metadataEntry));
            } catch { 
                // Not able to store in local store that amount of data.
                // Making sure to clean both cache entries to be consistent
                this._storage.removeItem(metadataPhysicalKey);
                this._storage.removeItem(dataPhysicalKey);
            }
        }
    }

    /**
     * @description Get details of the cache as an array ordered by their keys alphabetically.
     * @returns {CacheItem[]} an array of objects that contains the name, the type, the size and the creation date of each entry.
     */
    public details(): CacheItem[] {
        return this._storage.keys()
            .filter((key: string) => key.startsWith(METADATA_CACHE_PREFIX))
            .sort()
            .map((key: string) => {
                const entry = this._getEntryFromCache<MetadataItemInCache>(key);
                const name = GENERATE_LOGICAL_KEY(key);
                if (entry) {
                    return { 
                        dataType: DataAliases.CacheItem,
                        name: name, 
                        isEmpty: entry.length === 0, 
                        isMap: entry.type === DATA_CACHE_TYPE.MAP, 
                        isArray: entry.type === DATA_CACHE_TYPE.ARRAY, 
                        isObject: entry.type === DATA_CACHE_TYPE.OBJECT, 
                        length: entry.length, 
                        created: entry.created ? new Date(entry.created).toLocaleString() : '' 
                    };    
                }
                // if null or undefined
                return { 
                    dataType: DataAliases.CacheItem,
                    name: name, 
                    isEmpty: true, 
                    isMap: false, 
                    isArray: false,
                    isObject: true, // we consider empty as an object
                    length: 0, 
                    created: '' 
                };
            });
    }

    /**
     * @description Remove an entry of the cache.
     * @param {string} key - the key to remove the entry from the cache
     * @public
     */
    public remove(key: string): void {
        this._storage.removeItem(GENERATE_PHYSICAL_KEY_DATA(key));
        this._storage.removeItem(GENERATE_PHYSICAL_KEY_METADATA(key));
    }

    /**
     * @description Remove all Org-Check-related entries from the cache.
     * @returns {void}
     * @public
     */
    public clear(): void {
        return this._storage.keys()
            .filter((key: string) => key.startsWith(CACHE_PREFIX))
            .forEach((key: string) => this._storage.removeItem(key));
    }

    /**
     * @description Set the item to the local storage with its key and string value. The string value is 
     *   encoded into binary data. Then we compress this binary data into another binary data (hopefully 
     *   shorter). Then that data is turned into a hexadecimal value. Finally we store the hexadecimal 
     *   data in the local storage with its key.
     * @param {string} key - the key to set the item in the cache
     * @param {string} stringValue - the string value to set in the cache, which will be encoded, compressed and stored
     * @throws {Error} Most likely when trying to save the value in the local storage (storageSetItem)
     * @private
     */
    private _setItemToCache = (key: string, stringValue: string): void => {
        let hexValue: string = 'N/A';
        try {
            hexValue = this._compressor.compress(stringValue);
            this._storage.setItem(key, hexValue);
        } catch (error) {
            throw new Error(
                `Error occurred when trying to save the value for key ${key} with: `+
                    `hexValue?.length=${hexValue?.length ?? 'N/A'}, `+
                    `Initial error message was ${(error as Error)?.message}`,
                { cause: error }
            );
        }
    }

    /**
     * @description Get the entry from the cache. If the entry is older than one day, it is removed from the cache.
     * @param {string} key - the key to retrieve the entry from the cache
     * @returns {any} the entry from the cache
     * @private
     */
    private _getEntryFromCache = <T extends ItemInCache>(key: string): T | null => {
        let entryFromStorage: string | undefined;
        try {
            const hexValue = this._storage.getItem(key);
            if (hexValue) {
                entryFromStorage = this._compressor.decompress(hexValue);
            }
        } catch (error) {
            console.warn(`For some reason, we couldn't decompress the value stored for key ${key}. 
                One reason would be that it is not compressed the way we wanted.
                So we consider that the value is invalid. 
                Oh and by the way, the error message was: ${error?.message}.`);
            return null;
        }
        if (!entryFromStorage) return null;
        try {
            const entry = JSON.parse(entryFromStorage);
            if (entry.created && Date.now() - entry.created > NB_MILLISEC_IN_ONE_DAY) return null;
            return entry;
        } catch (error) {
            console.error(`Error occurred when trying to parse the string: ${entryFromStorage}`, error,  error?.message);
            return null;
        }
    }
}

/**
 * @description Cache prefix to use for any items stored in the local storage for Org Check
 * @type {string} 
 */
const CACHE_PREFIX: string = 'OrgCheck';

/**
 * @description Cache prefix to use for data stored in the local storage
 * @type {string} 
 */
const DATA_CACHE_PREFIX: string = `${CACHE_PREFIX}.`;

/**
 * @description Cache prefix to use for metadata stored in the local storage
 * @type {string} 
 */
const METADATA_CACHE_PREFIX: string = `${CACHE_PREFIX}_`;

/**
 * @description Generate the data physical key from either the logic key or the physical key. 
 *                  Data physical key starts with the DATA_CACHE_PREFIX and then the key itself.
 * @param {string} key - the key to generate the physical key for
 * @returns {string} the data physical key
 * @private
 */
const GENERATE_PHYSICAL_KEY_DATA = (key: string): string => {
    return key.startsWith(DATA_CACHE_PREFIX) ? key : DATA_CACHE_PREFIX + key;
}

/**
 * @description Generate the metadata physical key from either the logic key or the physical key. 
 *                  Metadata physical key starts with the METADATA_CACHE_PREFIX and then the key itself.
 * @param {string} key - the key to generate the physical key for
 * @returns {string} the metadata physical key
 * @private
 */
const GENERATE_PHYSICAL_KEY_METADATA = (key: string): string => {
    return key.startsWith(METADATA_CACHE_PREFIX) ? key : METADATA_CACHE_PREFIX + key;
}

/**
 * @description Generate the logical key from either the logic key or the physical key. 
 * @param {string} key - the key to generate the logical key for
 * @returns {string} the logical key
 * @private
 */
const GENERATE_LOGICAL_KEY = (key: string): string => {
    if (key.startsWith(METADATA_CACHE_PREFIX)) return key.substring(METADATA_CACHE_PREFIX?.length);
    if (key.startsWith(DATA_CACHE_PREFIX)) return key.substring(DATA_CACHE_PREFIX?.length);
    return key;
}

/**
 * @description Number of milliseconds in one day
 * @type {number} 
 */
const NB_MILLISEC_IN_ONE_DAY: number = 1000*60*60*24;