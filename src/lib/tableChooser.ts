/** Questions that lead to a table type, for lesson 1.5.2. */

/** What you need, and the answers to the next question when one is needed. */
export const CHOICES = {
  analytics: ['keep', 'reload', 'session'],
  rows: [],
  files: [],
  engines: ['snowflake', 'bucket', 'glue'],
  result: ['joins', 'single'],
  dashboard: [],
  logs: [],
} as const;

export type Need = keyof typeof CHOICES;
export type Detail = (typeof CHOICES)[Need][number];
export const NEEDS = Object.keys(CHOICES) as Need[];

export type TableType =
  | 'permanent'
  | 'transient'
  | 'temporary'
  | 'hybrid'
  | 'external'
  | 'icebergSnowflake'
  | 'icebergBucket'
  | 'icebergGlue'
  | 'dynamic'
  | 'materialized'
  | 'interactive'
  | 'event';

const BY_DETAIL: Record<Detail, TableType> = {
  keep: 'permanent',
  reload: 'transient',
  session: 'temporary',
  snowflake: 'icebergSnowflake',
  bucket: 'icebergBucket',
  glue: 'icebergGlue',
  joins: 'dynamic',
  single: 'materialized',
};

/** `detail` is ignored when it belongs to another need. */
export function choose(need: Need, detail?: Detail): TableType {
  switch (need) {
    case 'rows':
      return 'hybrid';
    case 'files':
      return 'external';
    case 'dashboard':
      return 'interactive';
    case 'logs':
      return 'event';
    default: {
      const details: readonly Detail[] = CHOICES[need];
      return BY_DETAIL[detail && details.includes(detail) ? detail : details[0]!];
    }
  }
}

export const NAMES: Record<TableType, string> = {
  permanent: 'Permanent table',
  transient: 'Transient table',
  temporary: 'Temporary table',
  hybrid: 'Hybrid table',
  external: 'External table',
  icebergSnowflake: 'Iceberg table',
  icebergBucket: 'Iceberg table',
  icebergGlue: 'Iceberg table',
  dynamic: 'Dynamic table',
  materialized: 'Materialized view',
  interactive: 'Interactive table',
  event: 'Event table',
};

export const SQL: Record<TableType, string> = {
  permanent: 'CREATE TABLE orders (id INT, price NUMBER);',
  transient: 'CREATE TRANSIENT TABLE orders_raw\n  (id INT, price NUMBER);',
  temporary: 'CREATE TEMPORARY TABLE orders_today\n  (id INT, price NUMBER);',
  hybrid: 'CREATE HYBRID TABLE carts (\n  cart_id INT PRIMARY KEY,\n  status  STRING\n);',
  external: 'CREATE EXTERNAL TABLE old_orders\n  LOCATION = @archive_stage/orders/\n  FILE_FORMAT = (TYPE = CSV);',
  icebergSnowflake:
    "CREATE ICEBERG TABLE orders_ice (id INT)\n  CATALOG = 'SNOWFLAKE'\n  EXTERNAL_VOLUME = 'SNOWFLAKE_MANAGED';",
  icebergBucket:
    "CREATE ICEBERG TABLE orders_ice (id INT)\n  CATALOG = 'SNOWFLAKE'\n  EXTERNAL_VOLUME = 'lake_volume'\n  BASE_LOCATION = 'orders_ice';",
  icebergGlue:
    "CREATE ICEBERG TABLE orders_ice\n  CATALOG = 'glue_catalog'\n  EXTERNAL_VOLUME = 'lake_volume'\n  CATALOG_TABLE_NAME = 'orders';",
  dynamic:
    "CREATE DYNAMIC TABLE sales_by_city\n  TARGET_LAG = '10 minutes'\n  WAREHOUSE = etl_wh\n  AS SELECT c.city, SUM(o.price) AS total\n     FROM orders o\n     JOIN customers c ON c.id = o.customer_id\n     GROUP BY c.city;",
  materialized:
    'CREATE MATERIALIZED VIEW daily_sales AS\n  SELECT order_date, SUM(price) AS total\n  FROM orders\n  GROUP BY order_date;',
  interactive: 'CREATE INTERACTIVE TABLE orders_live\n  CLUSTER BY (customer)\n  AS SELECT * FROM orders;',
  event: "SELECT timestamp, value\nFROM snowflake.telemetry.events\nWHERE record_type = 'LOG';",
};
