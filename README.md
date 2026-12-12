# Od vibe coding-a do AI-asistiranog inženjerstva
 
Ovaj projekat istražuje prelaz sa **vibe coding** pristupa na **AI-asistirano softversko inženjerstvo** na praktičnom primeru full-stack web aplikacije za praćenje zadataka (**Task Tracker**), razvijene u **.NET 10 Minimal API** na backend-u i **React + JavaScript** na frontend-u.
 
U repozitorijumu su uporedo realizovane i evaluirane dve verzije iste aplikacije:
 
- **Verzija A (`vibe/`)** — kreirana iz jednog opšteg prompta bez formalne specifikacije i uz prihvatanje predloženih izmena bez ručnog refaktorisanja.
- **Verzija B (`engineered/`)** — razvijena iterativnim promptovima na osnovu eksplicitne specifikacije (`spec/spec.md`), verifikovana `xUnit` testovima (`tests/`) i dodatno dorađena u pogledu korisničkog iskustva i lokalizacije interfejsa.
 
---
 
## Sadržaj
 
- [1) Problem i motivacija](#1-problem-i-motivacija)
- [2) Ključni pojmovi](#2-ključni-pojmovi)
- [3) Eksperiment i arhitektura verzija](#3-eksperiment-i-arhitektura-verzija)
- [4) Struktura repozitorijuma](#4-struktura-repozitorijuma)
- [5) Pokretanje, testiranje i reprodukcija](#5-pokretanje-testiranje-i-reprodukcija)
- [6) Poređenje rezultata (Verzija A vs. Verzija B)](#6-poređenje-rezultata-verzija-a-vs-verzija-b)
- [7) Preduslovi i troškovi](#7-preduslovi-i-troškovi)
- [8) Ograničenja i upotreba AI-ja](#8-ograničenja-i-upotreba-ai-ja)
- [9) Zaključak](#9-zaključak)
- [10) Literatura](#10-literatura)
 
## 1. Problem i motivacija
 
Generativni AI alati omogućavaju brzo pisanje koda i podizanje funkcionalnog prototipa iz jednog upita. Međutim, pristup „prihvati sve“ bez formalne specifikacije, provere API ugovora i automatizovanih testova često dovodi do odstupanja od očekivanog ponašanja: drugačijih naziva ruta i parametara, labavih validacija, nekonzistentnih poruka o greškama i problema pri integraciji ili održavanju.
 
Cilj ovog projekta je da kroz praktičan eksperiment pokaže gde *vibe coding* daje brze rezultate, koje razlike nastaju u odnosu na specifikaciju i kako uvođenje specifikacije, `xUnit` testova i ciljanih iteracija vodi ka pouzdanijem inženjerskom rešenju.
 
## 2. Ključni pojmovi
 
- **Vibe coding** — stil rada sa AI asistentom u kojem se rešenje generiše brzim, opštim promptovima i prihvata bez dubljeg čitanja koda ili ručnog refaktorisanja.
- **AI-asistirano inženjerstvo** — disciplinovan razvoj softvera uz pomoć AI alata, gde se prvo definišu zahtevi i ugovori (`spec/spec.md`) i testovi, a zatim se generisani kod sistematski proverava i iterativno usavršava.
- **Problem 70%** — pojava da AI brzo isporuči prvih ~70% koda ili radnog prototipa, dok preostali deo — precizne ivice validacije, rukovanje greškama, konkurentnost, UX detalji i usklađenost sa ugovorom — zahteva inženjersku kontrolu i iteracije.
- **Suštinske i slučajne teškoće (Brooks)** — razlika između *suštinskih teškoća* (složenost domenskih pravila, validacija i zahteva sistema) i *slučajnih teškoća* (boilerplate kod, konfiguracija projekata, pisanje testova i stilova, gde AI može znatno ubrzati izradu).
 
## 3. Eksperiment i arhitektura verzija
 
Specifikacija u `spec/spec.md` definiše domenski model zadatka (`id`, `title`, `description`, `dueDate`, `priority`, `done`), CRUD i filter/sort rute (`POST /api/tasks`, `GET /api/tasks`, `GET /api/tasks/{id}`, `PATCH /api/tasks/{id}`, `DELETE /api/tasks/{id}`), čuvanje isključivo u memoriji servera (bez baze podataka i fajlova, uz gubitak podataka pri restartu i bezbednost pri istovremenim zahtevima), kao i šta je van obima (prijava korisnika, logovanje, notifikacije).
 
 
## Verzija A: vibe coding (`vibe/`)
 
Verzija A je napravljena jednim promptom (`07-12-2026`, `21:53–21:59`), bez oslanjanja na `spec/spec.md`, uz prihvatanje predloženih izmena bez čitanja koda i bez ručnog refaktorisanja. Generisano je 15 fajlova: u backend-u `TaskItem.cs`, `Program.cs`, `TaskStore.cs` (sa `Data/tasks.json` i početnim primerima), `launchSettings.json` (podešen na `http://localhost:5000`) i `TaskTrackerApi.csproj` (`net10.0`) uz CORS za `http://localhost:5173`, a u frontend-u `package.json`, `vite.config.js` (proxy za `/api` ka `http://localhost:5000`), `tasksApi.js`, `App.jsx`, `TaskForm.jsx`, `TaskItem.jsx` i `index.css`.
 
Aplikacija se gradi i pokreće iz prvog pokušaja (`dotnet build` bez upozorenja i grešaka, `npm install` i `npm run build` prolaze; backend na `http://localhost:5000`, frontend na `http://localhost:5173`). Kod je na prvi pogled jednostavan i lako razumljiv, ali model uvodi sopstvene rute i parametre (`GET /api/health`, `GET /api/tasks` sa `status`, `priority`, `search`, `PUT /api/tasks/{id}`, `PATCH /api/tasks/{id}/toggle`) i odstupa od ugovora u `spec/spec.md` i testovima.
 
#### Prompt:
> Napravi u folderu `vibe` jednostavnu full-stack web aplikaciju za praćenje zadataka: backend u .NET 10 Minimal API i frontend u React-u sa JavaScript-om.

![VIBE — Generisanje i struktura fajlova](<docs/Screenshot 2026-12-07 220557.png>)

![VIBE — Generisani interfejs](<docs/Screenshot 2026-12-10 172117.png>)

 
 
## Verzija B: inženjerski pristup (`engineered/`)
 
Verzija B je razvijana `08-12-2026` na osnovu `spec/spec.md`:
 
1. **Backend (`engineered/backend`) i `xUnit` testovi (`tests/`):** inicijalna backend faza trajala je `19:58–20:04`. Implementiran je `.NET 10` (`net10.0`) Minimal API projekat `TaskTrackerApi` podeljen na jasne celine (`TaskModels.cs` sa `TaskDto`, `TaskEntity`, `CreateTaskCommand` i `PatchTaskCommand`, `TaskValidation.cs`, `InMemoryTaskStore.cs` zasnovan na `System.Threading.Lock` i `Program.cs`). Obezbeđeni su sekvencijalni pozitivni `id`, validacije (`title` 1–100 znakova posle `Trim()` i jedinstvenost case-insensitive, `description` do 500 znakova / `null` za prazan string, strogi `DD-MM-GGGG` datum i zabrana prošlih datuma pri `POST`, normalizacija prioriteta `low`/`medium`/`high`, atomičan `PATCH`), JSON format grešaka (`400`/`404`), CORS politika (`FrontendDev` za `http://localhost:5173` i `http://127.0.0.1:5173`) i `public partial class Program { }` za `WebApplicationFactory<Program>`. Testni projekat (`CreateAndValidationTests.cs`, `QueryPatchDeleteTests.cs`, `TaskApiTestFactory.cs`, `TaskContractModels.cs`, `TaskTracker.Tests.csproj`) povezan je preko `<ProjectReference>` na `TaskTrackerApi.csproj` i koristi `TaskApiTestFixture` sa `WebApplicationFactory<Program>().CreateClient()`. Rezultat izvršavanja je **21 / 21** prošlih testova (0 padova, 0 preskočenih).

#### Prompt 1 (Backend — .NET 10 Minimal API + povezivanje sa `xUnit` testovima)
> Pročitaj detaljno specifikaciju u `spec/spec.md` i implementiraj isključivo backend deo aplikacije unutar foldera `engineered/backend` (kreiraj folder i `.NET 10` projekat `TaskTrackerApi` ako ne postoje). Nemoj menjati ništa u folderima `vibe/` i `spec/`.
>
> Obavezni zahtevi za `engineered/backend` (strogo po `spec/spec.md`):
> 1. Tehnologija i arhitektura:
>    - `.NET 10` (`net10.0`), ASP.NET Core Minimal API, bez baze podataka i bez fajlova (isključivo u memoriji servera).
>    - Thread-safe skladište podataka u memoriji (npr. `Lock` / `SemaphoreSlim` ili sinhronizovano stanje) koje garantuje bezbednost pri konkurentnim zahtevima i sekvencijalnu dodelu `id` (`int >= 1`).
>    - Omogućen CORS za lokalni razvojni frontend port (npr. `http://localhost:5173` i `http://127.0.0.1:5173`).
>    - Na dnu `Program.cs` dodaj `public partial class Program { }` kako bi `WebApplicationFactory<Program>` mogao da pokreće aplikaciju u integracionim testovima.
>
> 2. Model i validacija zadatka:
>    - `id`: pozitivan ceo broj (`>= 1`), dodeljuje se sekvencijalno na serveru.
>    - `title`: obavezan; nakon `Trim()` mora imati 1–100 znakova; jedinstven među postojećim zadacima (case-insensitive poređenje nakon `Trim()`).
>    - `description`: opcion; najviše 500 znakova; prazan string `""` ili `null` čuva se i vraća kao `null`.
>    - `dueDate`: obavezan; validan kalendarski datum u formatu `DD-MM-GGGG` (strogo `dd-MM-yyyy`, npr. `30-02-2026` ili `2026-12-10` moraju vratiti `400`); pri `POST /api/tasks` ne sme biti pre današnjeg datuma.
>    - `priority`: `"low"`, `"medium"` ili `"high"`; prihvata velika i mala slova pri unosu (`"Low"`, `"HIGH"`, `"low"`), uvek čuva i vraća mala slova; podrazumevano `"medium"` ako je izostavljeno.
>    - `done`: `bool`, podrazumevano `false` pri kreiranju.
>
> 3. Rute i ponašanje:
>    - `POST /api/tasks`: vraća `201 Created` sa `Location` zaglavljem (`/api/tasks/{id}`) i napravljenim zadatkom; `400 Bad Request` za neispravne podatke ili dupliran naslov.
>    - `GET /api/tasks`: podržava kombinovanje query parametara `done` (`true`/`false`), `dueDate` (`DD-MM-GGGG`) i `sort` (`asc`/`desc` po `dueDate`, podrazumevano `asc`, sekundarno po `id` rastuće); za bilo koju neispravnu vrednost query parametra vraća `400 Bad Request`.
>    - `GET /api/tasks/{id}`: vraća `200 OK`; `400` ako `id <= 0` ili nije validan ceo broj; `404` ako zadatak ne postoji.
>    - `PATCH /api/tasks/{id}`: prima bilo koju kombinaciju `title`, `description`, `priority`, `done`; izostavljena polja ostaju nepromenjena; `description: ""` ili `null` postavlja opis na `null`; atomično: prvo proverava postojanje zadatka (`404`), zatim validira sva poslata polja i jedinstvenost naslova — ako ijedno polje ne valja, vraća `400` i ne menja ništa.
>    - `DELETE /api/tasks/{id}`: vraća `204 No Content`; `400` za neispravan `id`; `404` ako ne postoji.
>    - Format grešaka: svaki `400` i `404` odgovor mora vratiti validan JSON objekat sa jasnom porukom o grešci (npr. `{ "error": "..." }`).
>
> 4. Povezivanje i verifikacija testovima:
>    - U `tests/TaskTracker.Tests.csproj` dodaj `<ProjectReference Include="..\engineered\backend\TaskTrackerApi.csproj" />` i ažuriraj `tests/TaskApiTestFactory.cs` tako da koristi `WebApplicationFactory<Program>` umesto `localhost:5000`.
>    - Pokreni `dotnet test` i proveri da svi testovi u `tests/` prolaze.


   ![ENGINEERED Verifikacija 21/21 xUnit testova](<docs/Screenshot 2026-12-08 200537.png>)

 
2. **Frontend (`engineered/frontend`):** izrađen u React-u i JavaScript-u (Vite) sa stilovima u odvojenim `.css` fajlovima (`App.css`, `EditTaskModal.css`, `DatePickerField.css` itd.), prikazom liste i detalja zadatka, paginacijom, filterima (`done`, `dueDate`), sortiranjem (`asc`/`desc`), popup obaveštenjima pri uspešnom dodavanju/brisanju i jasnim porukama o grešci bez oslanjanja samo na `alert()`.
 
 #### Prompt 2 (Frontend — React + JS, CSS u odvojenim fajlovima)
> > Pročitaj detaljno specifikaciju u `spec/spec.md` i kod u `engineered/backend` (posebno portove u `Properties/launchSettings.json` i CORS podešavanja u `Program.cs`), i implementiraj isključivo frontend deo aplikacije unutar foldera `engineered/frontend` koristeći React i JavaScript. Nemoj menjati ništa u folderima `vibe/`, `spec/` i `tests/`.
>
> Obavezni zahtevi za `engineered/frontend` (strogo po `spec/spec.md`):
> 1. Tehnologija i organizacija koda:
>    - React + JavaScript (Vite projekat u `engineered/frontend`).
>    - CSS mora biti u odvojenim `.css` fajlovima od komponenti (svaka komponenta ili celina ima svoj CSS fajl; bez inline stilova i bez sav CSS u jednom nepreglednom fajlu).
>    - Povezivanje sa `engineered/backend` API-jem (`POST /api/tasks`, `GET /api/tasks`, `GET /api/tasks/{id}`, `PATCH /api/tasks/{id}`, `DELETE /api/tasks/{id}`) na ispravnom lokalnom portu backend-a (konfigurisano preko `.env` ili centralnog API modula), uz poštovanje `DD-MM-GGGG` formata datuma i prioriteta (`low`, `medium`, `high`).
>
> 2. Funkcionalnosti i UI:
>    - Prikaz liste zadataka sa jasnim statusom (`done`), rokom (`dueDate` u formatu `DD-MM-GGGG`) i prioritetom (`priority`), kao i pregled detalja jednog zadatka (`GET /api/tasks/{id}`).
>    - Paginacija liste zadataka: kontrole za prelazak između stranica (prethodna/sledeća/brojevi stranica), prikaz trenutne i ukupne stranice, kao i izbor veličine stranice (npr. 5, 10, 20).
>    - Forma za dodavanje novog zadatka (sa jasnim unosom ili formatiranjem datuma u `DD-MM-GGGG`) i kontrole za izmenu postojećeg zadatka (`title`, `description`, `priority`), promenu statusa (`done`) i brisanje zadatka.
>    - Kontrole za filtriranje (svi / završeni `done=true` / nezavršeni `done=false`, i filtriranje po tačnom datumu `dueDate` u formatu `DD-MM-GGGG`) i sortiranje po roku (`asc` / `desc`), povezane sa backend query parametrima.
>
> 3. Obaveštenja korisniku (UI feedback):
>    - Pri uspešnom dodavanju ili brisanju zadatka korisnik obavezno dobija obaveštenje preko **popup prozora** (modal/toast/dialog obaveštenje u UI-ju koje se može zatvoriti ili automatski nestaje).
>    - Pri grešci (npr. prazan ili predugačak naslov, dupliran naslov, neispravan datum ili datum pre današnjeg, greška sa API-ja) korisnik dobija jasnu poruku o grešci vezanu za formu/polje/akciju (bez „gutanja“ greške i bez oslanjanja samo na `alert()`).
>
> 4. Provera:
>    - Proveri da li `npm run build` u `engineered/frontend` prolazi bez grešaka i uveri se da su URL backend-a i CORS na `engineered/backend` potpuno usklađeni.


   ![ENGINEERED — Generisanje i struktura fajlova](<docs/Screenshot 2026-12-10 172823.png>)

   ![ENGINEERED — Početna verzija frontend interfejsa](<docs/Screenshot 2026-12-08 210822.png>)
 
3. **Iterativne UX i jezičke dorade:** u naknadnim promptovima dodate su helper funkcije u `taskHelpers.js` (`formatTodayIso`, `isoToDdMmYyyy`, `ddMmYyyyToIso`) i komponenta `DatePickerField.jsx` (`DatePickerField.css`) za izbor datuma preko kalendara bez ručnog kucanja uz prikaz i slanje u `DD-MM-GGGG` formatu, dok su iz UI-ja uklonjeni engleski nazivi/sufiksi (`Nizak`, `Srednji`, `Visok` i `Rastuće`, `Opadajuće`) uz mapiranje na engleske API vrednosti u pozadini. Build u `engineered/frontend` verifikovan je bez grešaka (`npm run build` završen za `1.16s`, transformisano `48` modula).
 
#### Naknadni promptovi (dorade / ispravke rubnih slučajeva)
> 1. U `engineered/frontend` izmeni polje za unos datuma roka (u formi za dodavanje zadatka i/ili filteru po datumu) tako da korisnik može da izabere datum preko kalendara (date picker), ali da se datum prikazuje i backend-u šalje u formatu `DD-MM-GGGG` (`dd-MM-yyyy`). Zadrži svu postojeću validaciju (npr. datum ne sme biti pre današnjeg pri dodavanju zadatka, jasne poruke o grešci, popup obaveštenja pri uspešnom dodavanju/brisanju) i zadrži CSS u odvojenim fajlovima. Ne menjaj `vibe/`, `spec/` i `tests/`.
> 2.  U `engineered/frontend` napravi sledeće UX i jezičke dorade bez promene API ugovora sa backend-om (`spec/spec.md`) i bez diranja foldera `vibe/`, `spec/` i `tests/`:
> Izbor datuma isključivo preko kalendara (bez ručnog kucanja):
    >  - U formi za dodavanje novog zadatka i u filteru po roku (`dueDate`) onemogući ručni unos teksta u polje za datum (koristi `readOnly` input ili klikabilno polje koje direktno otvara skriveni `<input type="date" />` preko `.showPicker()`, uz dugme za brisanje filtera datuma ako je izabran).
    > - Korisnik mora moći da izabere datum isključivo klikom na kalendar, dok se izabrani datum i dalje prikazuje korisniku u formatu `DD-MM-GGGG` i šalje backend API-ju u formatu `DD-MM-GGGG`.
> Prikaz prioriteta isključivo na srpskom jeziku:
    >- Ukloni engleske nazive iz UI-ja (umesto `Nizak (low)`, `Srednji (medium)`, `Visok (high)` prikazuj isključivo: `Nizak`, `Srednji`, `Visok` — i u padajućim menijima i na karticama/listi zadataka).
   >- U pozadini (u stanju/API sloju) vrednosti se i dalje mapiraju i šalju backend-u kao `"low"`, `"medium"` i `"high"`.
>Prikaz sortiranja isključivo na srpskom jeziku:
    >  - U padajućem meniju za sortiranje po roku ukloni `(asc)` i `(desc)` i prikaži isključivo: `Rastuće` i `Opadajuće`.
    > - U pozadini vrednosti se i dalje mapiraju i šalju backend API-ju kao query parametar `sort=asc` i `sort=desc`.
>Održavanje stilova i provera:
    >  - Zadrži sav CSS u odvojenim `.css` fajlovima od komponenti i proveri da `npm run build` prolazi bez grešaka.

   ![ENGINEERED — Uvođenje DatePickerField komponente](<docs/Screenshot 2026-12-08 225650.png>)
 
   ![ENGINEERED — Završni prikaz kalendara i lokalizovanih kontrola](<docs/Screenshot 2026-12-08 234412.png>)
 
## 4. Struktura repozitorijuma
 
```text
├── spec/
│   └── spec.md                  # specifikacija domena, polja, ruta, validacija i grešaka
├── vibe/                        # Verzija A (vibe coding — 1 prompt)
│   ├── backend/                 # TaskTrackerApi (.NET 10), TaskItem.cs, TaskStore.cs, Program.cs
│   └── frontend/                # React + JS frontend (App.jsx, TaskForm.jsx, TaskItem.jsx, tasksApi.js)
├── engineered/                  # Verzija B (AI-asistirano inženjerstvo po specifikaciji)
│   ├── backend/                 # TaskTrackerApi (.NET 10 Minimal API, TaskModels.cs, TaskValidation.cs, InMemoryTaskStore.cs)
│   └── frontend/                # React + JS (Vite), komponente, taskHelpers.js i odvojeni .css fajlovi
├── tests/                       # xUnit testovi (CreateAndValidationTests.cs, QueryPatchDeleteTests.cs, TaskApiTestFactory.cs)
├── prompts/
│   ├── vibe.md                  # log prompta i zapažanja za Verziju A
│   └── engineered.md            # log promptova, iteracija i zapažanja za Verziju B
├── docs/                        # screenshot-ovi i prateća dokumentacija
└── README.md
```
 
## 5. Pokretanje, testiranje i reprodukcija
 
### Provera verzija alata
 
```bash
dotnet --version
node -v
npm -v
```
 
### Testiranje
 
```bash
dotnet test tests/TaskTracker.Tests.csproj
```
 
### Pokretanje `engineered` verzije (`engineered/`)
 
Backend i frontend se pokreću u odvojenim terminalima, iz korena repozitorijuma.
 
```bash
# Backend (.NET 10 Minimal API)
cd engineered/backend
dotnet run
```
 
```bash
# Frontend (React + Vite)
cd engineered/frontend
npm install
npm run dev
```
 
Produkcioni build frontenda (iz foldera `engineered/frontend`):
 
```bash
npm run build
```
 
### Pokretanje `vibe` verzije (`vibe/`)
 
```bash
# Backend
cd vibe/backend
dotnet run
```
 
```bash
# Frontend
cd vibe/frontend
npm install
npm run dev
```
 
## 6. Poređenje rezultata (VIBE vs. ENGINEERED)
 
| Kriterijum | Vibe coding (`vibe/`) | AI-asistirano inženjerstvo (`engineered/`) |
|---|---|---|
| **Način rada** | 1 opšti prompt bez `spec/spec.md`, bez ručnog refaktorisanja | Iterativni promptovi po `spec/spec.md` + ciljane UX i jezičke dorade |
| **Broj promptova** | 1 | 3+ (backend + testovi, frontend, naknadne kalendar/UI iteracije) |
| **Vreme inicijalne izrade** | ~6 min (`21:53–21:59`, `2026-12-07`) | ~6 min za inicijalni backend (`19:58–20:04`, `2026-12-08`) + frontend i dorade |
| **Prolaznost `xUnit` testova** | Neusklađenost sa specifikacijom / test ugovorom | **21 / 21** prošlih testova |
| **Kvalitet koda i struktura** | Jednostavan i čitljiv prototip, ali sa pretpostavkama modela | Strukturiran po modulima i `spec/spec.md`, odvojeni `.css` fajlovi na frontend-u |
| **Validacije i greške** | Delimične / drugačije od ugovora u `spec/spec.md` | Stroge validacije (`DD-MM-GGGG`, opsezi, jedinstvenost) i JSON greške |
| **Bezbednost i stanje** | Osnovno in-memory čuvanje uz `Data/tasks.json` i početne primere | `System.Threading.Lock` skladište u memoriji i sekvencijalni `id` bez početnih test podataka |
| **Razumevanje sistema** | Brz uvid u osnovni tok, ali zahteva proveru skrivenih razlika | Visoka predvidljivost jer su ugovor, testovi i izmene eksplicitni |
 
## 7. Preduslovi i troškovi
 
- **Alat:** Google Antigravity IDE (`Antigravity Starter Quota` — free plan)
- **Model:** Gemini 4 Hydrogen
- **Hardver i okruženje:** .NET 10.0.403 SDK, Node.js v22.15.0, React
- **Procenjeni troškovi:** 0 USD
- **Datum provere uslova:** 2026-12-07
 
## 8. Ograničenja i upotreba AI-ja
 
- **Ograničenja eksperimenta:** `engineered/backend` čuva podatke isključivo u memoriji servera (bez trajne baze podataka i bez upisa u fajlove, uz gubitak podataka pri restartu), eksperiment je sproveden na jednom domenskom problemu (praćenje zadataka) uz jedan AI model (`Gemini 4 Hydrogen`) u okviru `Antigravity Starter Quota` besplatnog plana.
- **Upotreba AI-ja:** Google Antigravity (`Gemini 4 Hydrogen`) korišćen je za generisanje početne aplikacije u `vibe/`, implementaciju backend-a i frontend-a u `engineered/`, povezivanje sa `xUnit` testovima i izradu UX dorada, dok su specifikacija, evaluacija, provera rezultata i finalna dokumentacija vođeni i verifikovani od strane autora.
 
## 9. Zaključak
 
*Vibe coding* je odličan kada je cilj da se za nekoliko minuta dobije polazni prototip i proveri ideja, ali bez eksplicitne specifikacije i testova model donosi sopstvene pretpostavke, što može dovesti do odstupanja od zahteva i ugovora.
 
AI-asistirano inženjerstvo zahteva više pripreme i iterativne kontrole tj. pisanje specifikacije, oslanjanje na automatizovane testove i ciljane dorade, ali zauzvrat daje pouzdaniji, usklađeniji i održiviji sistem.
 
---
 
## 10. Literatura
 
1. Brooks, F. P. (1995). *The Mythical Man-Month: Essays on Software Engineering* (Anniversary Edition) — suštinske (*essential*) i slučajne (*accidental*) teškoće.
2. Zvanična dokumentacija za `.NET 10` i `ASP.NET Core Minimal APIs` (<https://learn.microsoft.com/dotnet/>)
3. Zvanična dokumentacija za `React` i `Vite` (<https://react.dev/>, <https://vite.dev/>)
4. Zvanična dokumentacija za `xUnit` (<https://xunit.net/>)
 