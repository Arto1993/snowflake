'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { unloadConflict, unloadedFiles, unloadStatement, type Unload, type UnloadFiles } from '@/lib/copyInto';
import { Panel, Select } from './Panel';

const en = {
  title: 'Put an unload together',
  format: 'Format',
  files: 'Files',
  several: 'Several files',
  one: 'One file',
  byDate: 'Folders by date',
  header: 'Column names in the files',
  overwrite: 'Overwrite files with the same name',
  conflict: 'PARTITION BY can’t be combined with OVERWRITE = TRUE. Snowflake will reject this command.',
  result: 'Files in the stage, for example:',
};

const texts: Record<Locale, typeof en> = {
  en,
  ru: {
    title: 'Соберите выгрузку',
    format: 'Формат',
    files: 'Файлы',
    several: 'Несколько файлов',
    one: 'Один файл',
    byDate: 'Папки по датам',
    header: 'Имена столбцов в файлах',
    overwrite: 'Заменять файлы с тем же именем',
    conflict: 'PARTITION BY нельзя сочетать с OVERWRITE = TRUE. Snowflake отклонит такую команду.',
    result: 'Файлы в stage, например:',
  },
  hy: {
    title: 'Հավաքիր արտահանում',
    format: 'Ձևաչափ',
    files: 'Ֆայլեր',
    several: 'Մի քանի ֆայլ',
    one: 'Մեկ ֆայլ',
    byDate: 'Պանակներ ըստ ամսաթվի',
    header: 'Սյունակների անունները ֆայլերում',
    overwrite: 'Փոխարինել նույն անունով ֆայլերը',
    conflict: 'PARTITION BY-ը չի կարելի համատեղել OVERWRITE = TRUE-ի հետ։ Snowflake-ը կմերժի այս հրամանը։',
    result: 'Ֆայլերը stage-ում, օրինակ՝',
  },
};

export function UnloadBuilder() {
  const t = texts[useLocale()];
  const [unload, setUnload] = useState<Unload>({
    format: 'CSV',
    files: 'several',
    header: true,
    overwrite: false,
  });
  const conflict = unloadConflict(unload);

  return (
    <Panel title={t.title}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          label={t.format}
          value={unload.format}
          options={[
            { value: 'CSV', label: 'CSV' },
            { value: 'PARQUET', label: 'Parquet' },
          ]}
          onChange={(format) => setUnload({ ...unload, format })}
        />
        <Select
          label={t.files}
          value={unload.files}
          options={(['several', 'one', 'byDate'] as UnloadFiles[]).map((value) => ({ value, label: t[value] }))}
          onChange={(files) => setUnload({ ...unload, files })}
        />
      </div>
      <div className="mt-3">
        {(['header', 'overwrite'] as const).map((key) => (
          <label key={key} className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5">
            <input
              type="checkbox"
              checked={unload[key]}
              onChange={(e) => setUnload({ ...unload, [key]: e.target.checked })}
              className="mt-1 size-4 shrink-0 accent-primary"
            />
            <span>{t[key]}</span>
          </label>
        ))}
      </div>
      <pre className={`code ${conflict ? 'opacity-50' : ''}`}>
        <code>{unloadStatement(unload)}</code>
      </pre>
      <div aria-live="polite">
        {conflict ? (
          <p className="border-l-4 border-level-weak pl-4">{t.conflict}</p>
        ) : (
          <>
            <p className="text-sm text-muted">{t.result}</p>
            <ul className="mt-2 flex flex-col gap-1 font-mono text-sm wrap-anywhere">
              {unloadedFiles(unload).map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </>
        )}
      </div>
    </Panel>
  );
}
