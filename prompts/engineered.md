# AI-asistirano inženjerstvo 

## Osnovni podaci
- **Ciljni folder:** `engineered/`
- **Alat:** Google Antigravity (`Antigravity Starter Quota` - free plan)
- **Model:** Gemini 4 Hydrogen
- **Datum:** 2026-12-08
- **Vreme početka:** 19:58
- **Vreme završetka:** 20:04
- **Ukupan broj promptova:** 3
- **Korišćen `spec/spec.md`:** Da

## Korišćeni promptovi

### Prompt 1 (Backend — .NET 10 Minimal API + povezivanje sa `xUnit` testovima)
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

**Rezultat rada i reakcija:**
- U okviru `engineered/backend` slično kao i kod vibe backend dela generisan je model, servis za čuvanje podataka, ali ovog puta nije bilo generisanih test podataka(taskova). Svi testovi iz `test/` uspešno su prošli. Nije bilo nikakvih ručnih izmena koda.

### Prompt 2 (Frontend — React + JS, CSS u odvojenim fajlovima)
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

**Rezultat rada i reakcija:**
- Frontend uspešno generisan, radi tačno po specifikaciji, ali ima par malih propusta:
    1. Datum se unosi kao string, očekivalo se unošenje preko kalendara
    2. Filter po roku se takođe unosi kao string
    3. Prioritet je dat u formatu Prioritet(SRB)/Priority(ENG) čak iako se u specs.md nigde ne zahteva upotreba oba jezika. Vizuelno odaje loš utisak.
    4. Sortiranje je navedeno u obliku Rastuće(asc) i Opadajuće(desc). Dovoljno je bilo koristiti samo Rastuće tj. Opadajuće s obzirom da je cela stranica na srpskom jeziku.

### Naknadni promptovi (dorade / ispravke rubnih slučajeva)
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



## Zapažanja u odnosu na `spec.md`
- **Build / pokretanje:** Aplikacija radi iz prvog pokušaja
- **Validacije i status kodovi:** Validacija i status kodovi ispravni i u skladu sa specs.
- **Rezultat `xUnit` testova:** 21/21
- **Razumevanje i struktura koda:** Struktura gotovo identična kao i kod vibe koda, iako je promp poslat u drugom četu. Kod jednostavan, ali dosta veći u odnosu na vibe.