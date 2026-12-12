# Vibe coding — log promptova i zapažanja

## Osnovni podaci
- **Ciljni folder:** `vibe/`
- **Alat:** Google Antigravity (`Antigravity Starter Quota` - free plan)
- **Model:** Gemini 4 Hydrogen
- **Datum:** 2026-12-07
- **Vreme početka:** 21:53
- **Vreme završetka:**  21:59
- **Ukupan broj promptova:** 1
- **Korišćen `spec/spec.md`:** Ne 

## Korišćeni promptovi

### Prompt 1
> Napravi u folderu `vibe` jednostavnu full-stack web aplikaciju za praćenje zadataka: backend u .NET 10 Minimal API i frontend u React-u sa JavaScript-om.

**Rezultat rada i reakcija:**
- Prihvatio sam predložene izmene bez čitanja koda i bez ručnog refaktorisanja.
- U folderu 'vibe' kreirana su dva zasebna foldera 'backend' i 'frontend'. U okviru backend foldera kreirani su modeli, servis za skladištenje podataka i test podaci. U okviru frontend foldera kreirani su .jsx fajlovi koji predstavljaju kompnente. Takođe kreiran je i .css fajl, ali i .js fajl za API


## Zapažanja u odnosu na `spec.md`
- **Build / pokretanje:** Aplikacija radi iz prvog pokušaja.
- **Validacije i status kodovi:** 
1. (GET) Prilikom čitanja nepostojećeg taska ispravno se vraća status kod 404(Not Found). Pri čitanju postojećeg vraća se status kod 200(OK) i pronađeni objekat u JSON formatu.
2. (POST) Naslov se ispravno proverava. Iako je uneta dužina naslova veća od max. broja karaktera, ceo naslov uopšte ne dolazi do backenda, već se trimuje na frontendu. Rok za završetak taskova nije obavezan,a isto tako je i moguće kreirati taskove sa rokom pre današnjeg datuma. Moguća je i izmena postojećih taskova tako da je njihov rok izvršavanja u prošlosti. Kod kreiranja taskova jedino funkcionise validacija za proveru postojanja naslova. Unos "" ili "    " vraća status kod 400(Bad Request). Validacija za proveru dužine naslova uvek prolazi. 
3. (DELETE) Prilikom brisanja nepostojećeg taska ispravno se vraća status kod 404(Not Found). Pri brisanju postojećeg vraća se status kod 204(No Content).
4. (PUT) Prilikom uspešnog ažuriranja vraća se status kod 200(OK), i objekat u JSON formatu. Ako se pokuša ažuriranje taska sa nepostojećim ID dobija se status kod 404(Not Found). Prilikom ažuriranja moguće je postaviti datum pre današnjeg. 
5. (PATCH) Omogućava isključivo izmenu statusa taska. Ukoliko se menja status taska sa nepostojećim ID dobija se status kod404(Not Found). Pri uspešnoj izmeni dobija se status 200(OK) i ažurirani objekat u JSON formatu.
- **Razumevanje koda:** Kod jednostavan i lako razumljiv