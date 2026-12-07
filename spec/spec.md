# Specifikacija: praćenje zadataka

## Cilj
Jednostavna veb aplikacija za praćenje izvršenja zadataka.

## Zadatak
| Polje | JSON ime | Pravilo |
|---|---|---|
| Identifikator | id | ceo broj, dodeljuje ga server |
| Naslov | title | obavezan, najviše 100 znakova, ne sme biti samo razmaci |
| Opis | description | opcion, najviše 500 znakova |
| Rok | dueDate | obavezan, datum u formatu GGGG-MM-DD |
| Prioritet | priority | "low", "medium" ili "high"; podrazumevano "medium" |
| Status | done | true ili false; novi zadatak je false |

## Funkcionalnosti
- Dodavanje zadatka
- Prikaz liste i detalja jednog zadatka
- Izmena naslova, opisa, roka i prioriteta (po istim pravilima kao pri dodavanju)
- Označavanje kao završen ili nezavršen
- Brisanje zadatka
- Filtriranje: svi, završeni, nezavršeni
- Filtriranje po tačnom datumu roka
- Sortiranje po roku, rastuće ili opadajuće

## API
| Ruta | Uspeh | Greške |
|---|---|---|
| POST /api/tasks | 201 i napravljen zadatak | 400 za neispravne podatke |
| GET /api/tasks | 200 i lista | 400 za neispravan parametar |
| GET /api/tasks/{id} | 200 i zadatak | 404 |
| PATCH /api/tasks/{id} | 200 i zadatak | 400, 404 |
| DELETE /api/tasks/{id} | 204 | 404 |

PATCH prima bilo koje od polja title, description, dueDate, priority i done.
Izostavljeno polje ostaje isto, a prazan opis ("") briše opis.
Ako je ijedno poslato polje neispravno, vraća se 400 i ništa se ne menja.

Parametri za GET /api/tasks (mogu se kombinovati):
- done=true ili false
- dueDate=GGGG-MM-DD
- sort=asc ili desc (po roku, podrazumevano asc)

## Tehnologije
- Backend: .NET 10, ASP.NET Core Minimal API
- Frontend: React sa JavaScript-om; CSS u odvojenim fajlovima od komponenti
- Testovi: xUnit

## Čuvanje podataka
Samo u memoriji servera, bez baze i fajlova. Podaci se gube pri restartu.
Istovremeni zahtevi ne smeju da pokvare podatke.

## Van obima
Prijava korisnika, logovanje, notifikacije.
