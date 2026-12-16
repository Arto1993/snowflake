# C03 Prep

SnowPro Core (COF-C03) ուսումնական հարթակ՝ հայերեն, ռուսերեն և անգլերեն։ Ամբողջ պլանը՝ [PLAN.md](PLAN.md)։

## Լոկալ աշխատանք

Պետք են Node.js 22+, Java և Firebase CLI։ Երկու տերմինալում.

```bash
npm run emulators
```

```bash
npm run dev
```

Կայքը՝ http://localhost:3000, emulator-ի տվյալները՝ http://127.0.0.1:4000։
`npm run dev`-ը աշխատում է միայն emulator-ների հետ և իրական Firebase նախագծին չի դիպչում։ Emulator-ը կանգնեցնելիս տվյալները ջնջվում են։

## Ստուգումներ

| Հրաման | Ինչ է ստուգում |
|---|---|
| `npm test` | Դասերի և հարցերի ամբողջականությունը երեք լեզվով, հաշվարկները, թեստի տրամաբանությունը։ Աշխատում է նաև ամեն build-ից առաջ |
| `npm run test:rules` | Firestore security rules (նախ կանգնեցրու `npm run emulators`-ը) |
| `npm run typecheck` | TypeScript |
| `npm run build` | Ստատիկ կայքը `out/` թղթապանակում, միացված իրական Firebase նախագծին |

## Որտեղ ինչ է

- `content/lessons/` — դասերը (MDX), ամեն լեզուն՝ առանձին ֆայլ
- `content/questions/` — հարցերը, երեք լեզուն՝ նույն ֆայլում
- `src/mdx-components.tsx` — ինտերակտիվները, որ դասերը կարող են օգտագործել
- `messages/` — ինտերֆեյսի տեքստերը երեք լեզվով
- `src/features/` — auth, կուրս, dashboard, պրոֆիլ
- `firestore.rules` — տվյալների հասանելիությունը
- `sources/` — PDF-ներ և թեստեր քեզ համար, git չի մտնում
# snowflake
