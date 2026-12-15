import { ServedRecipe } from 'src/api/core/recipe/orgcheck-api-recipe';
import { Table } from 'src/ui/table/orgcheck-ui-table';
import { ExportedTable } from 'src/ui/exporter/orgcheck-ui-exporter';
import { TableFactory } from 'src/ui/table/orgcheck-ui-table-factory';
import { MediumProcessor } from 'src/api/core/orgcheck-api-processor';
import { SimpleLoggerIntf } from 'src/api/core/logger/orgcheck-api-logger';
import { DatasetRunInformation } from 'src/api/core/dataset/orgcheck-api-dataset-runinformation';
import { DatasetAliases } from 'src/api/core/dataset/orgcheck-api-datasets-aliases';
import { SfdcObject }from 'src/api/data/orgcheck-api-data-object';
import { SfdcPageLayout }from 'src/api/data/orgcheck-api-data-pagelayout';
import { SfdcObjectType }from 'src/api/data/orgcheck-api-data-objecttype';
import { OrgCheckGlobalParameter } from 'src/api/core/orgcheck-api-globalparameter';
import { PageLayoutsTableDefinition } from 'src/ui/table/definitions/orgcheck-ui-tabledef-pagelayouts';

export class RecipePageLayouts implements ServedRecipe<SfdcPageLayout[], Table> {

    /**
     * @description Title of this recipe
     * @type {string}
     * @public
     */
    public readonly title: string = '🏓 Page Layouts';

    /**
     * @description List all ingredients (aka dataset aliases or datasetRunInfos) that Org Check will use in this recipe
     * @returns {Array<string | DatasetRunInformation>} The ingredients to use in this recipe
     * @public
     */
    public ingredients(): Array<string | DatasetRunInformation> {
        return [
            DatasetAliases.PAGELAYOUTS,
            DatasetAliases.OBJECTTYPES, 
            DatasetAliases.OBJECTS
        ];
    }

    /**
     * @description List the parameters that this mix depends on on
     * @returns {string[]} List of parameters that this mix dependes on
     * @public
     */
    public mixDependencies(): string[] {
        return [OrgCheckGlobalParameter.PACKAGE_NAME, OrgCheckGlobalParameter.SOBJECT_TYPE_NAME, OrgCheckGlobalParameter.SOBJECT_NAME];
    }

    /**
     * @description mix the ingredients all together and return the result
     * @param {Map<string, any>} ingredients - Records or information grouped by their alias in a Map
     * @param {SimpleLoggerIntf} _logger - Logger
     * @param {Map<string, any>} [parameters] - List of optional argument to pass
     * @returns {Promise<SfdcPageLayout[]>} Returns the mixture
     * @async
     * @public
     */
    public async mix(ingredients: Map<string, unknown>, _logger: SimpleLoggerIntf, parameters: Map<string, string>): Promise<SfdcPageLayout[]> {

        // Get data and parameters
        const pageLayouts = ingredients.get(DatasetAliases.PAGELAYOUTS) as Map<string, SfdcPageLayout>;
        const types = ingredients.get(DatasetAliases.OBJECTTYPES) as Map<string, SfdcObjectType>;
        const objects = ingredients.get(DatasetAliases.OBJECTS) as Map<string, SfdcObject>;
        const namespace = OrgCheckGlobalParameter.getPackageName(parameters);
        const objecttype = OrgCheckGlobalParameter.getSObjectTypeName(parameters);
        const object = OrgCheckGlobalParameter.getSObjectName(parameters);

        // Checking data
        if (!types) throw new Error(`RecipePageLayouts: Data from 🔖 dataset 'OBJECTTYPES' was undefined.`);
        if (!objects) throw new Error(`RecipePageLayouts: Data from 🔖 dataset 'OBJECTS' was undefined.`);
        if (!pageLayouts) throw new Error(`RecipePageLayouts: Data from 🔖 dataset 'PAGELAYOUTS' was undefined.`);

        // Augment and filter data
        const array: SfdcPageLayout[] = [];
        await MediumProcessor.forEach(pageLayouts, async (pageLayout: SfdcPageLayout) => {
            // Augment data
            const objectRef = objects.get(pageLayout.objectId);
            if (objectRef) {
                if (objectRef.typeRef === undefined) {
                    const typeObjectRef = types.get(objectRef.typeId);
                    if (typeObjectRef) {
                        objectRef.typeRef = typeObjectRef;
                    }
                }
                pageLayout.objectRef = objectRef;
            }
            // Filter data
            if ((namespace === OrgCheckGlobalParameter.ALL_VALUES || pageLayout.package === namespace) &&
                (objecttype === OrgCheckGlobalParameter.ALL_VALUES || pageLayout.objectRef?.typeRef?.id === objecttype) &&
                (object === OrgCheckGlobalParameter.ALL_VALUES || pageLayout.objectRef?.apiname === object)) {
                array.push(pageLayout);
            }
        });

        // Return data
        return array;
    }

    /**
     * @description Process the mixed data into a table format
     * @param {SfdcPageLayout[]} mixture - Mixed data to be served to a table
     * @returns {Promise<Table>} The processed view
     * @async
     * @public
     */
    public async serveToTable(mixture: SfdcPageLayout[]): Promise<Table> {
        return TableFactory.create(this.title, new PageLayoutsTableDefinition(), mixture);
    }

    /**
     * @description We put your plate in a doggy bag
     * @param {Table} plate - Plate which was on the table
     * @returns {Promise<ExportedTable>} Meal in a doggy bag, ready to take back home!
     * @async
     * @public
     */
    public async serveToGo(plate: Table): Promise<ExportedTable> {
        return TableFactory.export(plate);
    }
}