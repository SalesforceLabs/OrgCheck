import { DataWithScore } from 'src/api/core/data/orgcheck-api-data';
import { DataMatrixIntf } from 'src/api/core/data/orgcheck-api-data-matrix';
import { DatasetManagerIntf } from 'src/api/core/dataset/orgcheck-api-datasetmanager';
import { DatasetRunInformation } from 'src/api/core/dataset/orgcheck-api-dataset-runinformation';
import { LoggerIntf, SimpleLoggerIntf } from 'src/api/core/logger/orgcheck-api-logger';
import { LoggerFactoryIntf } from 'src/api/core/logger/orgcheck-api-loggerfactory';
import { InfiniteProcessor, SmallProcessor } from 'src/api/core/orgcheck-api-processor';
import { RecipeAliases } from 'src/api/core/recipe/orgcheck-api-recipes-aliases';
import { RecipeApexClasses, RecipeApexTests, RecipeApexUncompiled } from 'src/api/recipe/orgcheck-api-recipe-apexclasses';
import { RecipeApexTriggers } from 'src/api/recipe/orgcheck-api-recipe-apextriggers';
import { RecipeAppPermissions } from 'src/api/recipe/orgcheck-api-recipe-apppermissions';
import { RecipeBrowsers } from 'src/api/recipe/orgcheck-api-recipe-browsers';
import { RecipeCollaborationGroups } from 'src/api/recipe/orgcheck-api-recipe-collaborationgroups';
import { DataCollectionStatisticsOK, DataCollectionStatisticsWithError, RecipeCollection } from 'src/api/core/recipe/orgcheck-api-recipecollection';
import { RecipeCurrentUserPermissions } from 'src/api/recipe/orgcheck-api-recipe-currentuserpermissions';
import { RecipeCustomFields } from 'src/api/recipe/orgcheck-api-recipe-customfields';
import { RecipeCustomLabels } from 'src/api/recipe/orgcheck-api-recipe-customlabels';
import { RecipeCustomTabs } from 'src/api/recipe/orgcheck-api-recipe-customtabs';
import { RecipeDashboards } from 'src/api/recipe/orgcheck-api-recipe-dashboards';
import { RecipeDocuments } from 'src/api/recipe/orgcheck-api-recipe-documents';
import { RecipeEmailTemplates } from 'src/api/recipe/orgcheck-api-recipe-emailtemplates';
import { RecipeFieldPermissions } from 'src/api/recipe/orgcheck-api-recipe-fieldpermissions';
import { RecipeFlows } from 'src/api/recipe/orgcheck-api-recipe-flows';
import { GlobalViewAsTable, RecipeGlobalView } from 'src/api/recipecollection/orgcheck-api-recipe-globalview';
import { RecipeHardcodedURLsView } from 'src/api/recipecollection/orgcheck-api-recipe-hardcodedurlsview';
import { RecipeHomePageComponents } from 'src/api/recipe/orgcheck-api-recipe-homepagecomponents';
import { RecipeInternalActiveUsers, RecipeExternalActiveRiskyUsers } from 'src/api/recipe/orgcheck-api-recipe-activeusers';
import { RecipeKnowledgeArticles } from 'src/api/recipe/orgcheck-api-recipe-knowledgearticles';
import { RecipeLightningAuraComponents } from 'src/api/recipe/orgcheck-api-recipe-lightningauracomponents';
import { RecipeLightningPages } from 'src/api/recipe/orgcheck-api-recipe-lightningpages';
import { RecipeLightningWebComponents } from 'src/api/recipe/orgcheck-api-recipe-lightningwebcomponents';
import { RecipeManagerIntf } from 'src/api/core/recipe/orgcheck-api-recipemanager';
import { RecipeObject, SfdcObjectAsTable } from 'src/api/recipe/orgcheck-api-recipe-object';
import { RecipeObjectPermissions } from 'src/api/recipe/orgcheck-api-recipe-objectpermissions';
import { RecipeObjects, RecipeObjectsLite } from 'src/api/recipe/orgcheck-api-recipe-objects';
import { RecipeObjectTypes } from 'src/api/recipe/orgcheck-api-recipe-objecttypes';
import { RecipeOrganization } from 'src/api/recipe/orgcheck-api-recipe-organization';
import { RecipePackages } from 'src/api/recipe/orgcheck-api-recipe-packages';
import { RecipePageLayouts } from 'src/api/recipe/orgcheck-api-recipe-pagelayouts';
import { RecipePermissionSetLicenses } from 'src/api/recipe/orgcheck-api-recipe-permissionsetlicenses';
import { RecipePermissionSets } from 'src/api/recipe/orgcheck-api-recipe-permissionsets';
import { RecipeProcessBuilders } from 'src/api/recipe/orgcheck-api-recipe-processbuilders';
import { RecipeProfilePasswordPolicies } from 'src/api/recipe/orgcheck-api-recipe-profilepasswordpolicies';
import { RecipeProfileRestrictions } from 'src/api/recipe/orgcheck-api-recipe-profilerestrictions';
import { RecipeProfiles } from 'src/api/recipe/orgcheck-api-recipe-profiles';
import { RecipeQueues, RecipePublicGroups } from 'src/api/recipe/orgcheck-api-recipe-groups';
import { RecipeRecordType } from 'src/api/recipe/orgcheck-api-recipe-recordtypes';
import { RecipeReleaseUpdates } from 'src/api/recipe/orgcheck-api-recipe-releaseupdates';
import { RecipeReports } from 'src/api/recipe/orgcheck-api-recipe-reports';
import { RecipeStaticResources } from 'src/api/recipe/orgcheck-api-recipe-staticresources';
import { RecipeUserRoles } from 'src/api/recipe/orgcheck-api-recipe-userroles';
import { RecipeValidationRules } from 'src/api/recipe/orgcheck-api-recipe-validationrules';
import { RecipeVisualForceComponents } from 'src/api/recipe/orgcheck-api-recipe-visualforcecomponents';
import { RecipeVisualForcePages } from 'src/api/recipe/orgcheck-api-recipe-visualforcepages';
import { RecipeSharingRules } from 'src/api/recipe/orgcheck-api-recipe-sharingrules';
import { RecipeWebLinks } from 'src/api/recipe/orgcheck-api-recipe-weblinks';
import { RecipeWorkflows } from 'src/api/recipe/orgcheck-api-recipe-workflows';
import { DataCollectionStatisticsIntf } from 'src/api/core/data/orgcheck-api-data-datacollectionstats';
import { RecipeScoreRules } from 'src/api/recipe/orgcheck-api-recipe-scorerules';
import { Recipe, ServedRecipe } from 'src/api/core/recipe/orgcheck-api-recipe';
import { ExportedTable, Table } from 'src/ui/table/orgcheck-ui-table';
import { SecretSauce } from '../orgcheck-api-secretsauce';

/**
 * @description Recipe Manager
 */ 
export class RecipeManager implements RecipeManagerIntf {

    /**
     * @description Map of recipes given their alias
     * @type {Map<RecipeAliases, Recipe<any> | ServedRecipe<any, any>>}
     * @private
     */
    private _recipes: Map<RecipeAliases, Recipe<unknown> | ServedRecipe<unknown, unknown>>;

    /**
     * @description Map of recipe collections given their alias.
     * @type {Map<RecipeAliases, RecipeCollection>}
     * @private
     */
    private _recipeCollections: Map<RecipeAliases, RecipeCollection>;
            
    /**
     * @description Recipe Manager constructor
     * @param {DatasetManagerIntf} _datasetManager - Dataset manager
     * @param {LoggerFactoryIntf} _loggerFactory - Logger factory 
     */
    constructor(private readonly _datasetManager: DatasetManagerIntf, private readonly _loggerFactory: LoggerFactoryIntf) {

        this._recipes = new Map<RecipeAliases, Recipe<DataWithScore | DataWithScore[] | DataMatrixIntf | Map<string, boolean>>>();
        this._recipeCollections = new Map<RecipeAliases, RecipeCollection>();

        // Recipes
        this._recipes.set(RecipeAliases.APEX_CLASSES, new RecipeApexClasses());
        this._recipes.set(RecipeAliases.APEX_TESTS, new RecipeApexTests());
        this._recipes.set(RecipeAliases.APEX_TRIGGERS, new RecipeApexTriggers());
        this._recipes.set(RecipeAliases.APEX_UNCOMPILED, new RecipeApexUncompiled());
        this._recipes.set(RecipeAliases.APP_PERMISSIONS, new RecipeAppPermissions());
        this._recipes.set(RecipeAliases.BROWSERS, new RecipeBrowsers());
        this._recipes.set(RecipeAliases.COLLABORATION_GROUPS, new RecipeCollaborationGroups());
        this._recipes.set(RecipeAliases.CURRENT_USER_PERMISSIONS, new RecipeCurrentUserPermissions());
        this._recipes.set(RecipeAliases.CUSTOM_FIELDS, new RecipeCustomFields());
        this._recipes.set(RecipeAliases.CUSTOM_LABELS, new RecipeCustomLabels());
        this._recipes.set(RecipeAliases.CUSTOM_TABS, new RecipeCustomTabs());
        this._recipes.set(RecipeAliases.DASHBOARDS, new RecipeDashboards());
        this._recipes.set(RecipeAliases.DOCUMENTS, new RecipeDocuments());
        this._recipes.set(RecipeAliases.EMAIL_TEMPLATES, new RecipeEmailTemplates());
        this._recipes.set(RecipeAliases.EXTERNAL_ACTIVE_RISKY_USERS, new RecipeExternalActiveRiskyUsers());
        this._recipes.set(RecipeAliases.FIELD_PERMISSIONS, new RecipeFieldPermissions());
        this._recipes.set(RecipeAliases.FLOWS, new RecipeFlows());
        this._recipes.set(RecipeAliases.HOME_PAGE_COMPONENTS, new RecipeHomePageComponents());
        this._recipes.set(RecipeAliases.INTERNAL_ACTIVE_USERS, new RecipeInternalActiveUsers());
        this._recipes.set(RecipeAliases.KNOWLEDGE_ARTICLES, new RecipeKnowledgeArticles());
        this._recipes.set(RecipeAliases.LIGHTNING_AURA_COMPONENTS, new RecipeLightningAuraComponents());
        this._recipes.set(RecipeAliases.LIGHTNING_PAGES, new RecipeLightningPages());
        this._recipes.set(RecipeAliases.LIGHTNING_WEB_COMPONENTS, new RecipeLightningWebComponents());
        this._recipes.set(RecipeAliases.OBJECT, new RecipeObject());
        this._recipes.set(RecipeAliases.OBJECT_PERMISSIONS, new RecipeObjectPermissions());
        this._recipes.set(RecipeAliases.OBJECTS, new RecipeObjects());
        this._recipes.set(RecipeAliases.OBJECTS_LITE, new RecipeObjectsLite());
        this._recipes.set(RecipeAliases.OBJECT_TYPES, new RecipeObjectTypes());
        this._recipes.set(RecipeAliases.ORGANIZATION, new RecipeOrganization());
        this._recipes.set(RecipeAliases.PACKAGES, new RecipePackages());
        this._recipes.set(RecipeAliases.PAGE_LAYOUTS, new RecipePageLayouts());
        this._recipes.set(RecipeAliases.PERMISSION_SETS, new RecipePermissionSets());
        this._recipes.set(RecipeAliases.PERMISSION_SET_LICENSES, new RecipePermissionSetLicenses());
        this._recipes.set(RecipeAliases.PROCESS_BUILDERS, new RecipeProcessBuilders());
        this._recipes.set(RecipeAliases.PROFILE_PWD_POLICIES, new RecipeProfilePasswordPolicies());
        this._recipes.set(RecipeAliases.PROFILE_RESTRICTIONS, new RecipeProfileRestrictions());
        this._recipes.set(RecipeAliases.PROFILES, new RecipeProfiles());
        this._recipes.set(RecipeAliases.PUBLIC_GROUPS, new RecipePublicGroups());
        this._recipes.set(RecipeAliases.QUEUES, new RecipeQueues());
        this._recipes.set(RecipeAliases.RECORD_TYPES, new RecipeRecordType());
        this._recipes.set(RecipeAliases.RELEASE_UPDATES, new RecipeReleaseUpdates());
        this._recipes.set(RecipeAliases.REPORTS, new RecipeReports());
        this._recipes.set(RecipeAliases.SCORE_RULES, new RecipeScoreRules());
        this._recipes.set(RecipeAliases.STATIC_RESOURCES, new RecipeStaticResources());
        this._recipes.set(RecipeAliases.USER_ROLES, new RecipeUserRoles());
        this._recipes.set(RecipeAliases.VALIDATION_RULES, new RecipeValidationRules());
        this._recipes.set(RecipeAliases.VISUALFORCE_COMPONENTS, new RecipeVisualForceComponents());
        this._recipes.set(RecipeAliases.VISUALFORCE_PAGES, new RecipeVisualForcePages());
        this._recipes.set(RecipeAliases.SHARING_RULES, new RecipeSharingRules());
        this._recipes.set(RecipeAliases.WEBLINKS, new RecipeWebLinks());
        this._recipes.set(RecipeAliases.WORKFLOWS, new RecipeWorkflows());

        // Recipe collections
        this._recipeCollections.set(RecipeAliases.GLOBAL_VIEW, new RecipeGlobalView());
        this._recipeCollections.set(RecipeAliases.HARDCODED_URLS_VIEW, new RecipeHardcodedURLsView());
    }

    /**
     * @description Prepare a designated recipe (by its alias)
     *   - Step 1. Extract the list of datasets to run that this recipe uses
     *   - Step 2. Run the given datasets and gather the global data retrieved
     *   - Step 3. Combine/mix all the data together
     *   - Step 4. Return the mixture
     * @param {RecipeAliases} alias -String representation of a recipe -- use one of the RECIPE_*_ALIAS constants available in this unit.
     * @param {Map<string, any>} parameters - List of values to pass to the recipe
     * @param {SimpleLoggerIntf} [simpleLogger] - Simple logger for this task (optional)
     * @returns {Promise<DataWithScore | DataWithScore[] | DataMatrixIntf | Map<string, boolean> | DataCollectionStatisticsIntf[]>} Returns the mixture
     * @throws {TypeError}
     * @async
     * @public
     */
    public async prepare(alias: RecipeAliases, parameters: Map<string, unknown>, simpleLogger?: SimpleLoggerIntf): Promise<DataWithScore | DataWithScore[] | DataMatrixIntf | Map<string, boolean> | DataCollectionStatisticsIntf[]> {
        let logger: LoggerIntf | undefined;
        let slogger: SimpleLoggerIntf;
        if (simpleLogger === undefined) {
            logger = this._loggerFactory?.create(`Prepare recipe "${alias}"`, false);
            slogger = logger?.toSimpleLogger();
        } else {
            logger = undefined;
            slogger = simpleLogger;
        }
        try {
            if (this._recipes.has(alias)) {
                return await this._prepareRecipe(alias, parameters, slogger);
            } else if (this._recipeCollections.has(alias)) {
                return await this._prepareRecipeCollection(alias, parameters, slogger);
            } else {
                throw new TypeError(`The given alias (${alias}) does not correspond to a registered recipe.`);
            }
        } catch (error) {
            logger?.hadError(/*error*/);
            throw error;
        } finally {
            logger?.end();
        }
    }

    /**
     * @description Serve the mixture from a designated recipe to a table
     * @param {RecipeAliases} alias -String representation of a recipe
     * @param {DataWithScore | DataWithScore[] | DataMatrixIntf | Map<string, boolean> | DataCollectionStatisticsIntf[]} [mixture] - The mixture
     * @param {SimpleLoggerIntf} [simpleLogger] - Simple logger for this task (optional)
     * @returns {Promise<Table | SfdcObjectAsTable | GlobalViewAsTable | Table[]>} Returns the mixture as a table
     * @throws {TypeError}
     * @async
     * @public
     */
    public async serveToTable(alias: RecipeAliases, mixture: DataWithScore | DataWithScore[] | DataMatrixIntf | Map<string, boolean> | DataCollectionStatisticsIntf[], simpleLogger?: SimpleLoggerIntf): Promise<Table | SfdcObjectAsTable | GlobalViewAsTable | Table[]> {
        let logger: LoggerIntf | undefined;
        let slogger: SimpleLoggerIntf;
        if (simpleLogger === undefined) {
            logger = this._loggerFactory?.create(`Serve to table recipe "${alias}"`, false);
            slogger = logger?.toSimpleLogger();
        } else {
            logger = undefined;
            slogger = simpleLogger;
        }
        const recipe = this._recipes.get(alias) ?? this._recipeCollections.get(alias);
        if (recipe) {
            try {
                // @ts-expect-error: recipe is typed as Recipe<T> from the map, but serveToTable is only on ServedRecipe — caller ensures the alias corresponds to a ServedRecipe
                return await recipe.serveToTable(mixture, slogger);
            } catch (error) {
                // Add some context information to the error
                error.contextInformation = {
                    'Alias': alias ?? '(empty)',
                    'Cause': error?.message ?? '(empty)',
                    'Where': 'RecipeManagerImpl.serveToTable'
                };
                // Log the error
                logger?.hadError(error);
                // Throw the error
                throw error;
            } finally {
                logger?.end();
            }
        } else {
            const error = new TypeError(`The given alias (${alias}) does not correspond to a registered recipe.`);
            logger?.hadError(error);
            logger?.end();
            throw error;
        }
    }

    /**
     * @description Serve the mixture from a designated recipe to go
     * @param {string} alias - String representation of a recipe
     * @param {Table | SfdcObjectAsTable | Table[]} plate - The plate to serve to go
     * @param {SimpleLoggerIntf} [simpleLogger] - Simple logger for this task (optional)
     * @returns {Promise<ExportedTable | ExportedTable[]>} Returns the mixture as to go
     * @throws {TypeError}
     * @async
     * @public
     */
    public async serveToGo(alias: RecipeAliases, plate: Table | SfdcObjectAsTable | Table[], simpleLogger?: SimpleLoggerIntf): Promise<ExportedTable | ExportedTable[]> {
        let logger: LoggerIntf | undefined;
        let slogger: SimpleLoggerIntf;
        if (simpleLogger === undefined) {
            logger = this._loggerFactory?.create(`Serve to go recipe "${alias}"`, false);
            slogger = logger?.toSimpleLogger();
        } else {
            logger = undefined;
            slogger = simpleLogger;
        }
        const recipe = this._recipes.get(alias) ?? this._recipeCollections.get(alias);
        if (recipe) {
            try {
                // @ts-expect-error: recipe is typed as Recipe<T> from the map, but serveToGo is only on ServedRecipe — caller ensures the alias corresponds to a ServedRecipe
                return await recipe.serveToGo(plate, slogger);
            } catch (error) {
                // Add some context information to the error
                error.contextInformation = {
                    'Alias': alias ?? '(empty)',
                    'Cause': error?.message ?? '(empty)',
                    'Where': 'RecipeManagerImpl.serveToGo'
                };
                // Log the error
                logger?.hadError(error);
                // Throw the error
                throw error;
            } finally {
                logger?.end();
            }
        } else {
            const error = new TypeError(`The given alias (${alias}) does not correspond to a registered recipe.`);
            logger?.hadError(error);
            logger?.end();
            throw error;
        }
    }

    /**
     * @description Cleans a designated recipe (by its alias) and the corresponding datasets.
     * @param {RecipeAliases} alias -String representation of a recipe -- use one of the RECIPE_*_ALIAS constants available in this unit.
     * @param {Map<string, any>} [parameters] - List of values to pass to the recipe
     * @throws {TypeError}
     * @public
     */
    public clean(alias: RecipeAliases, parameters: Map<string, unknown>) {
        const logger = this._loggerFactory?.create(`Clean recipe "${alias}"`, false);
        try {
            if (this._recipes.has(alias)) {
                this._cleanRecipe(alias, parameters, logger?.toSimpleLogger());
            } else if (this._recipeCollections.has(alias)) {
                this._cleanRecipeCollection(alias, parameters, logger?.toSimpleLogger());
            } else {
                throw new TypeError(`The given alias (${alias}) does not correspond to a registered recipe.`);
            }
        } catch (error) {
            // Add some context information to the error
            error.contextInformation = {
                'Alias': alias ?? '(empty)',
                'Cause': error?.message ?? '(empty)',
                'Where': 'RecipeManagerImpl.clean'
            };
            // Log the error
            logger?.hadError(error);
            // Throw the error
            throw error;
        } finally {
            logger?.end();
        }
    }

    /**
     * @description Returns the cache stamp for a designated recipe (by its alias)
     * @param {RecipeAliases} alias -String representation of a recipe
     * @param {Map<string, any>} [parameters] - List of values to pass to the recipe
     * @returns {Promise<string>} Returns the cache stamp
     * @public
     */
    public cachestamp(alias: RecipeAliases, parameters: Map<string, unknown>): string {
        if (this._recipes.has(alias)) {
            const recipe = this._recipes.get(alias);
            let cachestamp = '';
            recipe?.mixDependencies().forEach((p) => {
                cachestamp += `${p}:${JSON.stringify(parameters.get(p)) ?? ''},`;
            });
            return `{${cachestamp}}`;
        } else if (this._recipeCollections.has(alias)) {
            const recipeCollection = this._recipeCollections.get(alias);
            let cachestamp = '';
            recipeCollection?.ingredientsDependencies().forEach((p) => {
                cachestamp += `${p}:${JSON.stringify(parameters.get(p)) ?? ''},`;
            });
            return `{${cachestamp}}`;
        } else {
            throw new TypeError(`The given alias (${alias}) does not correspond to a registered recipe.`);
        }
    }

    /**
     * @description Runs a designated recipe (by its alias)
     *   - Step 1. Extract the list of datasets to run that this recipe uses
     *   - Step 2. Run the given datasets and gather the global data retrieved
     *   - Step 3. Transform the retrieved data and return the final result as a Map
     * @param {RecipeAliases} alias -String representation of a recipe -- use one of the RECIPE_*_ALIAS constants available in this unit.
     * @param {Map<string, any>} parameters List of values to pass to the recipe
     * @param {SimpleLoggerIntf} logger Simple logger for this task
     * @param {SimpleLoggerIntf} [datasetsParentLogger] - When provided, dataset progress is routed through this logger rather than opening individual dataset sections. Pass the recipe's own logger here when running inside a collection.
     * @returns {Promise<DataWithScore | DataWithScore[] | DataMatrixIntf | Map<string, boolean>>} Returns the value from the recipe or undefined if something bad happens
     * @throws {TypeError}
     * @async
     */
    private async _prepareRecipe(alias: RecipeAliases, parameters: Map<string, unknown>, logger: SimpleLoggerIntf, datasetsParentLogger?: SimpleLoggerIntf): Promise<DataWithScore | DataWithScore[] | DataMatrixIntf | Map<string, boolean>> {

        const recipe = this._recipes.get(alias);
        if (recipe === undefined) {
            throw new TypeError(`The recipe with alias: ${alias} was not found.`)
        }

        // -------------------
        // STEP 1. Extract
        // -------------------
        logger?.log(`How many datasets does this recipe have?`);
        let datasets: Array<string | DatasetRunInformation>;
        try {
            datasets = recipe.ingredients(logger, parameters);
        } catch (error) {
            // Add some context information to the error
            error.contextInformation = {
                'Alias': alias ?? '(empty)',
                'Cause': error?.message ?? '(empty)',
                'Where': 'RecipeManagerImpl._prepareRecipe'
            };
            // Throw the error
            throw error;
        }
        logger?.log(`This recipe has ${datasets?.length} ${datasets?.length>1?'datasets':'dataset'}: ${datasets.map((d) => d instanceof DatasetRunInformation ? d.alias : d ).join(', ')}...`);

        // -------------------
        // STEP 2. Run
        // -------------------
        let data: Map<string, unknown>;
        try {
            data = await this._datasetManager.run(datasets, datasetsParentLogger);
        } catch(error) {
            // Add some context information to the error
            error.contextInformation = {
                'Alias': alias ?? '(empty)',
                'Cause': error?.message ?? '(empty)',
                'Where': 'RecipeManagerImpl._prepareRecipe'
            };
            // Throw the error
            throw error;
        }
        logger?.log(`Dataset information successfully retrieved.`);

        // -------------------
        // STEP 3. Transform
        // -------------------
        logger?.log(`Transforming all retrieved information...`);
        let finalData: DataWithScore | DataWithScore[] | DataMatrixIntf | Map<string, boolean>;
        try {
            finalData = await recipe.mix(data, logger, parameters) as DataWithScore | DataWithScore[] | DataMatrixIntf | Map<string, boolean>;
        } catch(error) {
            // Add some context information to the error
            error.contextInformation = {
                'Alias': alias ?? '(empty)',
                'Cause': error?.message ?? '(empty)',
                'Where': 'RecipeManagerImpl._prepareRecipe'
            };
            // Throw the error
            throw error;
        }
        logger?.log(`Transformation successfully completed.`);
        
        // Return value
        return finalData;
    }

    /**
     * @param {RecipeAliases} alias -String representation of a recipe -- use one of the RECIPE_*_ALIAS constants available in this unit.
     * @param {Map<string, any>} [parameters] - List of values to pass to the recipe
     * @returns {Promise<DataCollectionStatisticsIntf[]>} Returns the value from the recipe collection or undefined if something bad happens.
     * @param {SimpleLoggerIntf} logger Simple logger for this task
     * @throws {TypeError}
     * @async
     */
    private async _prepareRecipeCollection(alias: RecipeAliases, parameters: Map<string, unknown>, logger: SimpleLoggerIntf): Promise<DataCollectionStatisticsIntf[]> {

        const recipeCollection = this._recipeCollections.get(alias);
        if (recipeCollection === undefined) {
            throw new TypeError(`The recipe collection with alias: ${alias} was not found.`)
        }

        // -------------------
        // STEP 1. Extract recipes in the collection
        // -------------------
        logger?.log(`How many recipes does this collection have?`);
        let recipes: RecipeAliases[];
        try {
            recipes = recipeCollection.ingredients(logger, parameters);
        } catch(error) {
            // Add some context information to the error
            error.contextInformation = {
                'Alias': alias ?? '(empty)',
                'Cause': error?.message ?? '(empty)',
                'Where': 'RecipeManagerImpl._prepareRecipeCollection'
            };
            // Throw the error
            throw error;
        }

        // -------------------
        // STEP 2. Run the recipes in the collection
        // -------------------
        const data: Map<RecipeAliases, DataWithScore[]> = new Map();
        const recipesInQueue: Set<RecipeAliases> = new Set(recipes);
        const recipesInProgress: Set<RecipeAliases> = new Set();
        const recipesSuccesfull: Set<RecipeAliases> = new Set();
        const recipesInError: Map<RecipeAliases, Error> = new Map();
        const logProgress = () => {
            logger?.log(`This recipe collection has ${recipes?.length} ${recipes?.length>1?'recipes':'recipe'}: 
                🔜 In Queue: ${recipesInQueue.size > 0 ? Array.from(recipesInQueue).join(', ') : '(empty)'}
                🏃‍♀️‍➡️ In Progress: ${recipesInProgress.size > 0 ? Array.from(recipesInProgress).join(', ') : '(empty)'}
                ✅ Successfully Done: ${recipesSuccesfull.size > 0 ?Array.from(recipesSuccesfull).join(', ') : '(empty)'}
                ❌ Done with Errors: ${recipesInError.size > 0 ?Array.from(recipesInError.keys()).join(', ') : '(empty)'}`);
        }
        try {
            logProgress();
            await SmallProcessor.forEach(recipes, async (recipe: RecipeAliases) => {
                recipesInQueue.delete(recipe);
                recipesInProgress.add(recipe);
                logProgress();
                const recipeLogger = this._loggerFactory?.create(`Prepare the recipe "${recipe}" part of the collection "${alias}"`, true);
                const slogger = recipeLogger?.toSimpleLogger();
                try {
                    // Pass slogger as datasetsParentLogger so dataset progress appears as messages
                    // under this recipe's section rather than opening individual dataset sections.
                    const recipeData = await this._prepareRecipe(recipe, parameters, slogger, slogger);
                    if (recipeData && Array.isArray(recipeData)) {
                        data.set(recipe, recipeData);
                    } else if (recipeData) {
                        throw new TypeError(`The recipe "${recipe}" did not return an array of data as expected (type was ${typeof recipeData} and value was ${JSON.stringify(recipeData)}).`);
                    } else {
                        throw new TypeError(`The recipe "${recipe}" did not return an array of data as expected (null or undefined value).`);
                    }
                    recipesSuccesfull.add(recipe);
                } catch (error) {
                    recipeLogger?.hadError(error);
                    // We don't want to block the other iteration so we store the error
                    recipesInError.set(recipe, error);
                } finally {
                    recipesInProgress.delete(recipe);
                    recipeLogger?.end();
                    logProgress();
                }
            });
        } catch (error) {
            // Add some context information to the error
            error.contextInformation = {
                'Alias': alias ?? '(empty)',
                'Cause': error?.message ?? '(empty)',
                'Where': 'RecipeManagerImpl._prepareRecipeCollection'
            };
            // Throw the error
            throw error;
        }
        logger?.log(`All dataset information successfully retrieved from recipes.`);

        // -------------------
        // STEP 3. Transform the recipe collection finally
        // -------------------
        logger?.log(`Transforming all retrieved information from recipes...`);
        // Note: if listRules is empty it means we want ALL the rules
        const listRules = recipeCollection.filterByScoreRules(logger, parameters);
        const listRuleIds = Array.from(listRules.map((rule) => rule.id));
        const isRuleFilterOn = listRules?.length > 0 || false;
        const finalData: DataCollectionStatisticsIntf[] = [];
        try {
            // Add the successful recipes and their stats in the final list
            await InfiniteProcessor.forEach(data, (records: DataWithScore[], recipe: RecipeAliases) => {
                // We get only the bad records (with score > 0)
                // Potentially we can be asked to filter records on certain rules only (see `listRules`)
                //   In this scenario, bad records are filtered and their badReasonIds as well
                const onlyBadRecords = records?.filter((r) => {
                    if (r.score && r.score > 0) {
                        if (isRuleFilterOn === true) {
                            return r.badReasonIds?.some((id) => listRuleIds.includes(id)) ?? false;
                        } else {
                            return true;
                        }
                    } else {
                        return false;
                    }
                })?.sort((a, b) => { // sort by sore to have the biggest first
                    return a.score > b.score ? -1 : 1; 
                });
                const countOfBadRecordsPerRuleId = new Map<number, number>();
                const allBadValues = new Set<string>();
                const badItems = new Map<string, { data: DataWithScore, badValues: string[]}>();
                onlyBadRecords?.forEach((d) => {  // for each bad record...
                    let badValuesForThisRecord: Set<string> | undefined;
                    d.badReasonIds.filter(id => { // only for the badReason that are part of the rules we want
                        return isRuleFilterOn === true ? listRuleIds.includes(id) : true;
                    }).forEach(id => { 
                        // add the count of bad records per rule
                        countOfBadRecordsPerRuleId.set(id, (countOfBadRecordsPerRuleId.get(id) ?? 0) + 1);
                        // add the bad values in a set
                        const rule = SecretSauce.GetScoreRule(id);
                        if (rule && rule.badField) {
                            const badValue = d[rule.badField];
                            // add the bad value to the global list of bad values (only distinct values using Set)
                            allBadValues.add(badValue as string);
                            // add the bad value to the list specific to this record (only distinct values using Set)
                            if (badValuesForThisRecord === undefined) {
                                badValuesForThisRecord = new Set();
                            }
                            badValuesForThisRecord.add(badValue as string);
                        }
                    });
                    // add a reference to this item and the bad value to the set of bad values
                    if (badValuesForThisRecord !== undefined) {
                        badItems.set(d.id, { data: d, badValues: Array.from(badValuesForThisRecord) });
                    }
                });
                const listRulesFound = Array.from(countOfBadRecordsPerRuleId.keys()).map((ruleId) => SecretSauce.GetScoreRule(ruleId));
                finalData.push(new DataCollectionStatisticsOK(
                    /* recipeAlias: string */ recipe,
                    /* recipeTitle: string */ this._recipes.get(recipe)?.title ?? recipe,
                    /* countAll: number */ (records?.length ?? 0),
                    /* countBad: number */ (onlyBadRecords?.length ?? 0), 
                    /* countBadByRule: {ruleId;ruleName;count}[] */ listRulesFound.map((rule) => { 
                        return {
                            ruleId: rule.id,
                            ruleName: rule.description,
                            count: countOfBadRecordsPerRuleId.get(rule.id) ?? 0
                        };
                    })?.sort((a, b) => { // sort by count to have the biggest first
                        return a.count > b.count ? -1 : 1; 
                    }),
                    /* distinctBadValues: any[] */ Array.from(allBadValues), 
                    /* badItems: DataWithScore[] */ Array.from(badItems.values()),
                    /* allData: DataWithScore[] */ records
                ));
            });

            // Add the recipes in error in the final list
            recipesInError.forEach((lastError, recipe) => {
                finalData.push(new DataCollectionStatisticsWithError(
                    recipe,
                    this._recipes.get(recipe)?.title ?? recipe,
                    lastError?.message || 'Unknown error'
                ));
            });

            // Finally we order 
            // The KO first (aka hasError = true) 
            // Then for the stats without Issues, by bad counts desc
            finalData.sort((a, b) => {
                // if a has error but b has not, a is before b (-1)
                // if a and b have errors, a is before b (-1)
                if (a.hadError === true) return -1;
                // if a has more count bad than b, a is before b (-1)
                // if a has less count bad than b, a is after b (1)
                return (a.countBad > b.countBad) ? -1 : 1;
            })

        } catch(error) {
            // Add some context information to the error
            error.contextInformation = {
                'Alias': alias ?? '(empty)',
                'Cause': error?.message ?? '(empty)',
                'Where': 'RecipeManagerImpl._prepareRecipeCollection'
            };
            // Throw the error
            throw error;
        }
        logger?.log(`Transformation successfully completed.`);

        // Return value
        return finalData;
    }

    /**
     * @description Cleans a designated recipe (by its alias) and the corresponding datasets.
     *    - Step 1. Extract the list of datasets to clean that this recipe uses
     *    - Step 2. Clean the given datasets
     * @param {RecipeAliases} alias -String representation of a recipe -- use one of the RECIPE_*_ALIAS constants available in this unit.
     * @param {Map<string, any>} [parameters] List of values to pass to the recipe
     * @param {SimpleLoggerIntf} logger Simple logger for this task
     * @throws {TypeError}
     * @public
     */
    private _cleanRecipe(alias: RecipeAliases, parameters: Map<string, unknown>, logger: SimpleLoggerIntf) {

        const recipe = this._recipes.get(alias);
        if (recipe === undefined) {
            throw new TypeError(`The recipe with alias: ${alias} was not found.`);
        }

        // -------------------
        // STEP 1. Extract
        // -------------------
        logger?.log(`How many datasets does this recipe have?`);
        let datasets: Array<string | DatasetRunInformation>;
        try {
            datasets = recipe.ingredients(logger, parameters);
        } catch(error) {
            // Add some context information to the error
            error.contextInformation = {
                'Alias': alias ?? '(empty)',
                'Cause': error?.message ?? '(empty)',
                'Where': 'RecipeManagerImpl._cleanRecipe'
            };
            // Throw the error
            throw error;
        }
        logger?.log(`This recipe has ${datasets?.length} ${datasets?.length>1?'datasets':'dataset'}: ${datasets.map((d) => d instanceof DatasetRunInformation ? d.alias : d ).join(', ')}...`);

        // -------------------
        // STEP 2. Clean
        // -------------------
        logger?.log(`Cleaning all datasets...`);
        try {
            this._datasetManager.clean(datasets);
        } catch(error) {
            // Add some context information to the error
            error.contextInformation = {
                'Alias': alias ?? '(empty)',
                'Cause': error?.message ?? '(empty)',
                'Where': 'RecipeManagerImpl._cleanRecipe'
            };
            // Throw the error
            throw error;
        }
        logger?.log(`Datasets successfully cleaned.`);
    }

    /**
     * @param {RecipeAliases} alias -String representation of a recipe -- use one of the RECIPE_*_ALIAS constants available in this unit.
     * @param {Map<string, any>} [parameters] List of values to pass to the recipe
     * @param {SimpleLoggerIntf} logger Simple logger for this task
     * @throws {TypeError}
     * @public
     */
    private _cleanRecipeCollection(alias: RecipeAliases, parameters: Map<string, unknown>, logger: SimpleLoggerIntf) {

        const recipeCollection = this._recipeCollections.get(alias);
        if (recipeCollection === undefined) {
            throw new TypeError(`The recipe collection with alias: ${alias} was not found.`);
        }

        // -------------------
        // STEP 1. Extract
        // -------------------
        logger?.log(`How many recipes does this collection have?`);
        let recipes: RecipeAliases[];
        try {
            recipes = recipeCollection.ingredients(logger, parameters);
        } catch(error) {
            // Add some context information to the error
            error.contextInformation = {
                'Alias': alias ?? '(empty)',
                'Cause': error?.message ?? '(empty)',
                'Where': 'RecipeManagerImpl._cleanRecipeCollection'
            };
            // Throw the error
            throw error;
        }
        logger?.log(`This recipe collection has ${recipes?.length} ${recipes?.length>1?'recipes':'recipe'}: ${recipes.join(', ')}...`);

        // -------------------
        // STEP 2. Clean
        // -------------------
        logger?.log(`Cleaning all datasets of these recipes...`);
        try {
            recipes.forEach((recipe) => { this._cleanRecipe(recipe, parameters, logger); });
        } catch(error) {
            // Add some context information to the error
            error.contextInformation = {
                'Alias': alias ?? '(empty)',
                'Cause': error?.message ?? '(empty)',
                'Where': 'RecipeManagerImpl._cleanRecipeCollection'
            };
            // Throw the error
            throw error;
        }
        logger?.log(`Datasets for these recipes successfully cleaned.`);
    }

    /**
     * @description List all available recipe titles
     * @returns {Map<RecipeAliases, string>} Returns the map of all available recipe titles
     * @public
     */
    public listAllTitles(): Map<RecipeAliases, string> {
        const titles = new Map();;
        [ this._recipes, this._recipeCollections ].forEach((map) => map.forEach((recipe, alias) => titles.set(alias, recipe.title)));
        return titles;
    }

}