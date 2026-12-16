/** Questions that lead to a Cortex service, for lesson 1.6.2. */

/** What you need, and which data it can be about. */
export const CHOICES = {
  rows: ['text', 'tables'],
  find: ['text', 'tables'],
  ask: ['text', 'tables', 'both'],
} as const;

export type Need = keyof typeof CHOICES;
export type Data = (typeof CHOICES)[Need][number];
export const NEEDS = Object.keys(CHOICES) as Need[];

export const FRONTS = ['ready', 'own'] as const;
export type Front = (typeof FRONTS)[number];

export type Service = 'functions' | 'ml' | 'search' | 'where' | 'agentText' | 'agentTables' | 'agentBoth';

/** `data` falls back to the first answer when it belongs to another need. */
export function choose(need: Need, data: Data): Service {
  const allowed: readonly Data[] = CHOICES[need];
  const about = allowed.includes(data) ? data : allowed[0]!;
  switch (need) {
    case 'rows':
      return about === 'tables' ? 'ml' : 'functions';
    case 'find':
      return about === 'tables' ? 'where' : 'search';
    case 'ask':
      if (about === 'both') return 'agentBoth';
      return about === 'tables' ? 'agentTables' : 'agentText';
  }
}

export const NAMES: Record<Service, string> = {
  functions: 'AI Functions',
  ml: 'SQL / ML Functions',
  search: 'Cortex Search',
  where: 'SQL',
  agentText: 'Cortex Agents + Cortex Search',
  agentTables: 'Cortex Agents + Cortex Analyst',
  agentBoth: 'Cortex Agents + Search + Analyst',
};

const ANALYST = {
  tool: '  - tool_spec:\n      type: cortex_analyst_text_to_sql\n      name: numbers\n      description: Sales figures',
  resource: '  numbers:\n    semantic_view: shop.sales.sales_model',
};
const SEARCH = {
  tool: '  - tool_spec:\n      type: cortex_search\n      name: texts\n      description: Customer reviews',
  resource: '  texts:\n    search_service: shop.sales.review_search',
};

function agent(...tools: (typeof ANALYST)[]): string {
  return [
    'CREATE AGENT shop.sales.helper',
    'FROM SPECIFICATION $$',
    'tools:',
    ...tools.map(({ tool }) => tool),
    'tool_resources:',
    ...tools.map(({ resource }) => resource),
    '$$;',
  ].join('\n');
}

export const SQL: Record<Service, string> = {
  functions: "SELECT id,\n  AI_CLASSIFY(review,\n    ['delivery', 'price', 'quality']) AS topic\nFROM shop.sales.reviews;",
  ml: 'SELECT id,\n  IFF(price > 1000, 1, 0) AS is_big\nFROM shop.sales.orders;',
  search:
    "CREATE CORTEX SEARCH SERVICE review_search\n  ON review\n  WAREHOUSE = etl_wh\n  TARGET_LAG = '1 hour'\nAS SELECT review FROM shop.sales.reviews;",
  where: "SELECT *\nFROM shop.sales.orders\nWHERE customer = 'Anna';",
  agentText: agent(SEARCH),
  agentTables: agent(ANALYST),
  agentBoth: agent(ANALYST, SEARCH),
};
