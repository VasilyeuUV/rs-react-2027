export const DATA_SOURCE = {
  local: 'local',
  api: 'api',
} as const;

export type DataSource = (typeof DATA_SOURCE)[keyof typeof DATA_SOURCE];

export const ACTIVE_DATA_SOURCE: DataSource =
  import.meta.env.MODE === DATA_SOURCE.local ? DATA_SOURCE.local : DATA_SOURCE.api;
