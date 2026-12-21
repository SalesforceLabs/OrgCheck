import ExtendedDatatable from '@/components/orgcheck/ExtendedDatatable';
import ExportButton from '@/components/orgcheck/ExportButton';
import { FormBooleanToggle } from '@/components/orgcheck/BooleanToggle';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useOrgCheck } from '@/context/OrgCheckContext';
import { usePageLoader } from '@/hooks/usePageLoader';
import { allPages, type NavPage } from '@/lib/navigation';
import type { ExportedTable, Form, SfdcObjectAsTable, Table } from '@/lib/orgcheck-bootstrap';
import { asBoolean, asNumber, asString } from '@/lib/table-types';

const PAGE: NavPage = allPages().find(page => page.key === '06') as NavPage;

type NestedTable = { hasData?: boolean; nbAllRows?: number } & Table;

function getFormFieldValue(form: Form | undefined, propertyName: string): unknown {
  if (!form?.definition?.fields || !form.data) return undefined;
  const index = form.definition.fields.findIndex(
    field => (field.data as { value?: string } | undefined)?.value === propertyName
  );
  if (index < 0) return undefined;
  return form.data[index]?.decoration ?? form.data[index]?.data;
}

export default function ObjectDescription() {
  usePageLoader(PAGE);
  const { isObjectSpecified, tableData, exportData, exportBasenames, showScore } =
    useOrgCheck();
  const object = tableData.object as SfdcObjectAsTable | undefined;

  if (!isObjectSpecified) {
    return (
      <p className="slds-text-body_regular">
        There is no specific object set in the global filter above.
        <br />
        <br />
        Please set the <b>SObject</b> value in the global filter and hit the apply
        button to see something here.
        <br />
        <br />
        Thank you!
      </p>
    );
  }

  if (!object) return <p className="slds-text-body_regular">Loading object documentation...</p>;

  const generalInformation = object.generalInformation;
  const label = asString(getFormFieldValue(generalInformation, 'label'));
  const apiname = asString(getFormFieldValue(generalInformation, 'apiname'));

  const sections: { id: string; title: string; table?: NestedTable }[] = [
    { id: 'apexTriggers', title: '🧨 Apex Triggers', table: object.apexTriggers as NestedTable },
    { id: 'workflowRules', title: '🚗 Workflows Rules', table: object.workflowRules as NestedTable },
    { id: 'fieldSets', title: 'Field Sets', table: object.fieldSets as NestedTable },
    { id: 'layouts', title: '🏓 Page Layouts', table: object.layouts as NestedTable },
    { id: 'flexiPages', title: '🎂 Lightning Pages', table: object.flexiPages as NestedTable },
    { id: 'limits', title: 'Limits', table: object.limits as NestedTable },
    { id: 'validationRules', title: '🎾 Validation Rules', table: object.validationRules as NestedTable },
    { id: 'webLinks', title: '🏑 Web Links', table: object.webLinks as NestedTable },
    { id: 'customFields', title: '🏈 Custom Fields', table: object.customFields as NestedTable },
    { id: 'standardFields', title: 'Standard Fields', table: object.standardFields as NestedTable },
    { id: 'recordTypes', title: '🏏 Record Types', table: object.recordTypes as NestedTable },
    { id: 'relationships', title: 'Relationships', table: object.relationships as NestedTable },
  ];

  return (
    <div className="space-y-6">
      <div className="slds-grid slds-grid_align-spread slds-grid_vertical-align-center">
        <h2 className="slds-text-heading_large">
          {label} ({apiname})
        </h2>
        <ExportButton
          source={exportData.object as ExportedTable | ExportedTable[]}
          basename={exportBasenames.object}
        />
      </div>
      <nav className="slds-text-body_small">
        {
          sections
            .filter(section => section.table?.hasData)
            .map((section, index) => (
          <span key={section.id}>
            {index > 0 ? ' | ' : null}
            <a href={`#${section.id}`}>{section.title} ({section.table?.nbAllRows})</a>
          </span>
        ))}
      </nav>
      <h3 className="slds-text-heading_medium">
        {generalInformation?.name || 'General information'}
      </h3>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {generalInformation?.definition?.fields?.map((field, index) => {
          const decorated = generalInformation.data?.[index];
          if (!decorated) return null;
          const hasDecoration = decorated.decoration !== undefined && decorated.decoration !== null;
          if (!hasDecoration && decorated.typeofboolean) {
            return (
              <FormBooleanToggle
                key={`${field.label}-${index}`}
                label={field.label}
                checked={asBoolean(decorated.data)}
                readOnly
              />
            );
          }
          if (!hasDecoration && decorated.typeofdatetime) {
            return (
              <ReadOnlyField
                key={`${field.label}-${index}`}
                label={field.label}
                value={formatDate(decorated.data)}
              />
            );
          }
          if (!hasDecoration && decorated.typeofnumeric) {
            const num = asNumber(decorated.data);
            return (
              <ReadOnlyField
                key={`${field.label}-${index}`}
                label={field.label}
                value={num === undefined ? '' : new Intl.NumberFormat().format(num)}
              />
            );
          }
          return (
            <ReadOnlyField
              key={`${field.label}-${index}`}
              label={field.label}
              value={asString(hasDecoration ? decorated.decoration : decorated.data)}
            />
          );
        })}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
      </div>
      {sections
        .filter(section => section.table?.hasData)
        .map(section => (
          <section key={section.id} id={section.id} className="space-y-2">
            <h3 className="slds-text-heading_medium">{section.title}</h3>
            <ExtendedDatatable
              table={section.table}
              dontUseAllSpace
              showSearch
              showStatistics
              isInfiniteScrolling
              infiniteScrollingInitialNbRows={25}
              infiniteScrollingAdditionalNbRows={100}
              onViewScore={showScore}
            />
          </section>
        ))}
    </div>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b pb-2">
      <Label>{label}</Label>
      <Input value={value} readOnly />
    </div>
  );
}

function formatDate(value: unknown): string {
  if (typeof value !== 'number' && typeof value !== 'string') return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString();
}
