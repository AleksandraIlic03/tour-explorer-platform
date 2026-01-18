# Copilot Instructions

1. Boje i promenljive se uzimaju iskljucivo iz css variabli koje se preuzimaju iz root definicija smestenih u style.css.
2. Globalni font je Poppins, ne postavljati rucno font-family u komponentama.
3. Main header sadrzi Naslov i dugmad poravnata desno, ako se dodaje element u header treba da bude poravnat preko flex
4. Subheader sadrzi navigaciona dugmad, koristi se na stranicama koje zahtevaju navigacioni meni.
5. Dugmad moraju koristiti Angular Material klase: mat-mdc-raised-button i mat-mdc-button. Ne menjati hover efekte u komponentama, SVG ikonice u dugmadima moraju biti iste boje kao tekst u dugmetu.
6. Svi elementi koji imaju zaobljenja koriste var(--radius).
7. Kartice i toolbarovi koriste samo globalno definisanu senku.
8. Boju teksta birati u zavisnosti od pozadine.
9. Ne definisati inline stilove – sve ide u style.css ili u stylesheet komponente.
10. Svaka komponenta mora izgledati dosledno u odnosu na ostatak UI-a (alignment, spacing, veličine fontova).
11. Koristiti flexbox ili grid za raspored elemenata, izbegavati korišćenje fiksnih veličina i pozicioniranja.
12. Sve labele moraju biti na engleskom jeziku.
13. Svaka forma za unos mora imati jasno označene labele i placeholder-e, i da nakon uspesne akcije prikazuje toast notifikaciju, (iz src/app/shared/toasts), i da prvo odvede na prikaz sa svim podacima, pa tek onda prikazuje toast.
14. Hocu da se koriste ikonice sto vise moze, bez tekstualnih dugmadi, i da na hover prikazuje tooltip sa opisom akcije.
