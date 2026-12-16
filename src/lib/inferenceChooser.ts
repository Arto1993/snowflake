/** Where a registered model makes predictions, for lesson 1.6.3. */

export const INPUTS = ['table', 'request', 'files'] as const;
export type Input = (typeof INPUTS)[number];

export type Place = 'warehouse' | 'serviceSql' | 'serviceRest' | 'job';
export type Obstacle = 'gpu' | 'large';

/** A warehouse has no GPU and can't load a model over 15 GB. */
export function choose(input: Input, obstacles: readonly Obstacle[]): Place {
  switch (input) {
    case 'request':
      return 'serviceRest';
    case 'files':
      return 'job';
    case 'table':
      return obstacles.length > 0 ? 'serviceSql' : 'warehouse';
  }
}

export const CODE: Record<Place, string> = {
  warehouse: 'SELECT id,\n  MODEL(ml.models.churn)!PREDICT(age)\nFROM shop.sales.customers;',
  serviceSql: '-- churn_service runs on a compute pool\nSELECT id,\n  churn_service!PREDICT(age)\nFROM shop.sales.customers;',
  serviceRest:
    'version.create_service(\n    service_name="churn_service",\n    service_compute_pool="ml_pool",\n    ingress_enabled=True,\n)',
  job: 'version.run_batch(\n    files,\n    compute_pool="ml_pool",\n    output_spec=OutputSpec(\n        stage_location="@results/"\n    ),\n)',
};
