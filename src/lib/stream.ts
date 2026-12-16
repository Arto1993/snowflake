/** A small model of a table with a stream on it, for lesson 3.2.2. */

export type Row = { id: number; amount: number };
export type StreamType = 'standard' | 'appendOnly';
export type Change = Row & { action: 'INSERT' | 'DELETE'; isUpdate: boolean };

export type TableState = {
  rows: Row[];
  /** Every committed DML statement on the table creates a new version. */
  version: number;
  /** The version the stream has been processed up to, and the rows the table had then. */
  offset: number;
  atOffset: Row[];
  /** Rows inserted after the offset, as they were inserted. */
  inserted: Row[];
  nextId: number;
};

const start: Row[] = [
  { id: 1, amount: 50 },
  { id: 2, amount: 80 },
];

export const initialTable: TableState = {
  rows: start,
  version: 1,
  offset: 1,
  atOffset: start,
  inserted: [],
  nextId: 3,
};

export type Dml = 'insert' | 'update' | 'delete';

/** Applies one DML statement and returns it as SQL. UPDATE and DELETE work on the last row. */
export function applyDml(state: TableState, kind: Dml): { state: TableState; sql: string } {
  const { rows, nextId } = state;
  const version = state.version + 1;
  if (kind === 'insert') {
    const row = { id: nextId, amount: nextId * 10 };
    return {
      state: { ...state, version, rows: [...rows, row], inserted: [...state.inserted, row], nextId: nextId + 1 },
      sql: `INSERT INTO orders VALUES (${row.id}, ${row.amount});`,
    };
  }
  const last = rows.at(-1);
  if (!last) throw new Error('The table is empty');
  if (kind === 'update') {
    const amount = last.amount + 5;
    return {
      state: { ...state, version, rows: [...rows.slice(0, -1), { ...last, amount }] },
      sql: `UPDATE orders SET amount = ${amount} WHERE id = ${last.id};`,
    };
  }
  return {
    state: { ...state, version, rows: rows.slice(0, -1) },
    sql: `DELETE FROM orders WHERE id = ${last.id};`,
  };
}

/** What SELECT * FROM the stream returns. */
export function changes({ rows, atOffset, inserted }: TableState, type: StreamType): Change[] {
  if (type === 'appendOnly') return inserted.map((row) => ({ ...row, action: 'INSERT', isUpdate: false }));
  const before = new Map(atOffset.map((row) => [row.id, row]));
  const after = new Map(rows.map((row) => [row.id, row]));
  const result: Change[] = [];
  for (const row of atOffset) {
    const now = after.get(row.id);
    if (!now) result.push({ ...row, action: 'DELETE', isUpdate: false });
    else if (now.amount !== row.amount) {
      result.push({ ...row, action: 'DELETE', isUpdate: true }, { ...now, action: 'INSERT', isUpdate: true });
    }
  }
  for (const row of rows) if (!before.has(row.id)) result.push({ ...row, action: 'INSERT', isUpdate: false });
  return result;
}

/** A successful DML statement that reads the stream moves its offset to the current version. */
export const consume = (state: TableState): TableState => ({
  ...state,
  offset: state.version,
  atOffset: state.rows,
  inserted: [],
});
