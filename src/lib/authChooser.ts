/** A way to sign in for a person or a program, for lesson 2.1.3. */

/** Who connects, and the questions that matter then. */
export const WHO = ['person', 'app', 'service'] as const;
export type Who = (typeof WHO)[number];

export const PLACES = ['cloud', 'server', 'field'] as const;
export type Place = (typeof PLACES)[number];

export type Method = 'sso' | 'password' | 'externalOauth' | 'snowflakeOauth' | 'workload' | 'keypair' | 'token';

export function choose(who: Who, place: Place, idp: boolean): Method {
  switch (who) {
    case 'person':
      return idp ? 'sso' : 'password';
    case 'app':
      return idp ? 'externalOauth' : 'snowflakeOauth';
    case 'service':
      if (place === 'cloud') return 'workload';
      return place === 'server' ? 'keypair' : 'token';
  }
}

export const NAMES: Record<Method, string> = {
  sso: 'SSO',
  password: 'MFA',
  externalOauth: 'External OAuth',
  snowflakeOauth: 'Snowflake OAuth',
  workload: 'Workload identity federation',
  keypair: 'Key pair',
  token: 'Programmatic access token',
};

export const SQL: Record<Method, string> = {
  sso: 'CREATE SECURITY INTEGRATION company_sso\n  TYPE = SAML2\n  ENABLED = TRUE\n  ...;',
  password: 'ALTER USER anna ENROLL MFA;',
  externalOauth: 'CREATE SECURITY INTEGRATION bi_oauth\n  TYPE = EXTERNAL_OAUTH\n  ENABLED = TRUE\n  ...;',
  snowflakeOauth: 'CREATE SECURITY INTEGRATION bi_oauth\n  TYPE = OAUTH\n  ENABLED = TRUE\n  OAUTH_CLIENT = TABLEAU_DESKTOP;',
  workload:
    "CREATE USER etl_svc\n  TYPE = SERVICE\n  WORKLOAD_IDENTITY = (\n    TYPE = AWS\n    ARN = 'arn:aws:iam::123456789012:role/etl'\n  );",
  keypair: "ALTER USER etl_svc ADD KEY PAIR main_key\n  PUBLIC_KEY = 'MIIBIjANBgkqh...';",
  token: "ALTER USER etl_svc\n  ADD PROGRAMMATIC ACCESS TOKEN etl_token\n  ROLE_RESTRICTION = 'LOADER';",
};
