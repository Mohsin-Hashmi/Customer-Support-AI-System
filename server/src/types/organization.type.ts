export type OrganizationSettings = Record<string, unknown>;

export interface Organization {
  name: string;
  widgetKey: string;
  settings: OrganizationSettings;
}
