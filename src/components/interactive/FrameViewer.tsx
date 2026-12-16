'use client';

import { useLocale } from 'next-intl';
import { useId, useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { FRAMES, SALES, frameRows, frameSum, type Frame } from '@/lib/windowFrame';
import { Panel, Select } from './Panel';

type Texts = {
  title: string;
  frame: string;
  current: string;
  inFrame: string;
  options: Record<Frame, string>;
  notes: Record<Frame, string>;
};

const texts: Record<Locale, Texts> = {
  en: {
    title: 'Which rows are in the frame',
    frame: 'Frame',
    current: 'Current row',
    inFrame: 'In frame:',
    options: {
      partition: 'Without ORDER BY',
      default: 'ORDER BY, frame not written',
      running: 'ROWS: start to current row',
      moving: 'ROWS: one before, one after',
      rest: 'ROWS: current row to end',
    },
    notes: {
      partition: 'The frame is the whole partition, so every row of a region gets the same total.',
      default: 'This is RANGE, so both rows of day 2 are in the frame together and get the same total.',
      running: 'Here ROWS counts rows one by one, so the two rows of day 2 get different totals.',
      moving: 'A moving total. At the edges of a region the frame is shorter.',
      rest: 'The total goes down from row to row: it shows what is still ahead.',
    },
  },
  ru: {
    title: 'Какие строки попадают в рамку',
    frame: 'Рамка',
    current: 'Текущая строка',
    inFrame: 'В рамке:',
    options: {
      partition: 'Без ORDER BY',
      default: 'ORDER BY, рамка не указана',
      running: 'ROWS: от начала до текущей',
      moving: 'ROWS: одна до и одна после',
      rest: 'ROWS: от текущей до конца',
    },
    notes: {
      partition: 'Рамка — вся группа, поэтому у всех строк региона одна и та же сумма.',
      default: 'Это RANGE, поэтому обе строки дня 2 попадают в рамку вместе и получают одну сумму.',
      running: 'Здесь ROWS считает строки по одной, поэтому у двух строк дня 2 суммы разные.',
      moving: 'Скользящая сумма. На краях региона рамка короче.',
      rest: 'Сумма уменьшается от строки к строке: видно, сколько ещё впереди.',
    },
  },
  hy: {
    title: 'Որ տողերն են մտնում frame-ի մեջ',
    frame: 'Frame',
    current: 'Ընթացիկ տող',
    inFrame: 'Frame-ում՝',
    options: {
      partition: 'Առանց ORDER BY-ի',
      default: 'ORDER BY, frame-ը գրված չէ',
      running: 'ROWS՝ սկզբից մինչև ընթացիկը',
      moving: 'ROWS՝ մեկ առաջ, մեկ հետո',
      rest: 'ROWS՝ ընթացիկից մինչև վերջ',
    },
    notes: {
      partition: 'Frame-ը ամբողջ խումբն է, ուստի տարածքի բոլոր տողերը նույն գումարն ունեն։',
      default: 'Սա RANGE է, ուստի 2-րդ օրվա երկու տողը միասին են մտնում frame-ի մեջ և նույն գումարն են ստանում։',
      running: 'Այստեղ ROWS-ը տողերը հաշվում է մեկ առ մեկ, ուստի 2-րդ օրվա երկու տողի գումարները տարբեր են։',
      moving: 'Սահող գումար։ Տարածքի եզրերին frame-ն ավելի կարճ է։',
      rest: 'Գումարը տողից տող նվազում է. երևում է, թե որքան է դեռ մնացել։',
    },
  },
};

export function FrameViewer() {
  const t = texts[useLocale()];
  const name = useId();
  const [frame, setFrame] = useState<Frame>('default');
  const [current, setCurrent] = useState(1);
  const rows = frameRows(SALES, current, frame);
  const amounts = SALES.filter((_, i) => rows.includes(i)).map((row) => row.amount);

  return (
    <Panel title={t.title}>
      <Select
        label={t.frame}
        value={frame}
        options={(Object.keys(FRAMES) as Frame[]).map((value) => ({ value, label: t.options[value] }))}
        onChange={setFrame}
      />
      <pre className="code">
        <code>{['SUM(amount) OVER (', ...FRAMES[frame].map((line) => `  ${line}`), ')'].join('\n')}</code>
      </pre>
      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>
                <span className="sr-only">{t.current}</span>
              </th>
              <th>region</th>
              <th>day</th>
              <th>amount</th>
              <th>sum</th>
            </tr>
          </thead>
          <tbody>
            {SALES.map((row, i) => (
              <tr
                key={i}
                data-in-frame={rows.includes(i)}
                onClick={() => setCurrent(i)}
                className={`cursor-pointer tabular-nums ${rows.includes(i) ? 'bg-tint' : ''}`}
              >
                <td className={`border-l-4 pl-3 ${rows.includes(i) ? 'border-l-primary' : 'border-l-transparent'}`}>
                  <input
                    type="radio"
                    name={name}
                    checked={current === i}
                    onChange={() => setCurrent(i)}
                    aria-label={`${t.current}: ${row.region}, ${row.day}, ${row.amount}`}
                    className="mt-1 size-4 accent-primary"
                  />
                </td>
                <td>{row.region}</td>
                <td>{row.day}</td>
                <td>{row.amount}</td>
                <td className={current === i ? 'font-semibold' : ''}>{frameSum(SALES, i, frame)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div aria-live="polite" className="mt-5">
        <p>
          {t.inFrame}{' '}
          <span className="font-mono text-sm">
            {amounts.join(' + ')}
            {amounts.length > 1 && ` = ${frameSum(SALES, current, frame)}`}
          </span>
        </p>
        <p className="mt-2">{t.notes[frame]}</p>
      </div>
    </Panel>
  );
}
