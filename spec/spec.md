# Specifikacija: praćenje zadataka

## Cilj
Jednostavna veb aplikacija za praćenje izvršenja zadataka.

## Zadatak
| Polje | JSON ime | Pravilo |
|---|---|---|
| Identifikator | id | pozitivan ceo broj (`>= 1`), dodeljuje ga server sekvencijalno |
| Naslov | title | obavezan; nakon uklanjanja vodećih i pratećih razmaka (`Trim`) mora imati 1–100 znakova (ne sme biti prazan niti samo razmaci); mora biti jedinstven među postojećim zadacima (bez obzira na velika/mala slova i vodeće/prateće razmake) |
| Opis | description | opcion; najviše 500 znakova; prazan string (`""`) ili `null` čuva se kao `null` |
| Rok | dueDate | obavezan; validan kalendarski datum u formatu `DD-MM-GGGG` (npr. `30-02-2026` ili `2026-12-10` su neispravni); pri kreiranju novog zadatka ne sme biti pre današnjeg datuma |
| Prioritet | priority | `"low"`, `"medium"` ili `"high"` (prihvata velika i mala slova pri unosu, npr. `"Low"`, `"LOW"`, `"low"`, ali se uvek pamti i vraća kao mala slova); podrazumevano `"medium"` ako je izostavljeno |
| Status | done | `true` ili `false`; novi zadatak je podrazumevano `false` |

## Funkcionalnosti
- Dodavanje zadatka (uz proveru jedinstvenosti naslova i datuma koji nije pre današnjeg)
- Prikaz liste (sa paginacijom) i detalja jednog zadatka
- Izmena naslova, opisa i prioriteta (po istim pravilima validacije i jedinstvenosti naslova kao pri dodavanju)
- Označavanje zadatka kao završen ili nezavršen
- Brisanje zadatka
- Filtriranje: svi, završeni (`done=true`), nezavršeni (`done=false`)
- Filtriranje po tačnom datumu roka (`dueDate=DD-MM-GGGG`)
- Sortiranje po roku (`dueDate`), rastuće (`asc`) ili opadajuće (`desc`), uz deterministički sekundarni redosled po `id` rastuće
- Paginacija liste zadataka u frontend aplikaciji

## API
| Ruta | Uspeh | Greške |
|---|---|---|
| `POST /api/tasks` | `201 Created` i napravljen zadatak (uz `Location` zaglavlje) | `400 Bad Request` za neispravne podatke ili dupliran naslov |
| `GET /api/tasks` | `200 OK` i lista zadataka | `400 Bad Request` za neispravan query parametar |
| `GET /api/tasks/{id}` | `200 OK` i zadatak | `400` ako `id` nije pozitivan ceo broj; `404` ako zadatak ne postoji |
| `PATCH /api/tasks/{id}` | `200 OK` i ažuriran zadatak | `400` za neispravan `id`, podatke ili dupliran naslov; `404` ako zadatak ne postoji |
| `DELETE /api/tasks/{id}` | `204 No Content` | `400` ako `id` nije pozitivan ceo broj; `404` ako zadatak ne postoji |

### Pravila za `PATCH /api/tasks/{id}`
- Prima bilo koju kombinaciju polja: `title`, `description`, `priority`, `done`.
- Izostavljeno polje zadržava postojeću vrednost.
- Slanje `description: ""` ili `description: null` briše opis (postavlja ga na `null`).
- Ako se menja `title`, novi naslov ne sme se poklapati sa naslovom bilo kog drugog postojećeg zadatka (poređenje bez obzira na velika/mala slova nakon `Trim`).
- Ako se menja `priority`, prihvataju se velika i mala slova (npr. `"High"`, `"HIGH"`, `"high"`), a u stanju se čuva kao mala slova (`"high"`).
- **Atomičnost:** Prvo se proverava postojanje zadatka (`404` ako ne postoji), zatim se validiraju sva poslata polja. Ako je ijedno poslato polje neispravno (ili naslov već postoji kod drugog zadatka), vraća se `400 Bad Request` i **nijedno polje se ne menja**.

### Parametri za `GET /api/tasks` (mogu se kombinovati)
- `done=true` ili `false` (bilo koja druga vrednost vraća `400`)
- `dueDate=DD-MM-GGGG` (mora biti validan kalendarski datum u formatu `DD-MM-GGGG`, inače `400`)
- `sort=asc` ili `desc` (po polju `dueDate`, podrazumevano `asc`; ako dva zadatka imaju isti `dueDate`, sortiraju se po `id` rastuće; bilo koja druga vrednost vraća `400`)

### Format greške
- Svaki odgovor sa statusom `400` ili `404` vraća JSON objekat sa jasnom porukom o grešci (npr. `{ "error": "..." }` ili standardni `ProblemDetails`).

## Frontend zahtevi
- Prikaz liste zadataka sa jasnim statusom (`done`), rokom (`dueDate` u formatu `DD-MM-GGGG`) i prioritetom (`priority`).
- **Paginacija:** Frontend mora da omogući pregled po stranicama (kontrole za prelazak između stranica, prikaz trenutne/ukupne stranice, i po želji izbor veličine stranice).
- Forma za dodavanje novog zadatka i kontrola za izmenu / brisanje / promenu statusa postojećeg zadatka.
- Kontrole za filtriranje (po statusu i datumu) i sortiranje (po roku rastuće/opadajuće).
- **Obaveštenja korisniku (UI feedback):**
  - Pri uspešnom dodavanju ili brisanju zadatka korisnik dobija obaveštenje preko **popup prozora** (modal/toast/dialog obaveštenje u UI-ju).
  - Pri grešci (npr. prazan naslov, datum pre današnjeg, dupliran naslov ili greška sa API-ja) korisnik se obaveštava prateći standardnu UX konvenciju (jasna poruka greške vezana za formu/polje/akciju i/ili odgovarajuće upozorenje, bez „gutanjа“ greške).
- Omogućen CORS na backend-u za lokalni razvojni port frontend aplikacije.

## Tehnologije
- Backend: `.NET 10`, ASP.NET Core Minimal API
- Frontend: `React` sa JavaScript-om; CSS u odvojenim fajlovima od komponenti
- Testovi: `xUnit`

## Čuvanje podataka i konkurentnost
- Samo u memoriji servera, bez baze podataka i fajlova (podaci se gube pri restartu).

## Van obima
Prijava korisnika, logovanje, notifikacije.
