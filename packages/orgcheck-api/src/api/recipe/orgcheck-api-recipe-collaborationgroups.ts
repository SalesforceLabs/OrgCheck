import { ServedRecipe } from 'src/api/core/recipe/orgcheck-api-recipe';
import { Table } from 'src/ui/table/orgcheck-ui-table';
import { ExportedTable } from 'src/ui/exporter/orgcheck-ui-exporter';
import { TableFactory } from 'src/ui/table/orgcheck-ui-table-factory';
import { DatasetRunInformation } from 'src/api/core/dataset/orgcheck-api-dataset-runinformation';
import { DatasetAliases } from 'src/api/core/dataset/orgcheck-api-datasets-aliases';
import { SfdcCollaborationGroup }from 'src/api/data/orgcheck-api-data-collaborationgroup';
import { ChatterGroupsTableDefinition } from 'src/ui/table/definitions/orgcheck-ui-tabledef-chattergroups';

export class RecipeCollaborationGroups implements ServedRecipe<SfdcCollaborationGroup[], Table> {

    /**
     * @description Title of this recipe
     * @type {string}
     * @public
     */
    public readonly title: string = '🦙 Chatter Groups';

    /**
     * @description List all ingredients (aka dataset aliases or datasetRunInfos) that Org Check will use in this recipe
     * @returns {Array<string | DatasetRunInformation>} The ingredients to use in this recipe
     * @public
     */
    public ingredients(): Array<string | DatasetRunInformation> {
        return [
            DatasetAliases.COLLABORATIONGROUPS
        ];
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
     * @returns {Promise<SfdcCollaborationGroup[]>} Returns the mixture
     * @async
     * @public
     */
    public async mix(ingredients: Map<string, unknown>): Promise<SfdcCollaborationGroup[]> {

        // Get data
        const groups = ingredients.get(DatasetAliases.COLLABORATIONGROUPS) as Map<string, SfdcCollaborationGroup>;

        // Checking data
        if (!groups) throw new Error(`RecipeCollaborationGroups: Data from 🔖 dataset 'COLLABORATIONGROUPS' was undefined.`);

        // Return data
        return [... groups.values()];
    }

    /**
     * @description Process the mixed data into a table format
     * @param {SfdcCollaborationGroup[]} mixture - Mixed data to be served to a table
     * @returns {Promise<Table>} The processed view
     * @async
     * @public
     */
    public async serveToTable(mixture: SfdcCollaborationGroup[]): Promise<Table> {
        return TableFactory.create(this.title, new ChatterGroupsTableDefinition(), mixture);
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