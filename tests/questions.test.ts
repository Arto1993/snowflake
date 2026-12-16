import { expect, it } from 'vitest';
import { isCode } from '@/lib/questions';

it('uses the code font for SQL and values, not for names', () => {
  for (const text of ['SHOW TABLES;', 'CREATE TABLE b CLONE a;', 'ECONOMY', '172800']) expect(isCode(text), text).toBe(true);
  for (const text of ['Standard', 'Hybrid table', 'Tri-Secret Secure']) expect(isCode(text), text).toBe(false);
});
