/** Builds a CREATE ALERT statement and the privileges of its owner, for lesson 2.2.4. */

export const TRIGGERS = ['schedule', 'newData'] as const;
export type Trigger = (typeof TRIGGERS)[number];

export const COMPUTE = ['warehouse', 'serverless'] as const;
export type Compute = (typeof COMPUTE)[number];

export const ACTIONS = ['email', 'slack', 'table'] as const;
export type Action = (typeof ACTIONS)[number];

export type AlertSpec = { trigger: Trigger; compute: Compute; action: Action };

const ACTION_SQL: Record<Action, string[]> = {
  email: ["    CALL SYSTEM$SEND_EMAIL('mail_int',", "      'anna@example.com',", "      'Large order', 'Check it.');"],
  slack: [
    '    CALL SYSTEM$SEND_SNOWFLAKE_NOTIFICATION(',
    "      SNOWFLAKE.NOTIFICATION.TEXT_PLAIN('Check it.'),",
    "      '{\"slack_int\": {}}');",
  ],
  table: ['    INSERT INTO shop.sales.alert_log', '      VALUES (CURRENT_TIMESTAMP());'],
};

export function alertSql({ trigger, compute, action }: AlertSpec): string {
  return [
    ...(trigger === 'newData' ? ['ALTER TABLE shop.sales.orders', '  SET CHANGE_TRACKING = TRUE;', ''] : []),
    'CREATE ALERT shop.sales.big_orders',
    ...(compute === 'warehouse' ? ['  WAREHOUSE = etl_wh'] : []),
    ...(trigger === 'schedule' ? ["  SCHEDULE = '30 MINUTE'"] : []),
    '  IF (EXISTS (',
    '    SELECT 1 FROM shop.sales.orders',
    '    WHERE amount > 10000',
    // An alert on a schedule looks at the whole table, so it has to skip the rows of earlier checks.
    ...(trigger === 'schedule' ? ["    AND created_at > DATEADD('minute',", '      -30, CURRENT_TIMESTAMP())'] : []),
    '  ))',
    '  THEN',
    ...ACTION_SQL[action],
    '',
    'ALTER ALERT shop.sales.big_orders RESUME;',
  ].join('\n');
}

/** What the owner of the alert needs, besides USAGE on the database and the schema. */
export function alertPrivileges({ compute, action }: AlertSpec): string[] {
  return [
    'EXECUTE ALERT ON ACCOUNT',
    ...(compute === 'serverless' ? ['EXECUTE MANAGED ALERT ON ACCOUNT'] : ['USAGE ON WAREHOUSE etl_wh']),
    'CREATE ALERT ON SCHEMA shop.sales',
    'SELECT ON TABLE shop.sales.orders',
    ...{
      email: ['USAGE ON INTEGRATION mail_int'],
      slack: ['USAGE ON INTEGRATION slack_int'],
      table: ['INSERT ON TABLE shop.sales.alert_log'],
    }[action],
  ];
}
