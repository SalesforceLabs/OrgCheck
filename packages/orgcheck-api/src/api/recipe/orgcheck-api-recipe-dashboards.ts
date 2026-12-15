import { ServedRecipe } from 'src/api/core/recipe/orgcheck-api-recipe';
import { Table } from 'src/ui/table/orgcheck-ui-table';
import { ExportedTable } from 'src/ui/exporter/orgcheck-ui-exporter';
import { TableFactory } from 'src/ui/table/orgcheck-ui-table-factory';
import { MediumProcessor } from 'src/api/core/orgcheck-api-processor';
import { DatasetRunInformation } from 'src/api/core/dataset/orgcheck-api-dataset-runinformation';
import { DatasetAliases } from 'src/api/core/dataset/orgcheck-api-datasets-aliases';
import { SfdcUser }from 'src/api/data/orgcheck-api-data-user';
import { SfdcDashboard }from 'src/api/data/orgcheck-api-data-dashboard';
import { DashboardsTableDefinition } from 'src/ui/table/definitions/orgcheck-ui-tabledef-dashboards';

export class RecipeDashboards implements ServedRecipe<SfdcDashboard[], Table> {

    /**
     * @description Title of this recipe
     * @type {string}
     * @public
     */
    public readonly title: string = '🌲 Dashboards';

    /**
     * @description List all ingredients (aka dataset aliases or datasetRunInfos) that Org Check will use in this recipe
     * @returns {Array<string | DatasetRunInformation>} The ingredients to use in this recipe
     * @public
     */
    public ingredients(): Array<string | DatasetRunInformation> {
        return [DatasetAliases.INTERNALACTIVEUSERS, DatasetAliases.DASHBOARDS];
    }

    /**
     * @description List the parameters that this mix depends on on
     * @returns {string[]} List of parameters that this mix dependes on
     * @public
     */
    public mixDependencies(): string[] {
        return [];
    }

    /**
     * @description mix the ingredients all together and return the result
     * @param {Map<string, any>} ingredients - Records or information grouped by their alias in a Map
     * @param {SimpleLoggerIntf} _logger - Logger
     * @returns {Promise<SfdcDashboard[]>} Returns the mixture
     * @async
     * @public
     */
    public async mix(ingredients: Map<string, unknown>): Promise<SfdcDashboard[]> {

        // Get data
        const dashboards = ingredients.get(DatasetAliases.DASHBOARDS) as Map<string, SfdcDashboard>;
        const users = ingredients.get(DatasetAliases.INTERNALACTIVEUSERS) as Map<string, SfdcUser>;

        // Checking data
        if (!dashboards) throw new Error(`RecipeDashboards: Data from 🔖 dataset 'DASHBOARDS' was undefined.`);
        if (!users) throw new Error(`RecipeDashboards: Data from 🔖 dataset 'INTERNALACTIVEUSERS' was undefined.`);

        // Augment data
        await MediumProcessor.forEach(dashboards, async (dashboard: SfdcDashboard) => {
            const createdByRef = users.get(dashboard.createdById);
            if (createdByRef) {
                dashboard.createdByRef = createdByRef;
            }
        });

        // Return data
        return [... dashboards.values()];
    }

    /**
     * @description Process the mixed data into a table format
     * @param {SfdcDashboard[]} mixture - Mixed data to be served to a table
     * @returns {Promise<Table>} The processed view
     * @async
     * @public
     */
    public async serveToTable(mixture: SfdcDashboard[]): Promise<Table> {
        return TableFactory.create(this.title, new DashboardsTableDefinition(), mixture);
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