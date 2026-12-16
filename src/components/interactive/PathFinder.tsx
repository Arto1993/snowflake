'use client';

import { useLocale } from 'next-intl';
import { useId, useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { readPath, type Json, type PathResult } from '@/lib/jsonPath';
import { Panel } from './Panel';

const DOC: Json = {
  id: 1042,
  customer: { name: 'Anna', City: 'Yerevan' },
  items: [
    { name: 'Lamp', price: 45, colors: ['red', 'blue'] },
    { name: 'Desk', price: 210, colors: [] },
  ],
  coupon: null,
};

// Written by hand: JSON.stringify would put every array element on its own line.
const DOC_TEXT = `{
  "id": 1042,
  "customer": {
    "name": "Anna",
    "City": "Yerevan"
  },
  "items": [
    {
      "name": "Lamp",
      "price": 45,
      "colors": ["red", "blue"]
    },
    {
      "name": "Desk",
      "price": 210,
      "colors": []
    }
  ],
  "coupon": null
}`;

const EXAMPLES = [
  'src:customer.name',
  'src:customer.name::STRING',
  'src:Customer.name',
  'src:items[0].price',
  'src:items.price',
  'src:coupon',
  'src:coupon::STRING',
  'src:discount',
];

type Texts = {
  title: string;
  column: string;
  path: string;
  examples: string;
  result: string;
  error: string;
  value: Record<'variant' | 'cast', string>;
  jsonNull: string;
  sqlNull: Record<Exclude<Extract<PathResult, { kind: 'sqlNull' }>['why'], 'case'>, string>;
  wrongCase: (key: string) => string;
  errors: Record<Extract<PathResult, { kind: 'error' }>['why'], string>;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'Find a value in the document',
    column: 'Column src, type VARIANT',
    path: 'Path',
    examples: 'Examples',
    result: 'Result',
    error: 'Error',
    value: {
      variant: 'The type is VARIANT. Text is shown in double quotes.',
      cast: 'The value is converted to the type after the two colons.',
    },
    jsonNull: 'This is a JSON null: the key is there, and its value is null. IS NULL returns FALSE for it.',
    sqlNull: {
      missing: 'There is no such key in the document, so the result is a SQL NULL.',
      nullCast: 'The conversion turned a JSON null into an ordinary SQL NULL.',
      outOfRange: 'The array has no element with this number. Numbering starts from 0.',
      needsIndex: 'This is an array. First choose an element, for example [0], or flatten the array with FLATTEN.',
      notArray: 'A number in brackets works only for an array, and this is not an array.',
      notObject: 'There are no keys inside this value.',
    },
    wrongCase: (key) => `Keys are case-sensitive. The document has the key ${key}.`,
    errors: {
      column: 'The path starts with the column name: src.',
      syntax: 'Check the path. After src comes a colon, then keys with dots and numbers in square brackets.',
      type: 'There is no such type here. Try STRING or NUMBER.',
      cast: 'This value can’t be converted to a number, so the query stops.',
    },
  },
  ru: {
    title: 'Найдите значение в документе',
    column: 'Столбец src, тип VARIANT',
    path: 'Путь',
    examples: 'Примеры',
    result: 'Результат',
    error: 'Ошибка',
    value: {
      variant: 'Тип — VARIANT. Текст показан в двойных кавычках.',
      cast: 'Значение преобразовано в тип, указанный после двух двоеточий.',
    },
    jsonNull: 'Это JSON null: ключ есть, и его значение — null. IS NULL для него вернёт FALSE.',
    sqlNull: {
      missing: 'Такого ключа в документе нет, поэтому результат — SQL NULL.',
      nullCast: 'Преобразование превратило JSON null в обычный SQL NULL.',
      outOfRange: 'В массиве нет элемента с таким номером. Нумерация начинается с 0.',
      needsIndex: 'Это массив. Сначала выберите элемент, например [0], или разверните массив через FLATTEN.',
      notArray: 'Номер в скобках работает только для массива, а это не массив.',
      notObject: 'Внутри этого значения нет ключей.',
    },
    wrongCase: (key) => `В ключах важен регистр. В документе есть ключ ${key}.`,
    errors: {
      column: 'Путь начинается с имени столбца: src.',
      syntax: 'Проверьте путь. После src идёт двоеточие, потом ключи через точку и номера в квадратных скобках.',
      type: 'Такого типа здесь нет. Попробуйте STRING или NUMBER.',
      cast: 'Это значение нельзя преобразовать в число, поэтому запрос остановится.',
    },
  },
  hy: {
    title: 'Գտիր արժեքը փաստաթղթում',
    column: 'src սյունը, տիպը՝ VARIANT',
    path: 'Ուղի',
    examples: 'Օրինակներ',
    result: 'Արդյունք',
    error: 'Սխալ',
    value: {
      variant: 'Տիպը VARIANT է։ Տեքստը երևում է կրկնակի չակերտներով։',
      cast: 'Արժեքը վերածվել է այն տիպի, որը գրված է երկու երկկետից հետո։',
    },
    jsonNull: 'Սա JSON null է. բանալին կա, և դրա արժեքը null է։ IS NULL-ը դրա համար տալիս է FALSE։',
    sqlNull: {
      missing: 'Փաստաթղթում այդպիսի բանալի չկա, ուստի արդյունքը SQL NULL է։',
      nullCast: 'Տիպը փոխելիս JSON null-ը դարձավ սովորական SQL NULL։',
      outOfRange: 'Զանգվածում այդ համարով տարր չկա։ Համարակալումը սկսվում է 0-ից։',
      needsIndex: 'Սա զանգված է։ Նախ ընտրիր տարրը, օրինակ՝ [0], կամ բացիր զանգվածը FLATTEN-ով։',
      notArray: 'Փակագծերի համարն աշխատում է միայն զանգվածի համար, իսկ սա զանգված չէ։',
      notObject: 'Այս արժեքի ներսում բանալիներ չկան։',
    },
    wrongCase: (key) => `Բանալիներում մեծատառն ու փոքրատառը տարբեր են։ Փաստաթղթում կա ${key} բանալին։`,
    errors: {
      column: 'Ուղին սկսվում է սյան անունից՝ src։',
      syntax: 'Ստուգիր ուղին։ src-ից հետո դրվում է երկկետ, հետո՝ բանալիներ կետերով և համարներ քառակուսի փակագծերում։',
      type: 'Այդպիսի տիպ այստեղ չկա։ Փորձիր STRING կամ NUMBER։',
      cast: 'Այս արժեքը հնարավոր չէ վերածել թվի, ուստի հարցումը կկանգնի։',
    },
  },
};

function describe(t: Texts, result: PathResult): { output: string; note: string } {
  switch (result.kind) {
    case 'value':
      return { output: result.text, note: t.value[result.type] };
    case 'jsonNull':
      return { output: 'null', note: t.jsonNull };
    case 'sqlNull':
      return { output: 'NULL', note: result.why === 'case' ? t.wrongCase(result.key) : t.sqlNull[result.why] };
    case 'error':
      return { output: t.error, note: t.errors[result.why] };
  }
}

export function PathFinder() {
  const t = texts[useLocale()];
  const id = useId();
  const [path, setPath] = useState('src:customer.name');
  const result = readPath(path, DOC);
  const { output, note } = describe(t, result);

  return (
    <Panel title={t.title}>
      <p className="text-sm text-muted">{t.column}</p>
      <pre className="code">
        <code>{DOC_TEXT}</code>
      </pre>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {t.path}
      </label>
      <input
        id={id}
        className="field font-mono"
        value={path}
        onChange={(e) => setPath(e.target.value)}
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
      />
      <div role="group" aria-label={t.examples} className="mt-3 flex flex-wrap gap-2">
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            aria-pressed={path === example}
            onClick={() => setPath(example)}
            className="rounded-sm border border-line px-2 py-1 font-mono text-sm hover:border-primary aria-pressed:border-primary aria-pressed:bg-tint"
          >
            {example}
          </button>
        ))}
      </div>
      <div
        aria-live="polite"
        className={`mt-5 border-l-4 pl-4 ${result.kind === 'value' ? 'border-level-strong' : 'border-level-weak'}`}
      >
        <p className="text-sm text-muted">{t.result}</p>
        <p className="mt-1 font-mono whitespace-pre-wrap wrap-anywhere">{output}</p>
        <p className="mt-2">{note}</p>
      </div>
    </Panel>
  );
}
