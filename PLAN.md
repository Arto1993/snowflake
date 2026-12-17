# SnowPro Core (COF-C03) ուսումնական հարթակ. պլան

Կազմված է 2026-12-16-ին։ Նպատակը. կուրսն ամբողջությամբ անցնելուց և երկու mock քննություն 85%+ հանձնելուց հետո պատրաստ լինել իրական քննությանը։

## 1. Քննությունը

| Պարամետր | Արժեք | Աղբյուր |
|---|---|---|
| Կոդ | COF-C03 (COF-C02-ի անգլերեն տարբերակը փակվել է 2026-05-14-ին) | երրորդ կողմ |
| Գին | $175 մեկ փորձի համար | Snowflake-ի պաշտոնական էջ |
| Հարցեր | 100, մեկ կամ մի քանի ճիշտ պատասխանով | երրորդ կողմ |
| Ժամանակ | 115 րոպե, մոտ 69 վայրկյան մեկ հարցին | երրորդ կողմ |
| Անցողիկ միավոր | 750 / 1000 (scaled) | երրորդ կողմ |
| Վավերականություն | 2 տարի | պաշտոնական study guide |

Քննության լեզուների մեջ հայերեն և ռուսերեն չկան։ Դրա համար սիմուլյատորը լռելյայն անգլերեն է, իսկ SQL-ը և Snowflake-ի տերմինները բոլոր լեզուներում մնում են անգլերեն։

**Դոմենները և կշիռները**

| Դոմեն | Կշիռ | Դասեր | Հարց՝ մեկ mock-ում |
|---|---|---|---|
| 1. AI Data Cloud Features and Architecture | 31% | 16 | 31 |
| 2. Account Management and Data Governance | 20% | 10 | 20 |
| 3. Data Loading, Unloading, and Connectivity | 18% | 9 | 18 |
| 4. Performance Optimization, Querying, and Transformation | 21% | 10 | 21 |
| 5. Data Collaboration | 10% | 5 | 10 |

Կշիռները և 1.1–5.3 համարակալումը հաստատված են պաշտոնական study guide-ով (վերջին թարմացումը՝ 2026-07-08), որը համեմատել ենք բոլոր 50 դասի հետ 2026-12-17-ին։ Guide-ը չի նշում հարցերի քանակը, ժամանակն ու անցողիկ միավորը։ Այն միայն ներքին օգտագործման համար է, դրա համար PDF-ը git չի մտնում, իսկ դրա օրինակ հարցերը բազայում չկան։

## 2. Կուրսի ծրագիրը. 19 մոդուլ, 50 դաս

Մեկ մոդուլը համապատասխանում է քննության մեկ objective-ի։

### Դոմեն 1. Ճարտարապետություն (16 դաս)

| Մոդուլ | Դասեր | Ինտերակտիվ |
|---|---|---|
| 1.1 Architecture | Երեք շերտը · Editions և տարբերությունները | Շերտերի սխեմա. ո՞ր շերտն է կատարում գործողությունը |
| 1.2 Interfaces and tools | Snowsight · Snowflake CLI, VS Code և այլ կլիենտներ | Գործիքի ընտրություն ըստ խնդրի |
| 1.3 Object hierarchy | Օբյեկտների հիերարխիա · UDF և stored procedure · Պարամետրեր և context | Պարամետրերի առաջնահերթության սիմուլյատոր |
| 1.4 Virtual warehouses | Չափեր, credit, auto-suspend · Multi-cluster և scaling policy · Gen2 և Snowpark-optimized | Credit-ի հաշվիչ, scale up / scale out սցենարներ |
| 1.5 Storage | Micro-partitions և clustering · Աղյուսակների տեսակներ, ներառյալ Iceberg · View-երի տեսակներ | Pruning-ի վիզուալացում, աղյուսակի տեսակի ընտրիչ |
| 1.6 AI/ML and apps | Snowpark, Notebooks, Streamlit · Cortex AI SQL, Search, Analyst · Snowflake ML | Cortex-ի ծառայության ընտրություն ըստ սցենարի |

### Դոմեն 2. Կառավարում և governance (10 դաս)

| Մոդուլ | Դասեր | Ինտերակտիվ |
|---|---|---|
| 2.1 Security model | RBAC, DAC և securable objects · Դերերի տեսակներ, primary/secondary · MFA, SSO, OAuth, key-pair · Network policy, account identifiers, logging | Դերերի ծառ. ո՞վ ինչ է տեսնում |
| 2.2 Data governance | Masking և row access · Tagging, classification, privacy policies · Trust Center և encryption · Alerts, notifications, lineage | Նույն աղյուսակը տարբեր դերերի աչքերով |
| 2.3 Monitoring and cost | Ծախս և resource monitors · ACCOUNT_USAGE և INFORMATION_SCHEMA | Resource monitor-ի շեմերի սիմուլյատոր |

### Դոմեն 3. Բեռնում և միացումներ (9 դաս)

| Մոդուլ | Դասեր | Ինտերակտիվ |
|---|---|---|
| 3.1 Loading and unloading | File formats և stages · COPY INTO և սխալների մշակում · Directory tables և server-side encryption · Unloading | ON_ERROR-ի արդյունքներ, internal stage-ի և արտահանման կառուցիչներ |
| 3.2 Automated ingestion | Snowpipe և Snowpipe Streaming · Streams և tasks · Dynamic tables | Stream-ի offset-ի քայլ առ քայլ մոդել, target lag-ի շղթա |
| 3.3 Connectors and integrations | Drivers և connectors · Storage, API և Git integration | Համապատասխանեցում. խնդիր և integration, storage integration-ի հասցեների ստուգում |

### Դոմեն 4. Արտադրողականություն և տրանսֆորմացիա (10 դաս)

| Մոդուլ | Դասեր | Ինտերակտիվ |
|---|---|---|
| 4.1 Evaluate performance | Query Profile և insights · Spilling, pruning, exploding join, queuing · Attribution և workload management | Query Profile. գտիր խնդիրը |
| 4.2 Optimize performance | Clustering keys և materialized views · Search Optimization և Query Acceleration | Օպտիմիզացիայի ընտրության ծառ |
| 4.3 Caching | Result, metadata և warehouse cache | Cache-ի սիմուլյատոր. կաշխատի՞, թե՞ ոչ |
| 4.4 Transformation | Aggregate և window ֆունկցիաներ · Semi-structured և FLATTEN · Unstructured data · SQL-ի օպտիմալացում | JSON-ի ուղու որոնիչ, window frame-ի վիզուալացում |

### Դոմեն 5. Data Collaboration (5 դաս)

| Մոդուլ | Դասեր | Ինտերակտիվ |
|---|---|---|
| 5.1 Data protection | Time Travel, Fail-safe, cloning · Replication և failover | Տվյալի կյանքի ժամանակագիծ |
| 5.2 Data sharing | Provider, consumer, reader accounts · Resharing և clean rooms | Share-ի քայլերի դասավորում |
| 5.3 Marketplace and listings | Listings, Marketplace, Native Apps | Direct share, թե՞ listing |

### Մեկ դասի կառուցվածքը

1. Ի՞նչ ես իմանալու և քննության ո՞ր objective-ն է սա։
2. Տեսություն՝ կարճ բաժիններով, սխեմայով և SQL օրինակով։
3. Ինտերակտիվ առաջադրանք։
4. «Քննական թակարդներ». հաճախ շփոթվող զույգեր և հիշվող թվեր։
5. 3 արագ հարց՝ անմիջական բացատրությամբ։
6. Հղումներ Snowflake-ի documentation-ին և ստուգման ամսաթիվ։

Բացի դասերից՝ 12 գործնական լաբորատոր աշխատանք, որոնք կատարվում են Snowflake-ի trial հաշվում (պատրաստի SQL և սպասվող արդյունք)։ Բրաուզերում իրական Snowflake չի աշխատում։

## 3. Թեստեր և թույլ կողմեր

| Թեստ | Երբ | Ծավալ | Ռեժիմ |
|---|---|---|---|
| Ախտորոշիչ | Սկզբում | 38 հարց, 2-ական ամեն մոդուլից | Ցույց է տալիս՝ որտեղից սկսել |
| Մոդուլի թեստ | Ամեն մոդուլից հետո | 10 հարց՝ 20-ի բազայից | Բացատրություն ամեն հարցից հետո |
| Դոմենի թեստ | Դոմենի վերջում | 25 հարց | Բացատրությունները վերջում |
| Կրկնություն | Ամեն օր | Սխալված հարցերը 1, 3, 7, 14 օր անց | Բացատրություն անմիջապես |
| Mock քննություն | Վերջում | 100 հարց, 115 րոպե, 3 տարբերակ | Իրական քննության պայմաններ |

**Հարցերի բազան. առնվազն 680 հարց**, որից 380-ը պրակտիկայի (19 × 20), 300-ը միայն mock-երի համար։ Mock-ի հարցերը պրակտիկայում չեն երևում, որ արդյունքը չուռճանա։

**Ամեն հարց ունի** objective, դժվարություն, բացատրություն ամեն տարբերակի համար, հղում դասի կոնկրետ բաժնին և documentation-ին։

**Թույլ կողմերի հաշվարկը**
- Մոդուլի յուրացումը վերջին 20 պատասխաններից ճիշտերի տոկոսն է։ 10-ից քիչ պատասխանի դեպքում գրվում է «տվյալը քիչ է»։
- Մինչև 70%՝ կարմիր, 70–84%՝ դեղին, 85%-ից՝ կանաչ։
- Թեստից հետո երևում են ամենաթույլ 3 թեման, կոնկրետ դասերի հղումները և «Կրկնել թույլ կողմերը» կոճակը։

## 4. Քննության սիմուլյատոր

- 100 հարց՝ 31/20/18/21/10 բաշխմամբ, 115 րոպե հետհաշվարկ։ Էջը թարմացնելը ժամանակը չի կանգնեցնում։
- Single և multiple select («Choose two»)։ Multiple select-ում մասնակի միավոր չկա։
- Հարցի նշում (flag), հարցերի քարտեզ, վերջնական ստուգման էջ, ավտոմատ ավարտ։
- Լեզուն ընտրվում է սկսելուց առաջ (լռելյայն՝ անգլերեն) և ընթացքում չի փոխվում։ Բացատրությունները բացվում են միայն ավարտից հետո՝ երեք լեզվով։
- Արդյունքը. ընդհանուր տոկոս, տոկոս ըստ դոմենի և մոդուլի, ժամանակ ըստ հարցի, նախորդ փորձերի համեմատություն։
- Scaled միավորի իրական բանաձևը հրապարակված չէ, ուստի ցույց ենք տալիս տոկոս, ոչ թե հորինված «750»։
- «Պատրաստ ես» նշանը բացվում է, երբ երկու տարբեր mock հանձնված է 85%+, և ոչ մի դոմեն 75%-ից ցածր չէ։

## 5. Տեխնիկական ճարտարապետություն

**Որոշում. Next.js static export + Firebase Hosting + Auth + Firestore, առանց սերվերի։**

| Տարբերակ | Եզրակացություն |
|---|---|
| Static export → Firebase Hosting | **Ընտրված է։** Աշխատում է անվճար Spark պլանով |
| SSR → classic Firebase Hosting | Չի կարելի. Firebase-ը նոր Next.js նախագծերի համար սա ընդմիշտ փակել է |
| SSR → Firebase App Hosting | Հնարավոր է, բայց պահանջում է վճարովի Blaze պլան։ Մեր ֆունկցիաներին պետք չէ |

Սրա երկու հետևանքը.
- Դասերի և հարցերի ֆայլերը տեխնիկապես հասանելի են բոլորին, ով գիտի հասցեն։ Login-ը պաշտպանում է օգտատիրոջ տվյալները, ոչ թե կուրսի տեքստը։ Եթե կուրսը վաճառվելու է, բովանդակությունը պետք է տեղափոխել Firestore՝ rules-ի հետևում։
- Միավորը հաշվվում է բրաուզերում, ուստի օգտատերը տեսականորեն կարող է կեղծել իր իսկ վիճակագրությունը։ Ուսումնական գործիքի համար ընդունելի է։

**Ստեկ**
- Next.js 16 (App Router, `output: 'export'`), TypeScript, Tailwind CSS
- next-intl, հասցեներ՝ `/hy`, `/ru`, `/en`, լռելյայն՝ հայերեն
- Firebase JS SDK. Auth և Firestore։ Realtime Database չենք օգտագործում
- Zod՝ բովանդակության ստուգման համար, Vitest և Playwright՝ թեստերի
- Firebase Emulator՝ լոկալ մշակման և security rules-ի թեստերի համար

**Անվճար սահմաններ (Spark).** Hosting՝ 10 GB պահոց և 360 MB/օր փոխանցում, Firestore՝ 50K ընթերցում և 20K գրառում օրական, Auth՝ 50K ակտիվ օգտատեր ամսական։

**Թղթապանակներ**

```
content/
  blueprint.json            դոմեններ, մոդուլներ, կշիռներ
  lessons/1-4-1/{hy,ru,en}.mdx
  questions/practice/1-4.json
  questions/mock/{a,b,c}.json
  glossary.json             տերմինների միասնական թարգմանություն
src/
  app/[locale]/...          էջեր
  components/interactive/   հաշվիչներ, սիմուլյատորներ
  features/{auth,lesson,quiz,exam,progress,admin}/
  lib/firebase/
messages/{hy,ru,en}.json    ինտերֆեյսի տեքստեր
tests/content.test.ts       բովանդակության ստուգում, աշխատում է ամեն build-ից առաջ
firestore.rules
```

`content.test.ts`-ը կանգնեցնում է build-ը, եթե որևէ լեզու բացակայում է, թարգմանությունների կառուցվածքը, SQL-ը կամ ճիշտ պատասխանները տարբերվում են, հարցը բացատրություն չունի կամ հղվում է գոյություն չունեցող բաժնի։ Mock-երի համար ստուգում է նաև 100 հարցը, 31/20/18/21/10 բաշխումը, բոլոր մոդուլների առկայությունը և որ հարցի տեքստը ոչ մի տեղ չի կրկնվում։

## 6. Auth և տվյալներ

Մուտք. Google և email/password, email-ի հաստատում, գաղտնաբառի վերականգնում, հաշվի ջնջում։

| Firestore ուղի | Պարունակություն | Ով է կարդում |
|---|---|---|
| `users/{uid}` | անուն, լեզու, քննության ամսաթիվ | տերը, admin |
| `users/{uid}/attempts/{id}` | թեստի տեսակ, պատասխաններ, արդյունք, տևողություն | տերը, admin |
| `users/{uid}/review/questions` | ամեն հարցի անընդմեջ ճիշտ պատասխանների թիվը և վերջին օրը, սխալվածների համար՝ նաև կրկնության օրը | տերը |
| `userStats/{uid}` | անցած դասերը, ամեն մոդուլի վերջին 20 պատասխանը (յուրացումը հաշվվում է դրանից), անցած դոմենի թեստերը | տերը, admin |
| `admins/{uid}` | admin-ի նշան, ավելացվում է միայն console-ից | միայն տերը |

Rules. ամեն ինչ փակ է, բացի թվարկվածից, օգտատերը գրում է միայն իր փաստաթղթերում, ավարտված փորձը չի փոխվում։ Rules-ը ծածկվում է emulator-ի թեստերով։

Firebase-ի web `apiKey`-ը գաղտնիք չէ, պաշտպանությունը rules-ն են և authorized domains-ը։

## 7. Էջեր

| Էջ | Բովանդակություն |
|---|---|
| Գլխավոր | Կուրսի նկարագրություն, մուտք |
| Dashboard | Պրոգրես, հաջորդ քայլը, այսօրվա կրկնությունը, օրեր մինչև քննություն |
| Կուրսի քարտեզ | 5 դոմեն, 19 մոդուլ, գույնը՝ ըստ յուրացման |
| Դաս | Տեսություն, ինտերակտիվ, արագ հարցեր |
| Թեստ և արդյունք | Բացատրություններ, թույլ կողմեր |
| Քննության սրահ | Mock-ի սկիզբ, ընթացք, վերլուծություն |
| Իմ վիճակագրությունը | Յուրացում ըստ մոդուլի, դինամիկա, ժամանակ, փորձերի պատմություն |
| Բառարան և cheat sheet | Տերմիններ և թվեր երեք լեզվով |
| Admin | Օգտատերերի ցանկ, ակտիվություն, միջին արդյունքներ, ամենաթույլ մոդուլները |
| Պրոֆիլ | Լեզու, քննության ամսաթիվ, հաշվի ջնջում |

Լեզուն փոխվում է ամեն էջից՝ մնալով նույն դասի կամ հարցի վրա։

## 8. Բովանդակության աղբյուրները

- **Snowflake documentation.** Փաստերի հիմնական աղբյուրը։ Ամեն դաս և հարց ունի հղում։
- **Udemy-ի կուրսերը.** Տեսադասերը դիտում ես Udemy-ում, բովանդակությունը հարթակ չենք տեղափոխում։ Ինչպես ենք միացնում մեր կուրսին՝ ստորև։
- **Drive-ի թեստերը.** Դեռ չեն դիտվել, մուտք է պետք։ Օգտագործելու ենք ստուգելու համար, որ ոչ մի թեմա բաց չի մնացել, իսկ հարցերը գրում ենք զրոյից։ Եթե պարզվի, որ դրանք իրական քննությունից դուրս բերված հարցեր են (dump), ընդհանրապես չենք օգտագործում. դա խախտում է քննության կանոնները և կարող է արժենալ սերտիֆիկատը։

Հարթակում նշվում է, որ այն Snowflake-ի հետ կապված չէ։

### Udemy-ի տեսադասերը մեր կուրսի հետ

**Ինչ է թույլ տալիս լիցենզիան** ([Terms of Use](https://www.udemy.com/terms/terms-of-use/), թարմացված 2026-07-31). գնված կուրսը կարելի է դիտել միայն Udemy-ի միջոցով, անձնական ուսման համար։ Առանց գրավոր համաձայնության արգելված է բովանդակությունը պատճենելը, վերամշակելը և փոխանցելը, ինչպես նաև կայքից ավտոմատ եղանակով տվյալ հավաքելը։ Այս կանոնը վերաբերում է վիդեոներին, transcript-ներին, սլայդներին և կուրսի ֆայլերին։ Ֆայլերը կարելի է աշխատեցնել քո trial հաշվում, բայց ոչ հրապարակել։

| Ինչ ենք վերցնում | Ինչպես | Ինչի համար |
|---|---|---|
| Դասախոսությունների վերնագրերը | Դու բացում ես բաժինները և ցանկը փոխանցում Claude-ին | Գտնել թեմաները, որ մեր 50 դասում չկան |
| Քո նշումները՝ քո բառերով | Ամեն բաժնից հետո՝ ի՞նչը նոր էր, ի՞նչը չհասկացար, ի՞նչը մեր դասում չկա | Լրացնել դասերը և հարցերը։ Փաստերը գրվում են docs.snowflake.com-ից |
| Վիդեո, transcript, սլայդ, կուրսի հարցեր | Չենք վերցնում | — |

**Համապատասխանեցում.** Կազմված է առաջին կուրսի 116 դասախոսության վերնագրերով։ Երկրորդ կուրսի ցանկը դեռ չկա։

| Udemy-ի բաժին | Դաս | Տևողություն | Մեր մոդուլները |
|---|---|---|---|
| 1. Introduction | 4 | 20 ր | — |
| 2. Features and Architecture | 28 | 2 ժ 35 ր | 1.1, 1.2, 1.3, 1.5, ինչպես նաև 2.3.1, 3.2.2, 3.2.3, 3.3.1 |
| 3. AI Features | 6 | 42 ր | 1.6 |
| 4. Account Access & Security | 22 | 1 ժ 55 ր | 2.1, 2.2, ինչպես նաև 1.5.3, 2.3.2 |
| 5. Virtual Warehouses | 12 | 53 ր | 1.4, ինչպես նաև 2.3.1, 4.2.2 |
| 6. Query Optimisation | 10 | 57 ր | 4.1, 4.2, 4.3, 4.4.4, ինչպես նաև 1.5.1, 1.5.3 |
| 7. Data Loading & Unloading | 17 | 1 ժ 42 ր | 3.1, 3.2.1, 4.4.2, մասամբ 3.3.2 |
| 8. Data Transformations | 8 | 26 ր | 4.4.1, 4.4.3, 3.1.3 |
| 9. Storage, Data Protection & Data Sharing | 16 | 1 ժ 6 ր | 5.1, 5.2, 5.3, ինչպես նաև 1.5.1, 2.3.1 |
| 10. Mock Exam, 100 հարց | 1 | — | մեր mock-երից առանձին |

Ամեն դասախոսության կապը մեր դասի հետ՝ `sources/udemy-map.md`-ում։

**Ծածկույթը.** Մեր 50 դասից 48-ի թեման գոնե մասամբ կա կուրսում։ Դասախոսություն չունեն 1.6.3-ը (Snowflake ML) և 4.1.3-ը (attribution, workload management)։ Վերնագրերում չեն երևում նաև Snowflake CLI, Trust Center, classification, privacy policies, server-side encryption, Git integration, window ֆունկցիաներ, resharing և failover։ Հակառակ ուղղությամբ՝ կուրսի ոչ մի դասախոսություն մեր պլանից դուրս չի մնացել, բացակա ենթաթեմաները ավելացված են ստորև։

**Կուրսի գործնական ֆայլերը** (25 SQL script, 1 notebook, 1 Python նախագիծ). դրանք քո անձնական պրակտիկայի համար են և հարթակ չեն մտնում։ Մեր 12 լաբորատոր աշխատանքը գրվում է զրոյից։

| Ֆայլեր | Մեր մոդուլը |
|---|---|
| D5_3 SnowSQL | 1.2 |
| D5_2 UDFs, External Functions, Procedures · D5 Parameters | 1.3 |
| D2_1 Warehouse Introduction · D2_3 Multi-cluster | 1.4 |
| D5_1 Databases, Schemas, Tables, Views · D4_3 Clustering | 1.5 |
| Data Analysis Notebook · streamlit_app_examples.py | 1.6 |
| D1_1 Access Control · D1 MFA | 2.1 |
| D1_2 Column and Row Level Security · D1_3 Object Tagging · D1 Data Lineage | 2.2 |
| D2_2 Resource Monitors | 2.3 |
| D3_1 Insert, UI Upload · D3_2 Stage Types · D3_3 Copy Into Table | 3.1 |
| D3 Snowpipe Streaming (Python) · D5 Dynamic Tables | 3.2 |
| D4_1 Query History, Query Profile · D4_3 Clustering | 4.1, 4.2 |
| D4_2 Caching | 4.3 |
| D3_4 Semi-structured | 4.4 |
| D6_1 Time Travel · D6_2 Cloning | 5.1 |
| D5_4 Secure Data Sharing | 5.2 |
| D5_5 Data Marketplace | 5.3 |

**Ենթաթեմաներ, որ մեր պլանում նշված չէին.** Worksheets և Workspaces (1.2.1), SnowSQL (1.2.2), sequences (1.3.1), Snowflake Scripting (1.3.2), external table (1.5.2), external function և API integration (1.3.2, 3.3.2), `AI_COMPLETE`, `AI_EXTRACT`, `AI_PARSE_DOCUMENT`, fine-tuning և Cortex Agents (1.6.2), database roles (2.1.2), SCIM, authentication policy և MFA-ի ժամանակավոր շրջանցում (2.1.3), network rules (2.1.4), `VALIDATION_MODE` և `MATCH_BY_COLUMN_NAME` (3.1.2), estimation ֆունկցիաներ և table sampling (4.4.1), URL-ների երեք տեսակը և `FILE` տիպը (4.4.3), Data Exchange (5.3.1)։ Գրվելու են documentation-ից։ Եթե 4.4.1-ը չափից երկար ստացվի, estimation-ն ու sampling-ը կդառնան առանձին դաս։

**Ինչը կարող է հնացած լինել կուրսում** (ստուգված է documentation-ով 2026-12-16-ին)։ Դասերում գրում ենք նոր վիճակը և նշում հին անունը, որովհետև չգիտենք, թե քննության հարցերը որքան արագ են թարմացվում։

| Թեմա | Հիմիկվա վիճակը | Մեր դասը |
|---|---|---|
| Document AI | UI-ը և `!PREDICT`-ը [փակվել են 2026-03-16-ին](https://docs.snowflake.com/en/release-notes/bcr-bundles/un-bundled/bcr-2156), փոխարենը `AI_EXTRACT` | 1.6.2 |
| Snowflake Copilot | [Փոխարինվում է Cortex Code-ով](https://docs.snowflake.com/en/user-guide/snowflake-copilot) | 1.6.2 |
| Cortex Fine-tuning | [Կհնանա 2027-ի 1-ին եռամսյակում](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-finetuning), փոխարենը Cortex Training | 1.6.2 |
| Cortex Analyst | Աշխատում է, բայց [խորհուրդ է տրվում անցնել Cortex Agents-ի](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst) | 1.6.2 |
| Notebooks | Հինը դարձել է Legacy Notebooks. 2026 ապրիլից հետո բացված հաշիվներում այն արդեն չկա, մյուսներում [նորը չի ստեղծվի 2027-04-30-ից, իսկ 2027-05-31-ին բոլորը կկանգնեն](https://docs.snowflake.com/en/release-notes/bcr-bundles/un-bundled/bcr-disable-legacy-notebooks)։ Փոխարենը Notebooks in Workspaces | 1.6.1 |
| Streamlit-ի session-ը | Container runtime-ում `get_active_session()`-ը [չի աշխատում](https://docs.snowflake.com/en/developer-guide/streamlit/app-development/secrets-and-configuration), փոխարենը `st.connection("snowflake").session()`։ Կուրսի `streamlit_app_examples.py`-ը հին ձևով է, աշխատում է միայն warehouse runtime-ում | 1.6.1 |
| Semantic model (YAML ֆայլ) | Cortex Analyst-ի համար փոխարենը [semantic view](https://docs.snowflake.com/en/user-guide/views-semantic/overview) է. YAML-ը դեռ աշխատում է | 1.6.2 |
| Worksheets, Dashboards | [Հանված են Snowsight-ից](https://docs.snowflake.com/en/release-notes/bcr-bundles/un-bundled/bcr-2260), փոխարենը Workspaces և Streamlit | 1.2.1 |
| SnowSQL | Հին կլիենտ է, [աջակցվում է մինչև 2028-04-16](https://docs.snowflake.com/en/user-guide/snowsql-migrate)։ Նոր գործերի համար Snowflake CLI (`snow sql`) | 1.2.2 |
| Snowsight-ի մենյուն | [Նոր խմբավորում](https://docs.snowflake.com/en/user-guide/ui-snowsight-navigation). warehouse-ները Compute-ում են, դերերը՝ Governance & security-ում, բազաները՝ Catalog-ում | 1.2.1 |
| Sequence-ի հերթականությունը | Լռելյայն [NOORDER](https://docs.snowflake.com/en/sql-reference/parameters) է. համարները եզակի են, բայց հերթականությունը խոստացված չէ | 1.3.1 |
| Stored procedure-ի արդյունքը | Աղյուսակ վերադարձնող և միայն կարդացող պրոցեդուրան կարելի է կանչել [FROM-ում](https://docs.snowflake.com/en/developer-guide/stored-procedure/stored-procedures-selecting-from)՝ `TABLE(proc())` | 1.3.2 |
| SQL փոփոխականներ | Session-ի փոփոխականներից բացի կան [schema-ի փոփոխականներ](https://docs.snowflake.com/en/sql-reference/schema-variables) (`CREATE VARIABLE`), որոնք մնում են session-ից հետո | 1.3.3 |
| Automatic Clustering | 2026-ի սեպտեմբերից նոր աղյուսակներն օգտագործում են [Optima Clustering](https://docs.snowflake.com/en/user-guide/tables-auto-reclustering). վճարը նոր տվյալի GB-երով է, և key-ը կարող է ընտրել Snowflake-ը (`CLUSTER BY AUTO`) | 1.5.1 |
| Constraint-ներ | Ստանդարտ աղյուսակը `NOT NULL`-ից բացի ստուգում է նաև [`CHECK`](https://docs.snowflake.com/en/sql-reference/constraints-overview) | 1.5.2 |
| Iceberg աղյուսակի ֆայլերը | 2026-ի հունիսից կարող են լինել նաև [Snowflake-ի պահոցում](https://docs.snowflake.com/en/release-notes/2026/other/2026-06-01-iceberg-snowflake-storage-ga), external volume պարտադիր չէ | 1.1.1, 1.5.2 |
| Interactive table | Աղյուսակի [նոր տեսակ](https://docs.snowflake.com/en/user-guide/interactive) dashboard-ների և API-ների համար | 1.5.2 |
| Մուտք միայն գաղտնաբառով | [Աստիճանաբար փակվում է](https://docs.snowflake.com/en/user-guide/security-mfa-rollout). մարդկանց համար MFA-ն պարտադիր է, service user-ները գաղտնաբառ չեն օգտագործում։ Վերջին փուլը նախատեսված էր 2026 օգոստոս–հոկտեմբերին, trial և reader հաշիվներին չի վերաբերում | 2.1.3 |
| Իրավունք ուղիղ օգտատիրոջը (UBAC) | Իրավունքը հիմա կարելի է տալ [նաև օգտատիրոջը](https://docs.snowflake.com/en/user-guide/security-access-control-overview), ոչ միայն դերին։ Գործում է `USE SECONDARY ROLES ALL`-ի դեպքում | 2.1.1 |
| ORGADMIN | Աստիճանաբար փոխարինվում է [GLOBALORGADMIN-ով](https://docs.snowflake.com/en/user-guide/security-access-control-overview) կազմակերպության account-ում | 2.1.2 |
| Բանալիների զույգ | Հիմա խորհուրդ է տրվում [`ADD KEY PAIR` և `ROTATE KEY PAIR`](https://docs.snowflake.com/en/user-guide/key-pair-auth)։ `RSA_PUBLIC_KEY` և `RSA_PUBLIC_KEY_2` ձևը դեռ աշխատում է | 2.1.3 |
| Ծրագրերի մուտքը | Առաջին ընտրությունը [workload identity federation](https://docs.snowflake.com/en/user-guide/workload-identity-federation)-ն է, որտեղ գաղտնիք պահել պետք չէ | 2.1.3 |
| Network policy-ի հասցեները | `ALLOWED_IP_LIST`-ի փոխարեն նոր policy-ներում [network rule-ներ](https://docs.snowflake.com/en/user-guide/network-policies) են | 2.1.4 |
| Tag-երի edition-ը | Հենց tag-երը կան [բոլոր edition-ներում](https://docs.snowflake.com/en/user-guide/object-tagging/introduction)։ Enterprise պետք է միայն propagation-ի և tag-based masking-ի համար | 2.2.2 |
| Tag-երի տարածում | Բացի ժառանգումից, կա [propagation](https://docs.snowflake.com/en/user-guide/object-tagging/propagation)՝ `PROPAGATE` հատկությամբ, աղյուսակից view և պատճեն | 2.2.2 |
| Classification | Ավտոմատ է, [classification profile-ով](https://docs.snowflake.com/en/user-guide/classify-auto) և Trust Center-ից, ոչ թե ձեռքով ամեն աղյուսակի համար | 2.2.2 |
| Alert-ներ | Բացի պլանից, կա [նոր տվյալով աշխատող alert](https://docs.snowflake.com/en/user-guide/alerts)՝ առանց `SCHEDULE`-ի | 2.2.4 |
| Serverless-ի և AI-ի ծախսերի սահման | Resource monitor-ը միայն warehouse-ների համար է, մնացածին հետևում է [budget-ը](https://docs.snowflake.com/en/user-guide/budgets), որը կարող է նաև [պրոցեդուրա կանչել](https://docs.snowflake.com/en/user-guide/budgets/custom-actions) | 2.3.1 |
| Մեկ հարցման արժեքը | Կա պատրաստի view՝ [QUERY_ATTRIBUTION_HISTORY](https://docs.snowflake.com/en/sql-reference/account-usage/query_attribution_history), պարապ ժամանակը դրանում չի մտնում | 2.3.2 |
| ACCOUNT_USAGE-ի հասանելիությունը | `IMPORTED PRIVILEGES`-ից բացի կան [database role-եր](https://docs.snowflake.com/en/sql-reference/account-usage)՝ միայն մի մասը բացելու համար | 2.3.2 |
| Հարցման վերլուծությունը | Snowflake-ն ինքն է խորհուրդներ գրում՝ [query insights](https://docs.snowflake.com/en/user-guide/query-insights), պրոֆիլում և `QUERY_INSIGHTS` view-ում | 4.1.1 |
| Նման հարցումների խումբը | Query History-ն ունի [Grouped Queries](https://docs.snowflake.com/en/user-guide/ui-snowsight-activity) ներդիր, խմբավորումն ըստ [պարամետրացված hash-ի](https://docs.snowflake.com/en/user-guide/query-hash) է | 4.1.1, 4.1.3 |
| Snowpipe-ի գինը | Հիմա [credit ամեն GB-ի համար](https://docs.snowflake.com/en/user-guide/data-load-snowpipe-billing)։ Հին մոդելը (compute-ի ժամանակ և վճար ամեն 1000 ֆայլի համար) Standard և Enterprise հաշիվներում փոխվել է 2025-12-08-ին | 3.2.1 |
| VARIANT-ի չափը | Մեկ արժեքի սահմանը մոտ [128 MB է](https://docs.snowflake.com/en/user-guide/semistructured-intro), հին աղբյուրներում՝ 16 MB | 4.4.2 |
| Resharing | Առաջ արգելված էր։ Հիմա [direct share-ով ստացածը](https://docs.snowflake.com/en/user-guide/data-share-consumers) կարելի է secure view-ով փոխանցել կազմակերպության ներսում, listing-ինը՝ նաև դուրս, եթե provider-ը թույլ է տվել | 5.2.2 |
| Share-ի account-ները | Ավելացնելու համար հիմա պետք է առանձին իրավունք՝ [`MANAGE SHARE TARGET`](https://docs.snowflake.com/en/user-guide/security-access-privileges-shares) | 5.2.1 |
| Internal Marketplace | Կազմակերպության ներսում տվյալները հիմա հրապարակում են [organizational listing-ներով](https://docs.snowflake.com/en/user-guide/collaboration/listings/organizational/org-listing-about)։ Data Exchange-ը մնացել է, բայց միացվում է միայն Snowflake-ի աջակցությանը դիմելուց հետո | 5.3.1 |
| Backup-ներ | Նախկին snapshot-ները հիմա կոչվում են [backups](https://docs.snowflake.com/en/user-guide/backups)։ Կան բոլոր edition-ներում, retention lock-ը՝ Business Critical-ից սկսած | 5.1.1 |
| Snowpipe Streaming | Հիմնականը [high-performance ճարտարապետությունն է](https://docs.snowflake.com/en/user-guide/snowpipe-streaming/data-load-snowpipe-streaming-overview), նախկինը կոչվում է classic | 3.2.1 |
| Օպտիմալացում առանց ձեռքի կարգավորման | [Snowflake Optima](https://docs.snowflake.com/en/user-guide/snowflake-optima). Gen2 և adaptive warehouse-ներում ինդեքսներն ավտոմատ են ստեղծվում։ 2026 սեպտեմբերի 1-ից նոր clustering key ստացող աղյուսակներն օգտագործում են [Optima Clustering](https://docs.snowflake.com/en/user-guide/tables-auto-reclustering), որտեղ վճարում են ներբեռնված տվյալների ծավալի, ոչ թե serverless compute-ի համար։ Հները մնում են Clustering Classic-ով | 4.2.1, 4.2.2 |
| Warehouse-ի նոր տեսակներ | [Adaptive](https://docs.snowflake.com/en/user-guide/warehouses-adaptive) և [interactive](https://docs.snowflake.com/en/user-guide/interactive) warehouse-ներ։ Դասում դեռ չկան. նախ պաշտոնական study guide-ով պետք է ստուգել՝ քննության մե՞ջ են | 1.4.3 |
| Query Acceleration | [Լռելյայն միացված է](https://docs.snowflake.com/en/release-notes/bcr-bundles/un-bundled/bcr-2113) նոր Gen2 և multi-cluster warehouse-ներում | 1.4.3 (ավելացված է), 4.2.2 |

**Թեմաներ, որոնց համար ֆայլերում օրինակ չկա, ուստի մեր լաբորատորները առաջինը սրանց համար են.** streams և tasks, file-based Snowpipe, unloading, directory tables, Iceberg, Cortex AI և Snowflake ML, network policy, alerts, window ֆունկցիաներ, Search Optimization և Query Acceleration, replication, Gen2 և Snowpark-optimized։

**Սովորելու հերթականությունը ամեն մոդուլում.** վիդեո Udemy-ում → մեր դասը և ինտերակտիվը → script-ը trial հաշվում → մոդուլի թեստը → թույլ բաժինների կրկնություն։

**Եթե հարթակում վիդեո է պետք**, կա երեք օրինական ճանապարհ. ձեռք բերել գրավոր թույլտվություն, տեղադրել Snowflake-ի պաշտոնական YouTube վիդեոները YouTube-ի player-ով, կամ ձայնագրել սեփական կարճ ցուցադրությունները trial հաշվում։

## 9. Փուլեր

Ժամանակը Claude-ի աշխատանքային ժամանակն է՝ առանց քո ստուգումների և սպասման։

| Փուլ | Արդյունք | Ավարտված է, երբ | Ժամանակ |
|---|---|---|---|
| 1. Կմախք ✅ 2026-12-16 | Next.js, 3 լեզու, դիզայնի հիմք, Auth, rules, emulator | Գրանցումը և լեզվի փոխումը աշխատում են լոկալ | ~30 րոպե |
| 2. Պիլոտ. մոդուլ 1.4 ✅ 2026-12-16 | 3 դաս, 20 հարց, ինտերակտիվներ, թեստի շարժիչ, թույլ կողմեր | Մոդուլն անցանելի է սկզբից վերջ երեք լեզվով | ~45 րոպե |
| 3. Քո գնահատականը ✅ 2026-12-16 | Ուղղումներ դիզայնի, խորության և հայերենի վերաբերյալ | Հաստատում ես ձևաչափը | քո տեմպով |
| 4. Բովանդակություն ✅ 2026-12-17 | Մնացած 47 դասը և 360 հարցը՝ դոմեն առ դոմեն | `npm test`-ը անցնում է, փաստերը ստուգված են docs-ով | 4–5 ժամ |
| 5. Սիմուլյատոր ✅ 2026-12-17 | Քննության ռեժիմ և 300 mock հարց | Ամբողջ 115 րոպեանոց ցիկլն աշխատում է, refresh-ից հետո էլ | ~2 ժամ |
| 6. Վիճակագրություն ✅ 2026-12-17 | Dashboard, կրկնություն, admin | Թվերը համընկնում են փորձերի հետ | ~40 րոպե |
| 7. Հրապարակում | Մոբայլ ստուգում, թեստեր, deploy | Կայքը բաց է Firebase-ի հասցեով | ~45 րոպե |

Ընդամենը մոտ 9–10 ժամ։ Մեծ մասը եռալեզու տեքստն է, մոտ 2 միլիոն token, ուստի 4-րդ և 5-րդ փուլերը կբաժանվեն մի քանի նստաշրջանի։ Պիլոտը հատուկ դրանից առաջ է, որ ձևաչափի սխալը 50 դասում չկրկնվի։

**4-րդ փուլի հերթականությունը.** Նախ գրում ենք այն մոդուլները, որոնց տեսադասերն արդեն դիտված են, որ թեստն անմիջապես օգնի։ Մնացածը դիտում ես, մինչև դրանք գրվեն։

| Քայլ | Գրում ենք | Դաս | Այդ ընթացքում դիտում ես |
|---|---|---|---|
| 1 | 1.1, 3.1, 3.2, 3.3, 4.4, 5.1, 5.2, 5.3 | 20 | Բաժին 5 (54 ր), հետո 1.4-ի թեստը |
| 2 | 1.2, 1.3, 1.5, 1.6 | 11 | 2-րդ և 3-րդ բաժինների մնացածը (63 ր) |
| 3 | 2.1, 2.2, 2.3 | 10 | 4-րդ բաժնի մնացածը (77 ր) |
| 4 | 4.1, 4.2, 4.3 | 6 | Բաժին 6 (57 ր) |

**Պատրաստ մոդուլներ (19 / 19, 50 դաս 50-ից).** 1.1 (2 դաս, 22 հարց), 1.2 (2 դաս, 27 հարց), 1.3 (3 դաս, 33 հարց), 1.4 (3 դաս, 23 հարց), 1.5 (3 դաս, 33 հարց), 1.6 (3 դաս, 35 հարց), 2.1 (4 դաս, 43 հարց), 2.2 (4 դաս, 40 հարց), 2.3 (2 դաս, 27 հարց), 3.1 (4 դաս, 31 հարց), 3.2 (3 դաս, 32 հարց), 3.3 (2 դաս, 23 հարց), 4.1 (3 դաս, 33 հարց), 4.2 (2 դաս, 28 հարց), 4.3 (1 դաս, 21 հարց), 4.4 (4 դաս, 34 հարց), 5.1 (2 դաս, 30 հարց), 5.2 (2 դաս, 29 հարց), 5.3 (1 դաս, 28 հարց)։ Բոլոր չորս քայլերն ավարտված են, ընդամենը 572 հարց։

**Փորձնական քննություններ (3 / 3).** A, B և C, ամեն մեկը 100 հարց, բոլորը նոր (`content/questions/mock/`)։ Ընթացքը պահվում է բրաուզերում, ավարտված արդյունքը՝ `users/{uid}/attempts`-ում։

**6-րդ փուլի էջերը.** `/diagnostic` (38 հարց, «Չգիտեմ» կոճակով), `/domain/1`–`/domain/5` (25 հարց), `/review` (օրական մինչև 20 հարց), `/statistics` և `/admin`։ Սխալված հարցը վերադառնում է 1, 3, 7, 14 օր անց. նոր սխալը սկսում է նորից, իսկ ժամանակից շուտ տրված ճիշտ պատասխանը պլանը չի փոխում։ Mock-ի հարցերը կրկնության մեջ չեն մտնում։ Հաջորդը՝ 7-րդ փուլը։

Նոր մոդուլ ավելացնելուց հետո `npm run dev`-ը պետք է վերագործարկել, այլապես նրա էջերը չեն բացվի։

**Սովորելու գրաֆիկ.** մոտ 53 ժամ. դասեր 33, լաբորատոր 6, թեստեր 5, mock-եր և վերլուծություն 9։ Օրական 1 ժամով՝ մոտ 8 շաբաթ, 1.5 ժամով՝ մոտ 5։ Udemy-ի առաջին կուրսի 10,5 ժամ վիդեոն այս թվի մեջ չէ. ամբողջությամբ դիտելու դեպքում՝ մոտ 64 ժամ։

## 10. Ինչ է պետք քեզնից

| Ինչ | Որ փուլից առաջ |
|---|---|
| Firebase CLI-ի մուտք այն հաշվով, որին պատկանում է `artashes-dev`-ը. հիմիկվա հաշիվը իրավունք չունի (403) | 7 |
| Console-ում միացնել Google և Email/Password մուտքերը, ստեղծել Firestore (եթե չկա) | 7 |
| Ստուգել, որ `artashes-dev`-ում ուրիշ կայք կամ rules չկա. deploy-ը դրանք կփոխարինի | 7 |
| Deploy-ից հետո console-ում ձեռքով ավելացնել `admins/{uid}`, որ բացվի `/admin` էջը | 7 |
| Drive-ի թեստերը՝ նույն `sources/` թղթապանակում | 4 |
| Udemy-ի երկրորդ կուրսի դասախոսությունների վերնագրերը (առաջինն արդեն կա) | 4 |
| Ո՞վ է օգտվելու. բաց գրանցում (լռելյայն), թե՞ վճարովի կուրս (փոխում է 5-րդ բաժինը) | 4 |

## Աղբյուրներ

- [Snowflake. SnowPro Core COF-C03](https://learn.snowflake.com/en/certifications/snowpro-core-c03/)
- [OpenExamPrep. COF-C03 guide](https://open-exam-prep.com/blog/snowpro-core-certification-exam-guide-2026)
- [GitHub. COF-C03 study guide](https://github.com/sabarishh14/Snowflake-SnowPro-Core-COF-C03-Study-Guide)
- [Firebase. Next.js on Hosting](https://github.com/firebase/firebase-tools/blob/main/src/frameworks/docs/nextjs.md)
- [Firebase. App Hosting costs](https://firebase.google.com/docs/app-hosting/costs)
- [Firebase. Pricing](https://firebase.google.com/pricing)
- [Next.js. Static exports](https://nextjs.org/docs/app/guides/static-exports)
