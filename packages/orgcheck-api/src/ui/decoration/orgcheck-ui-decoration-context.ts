import { DecorationWhereToGetTextData, DecorationWhereToGetScoreData, DecorationWhereToGetLinkData, DecorationWhereToGetObjectData,
    DecorationWhereToGetTextsData, DecorationWhereToGetLinksData, DecorationWhereToGetObjectsData } from 'src/ui/decoration/orgcheck-ui-decoration-wheretogetdata';
import { DecorationModifier } from 'src/ui/decoration/orgcheck-ui-decoration-modifier';
import { DecorationType } from 'src/ui/decoration/orgcheck-ui-decoration-type';

export interface DecorationContext {

    /** 
     * @description Label of the data to decorate
     * @type {string}
     */ 
    label: string;

    /** 
     * @description Type of the data to decorate
     * @type {DecorationType}
     */ 
    type: DecorationType;

    /**
     * @description Optional definition on how to retrieve the data to decorate (from an object, a list of objects, etc.)
     * @type {DecorationWhereToGetTextData | DecorationWhereToGetScoreData | DecorationWhereToGetLinkData | DecorationWhereToGetObjectData | DecorationWhereToGetTextsData | DecorationWhereToGetLinksData | DecorationWhereToGetObjectsData}
     */
    data?: DecorationWhereToGetTextData | DecorationWhereToGetScoreData | DecorationWhereToGetLinkData | DecorationWhereToGetObjectData | DecorationWhereToGetTextsData | DecorationWhereToGetLinksData | DecorationWhereToGetObjectsData;

    /** 
     * @description Optional modifier around the data to decorate
     * @type {DecorationModifier}
     */
    modifier?: DecorationModifier;
}