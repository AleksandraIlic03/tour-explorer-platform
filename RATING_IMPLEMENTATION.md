# Rating Management - Implementacija

## Pregled funkcionalnosti

Ova implementacija omogućava autorima i turistima da ocene aplikaciju (1-5 zvezdica) sa opcionim komentarom, dok administrator može da vidi sve ocene.

## Arhitektura (@Input/@Output mehanizam)

### Parent komponenta: `RatingsComponent`
- **Odgovornost:** Prikazuje listu ocena i upravlja komunikacijom sa servisom
- **Lokacija:** `src/app/feature-modules/stakeholders/ratings/`

### Child komponenta: `RatingFormComponent`
- **Odgovornost:** Forma za dodavanje/izmenu pojedinačne ocene
- **Lokacija:** `src/app/feature-modules/stakeholders/rating-form/`

#### @Input dekorator
```typescript
@Input() rating: Rating | null = null;
```
- Parent prosleđuje postojeću ocenu kada korisnik klikne "Uredi"
- Ako je `null`, forma je u režimu dodavanja nove ocene

#### @Output dekoratori
```typescript
@Output() ratingSubmitted = new EventEmitter<{ score: number; comment: string }>();
@Output() cancelled = new EventEmitter<void>();
```
- `ratingSubmitted`: Emituje podatke forme nazad parent-u za kreiranje/izmenu
- `cancelled`: Obaveštava parent da je korisnik odustao od izmene

### Komunikacija Parent ↔ Child

**Parent → Child (Property Binding):**
```html
<app-rating-form [rating]="editingRating">
```

**Child → Parent (Event Binding):**
```html
<app-rating-form
  (ratingSubmitted)="onRatingSubmitted($event)"
  (cancelled)="onFormCancelled()">
```

## Struktura fajlova

```
stakeholders/
├── model/
│   └── rating.model.ts
├── ratings/
│   ├── ratings.component.ts       (Parent)
│   ├── ratings.component.html
│   └── ratings.component.css
├── rating-form/
│   ├── rating-form.component.ts   (Child - @Input/@Output)
│   ├── rating-form.component.html
│   └── rating-form.component.css
└── ratings.service.ts
```

## Kriterijumi zadatka

### A. Nova komponenta dodata (4 boda) ✅
- **RatingFormComponent** - nova child komponenta
- Koristi `@Input` za prijem podataka od parent-a
- Koristi `@Output` za emitovanje događaja ka parent-u
- Validacija: ocena mora biti 1-5

### B. Servis proširen (1 bod) ✅
- `RatingsService` ima sve CRUD operacije:
  - `getAll()` - GET
  - `create()` - POST
  - `update()` - PUT
  - `delete()` - DELETE

## Testiranje

### Scenario 1: Dodavanje ocene
1. Uloguj se kao autor/turista
2. Idi na "Ocene"
3. Popuni formu (ocena + komentar)
4. Klikni "Pošalji ocenu"
5. ✅ Parent prima podatke preko `@Output` i poziva servis
6. ✅ Success poruka se prikazuje

### Scenario 2: Izmena ocene
1. Klikni "Uredi" na postojećoj oceni
2. ✅ Parent prosleđuje Rating objekat child-u preko `@Input`
3. ✅ Forma se popunjava postojećim podacima
4. Izmeni podatke i klikni "Sačuvaj izmene"
5. ✅ Child emituje `ratingSubmitted` događaj
6. ✅ Parent hvata događaj i ažurira ocenu

### Scenario 3: Odustajanje od izmene
1. Klikni "Uredi"
2. Klikni "Odustani"
3. ✅ Child emituje `cancelled` događaj
4. ✅ Parent resetuje `editingRating` na `null`

### Scenario 4: Brisanje ocene
1. Klikni "Obriši"
2. ✅ Ocena se briše
3. ✅ Success poruka

### Scenario 5: Admin pregled
1. Uloguj se kao admin
2. Klikni "Pregled ocena"
3. ✅ Vidi sve ocene (Korisnik ID, Ocena, Komentar)

## Funkcionalni zahtevi

✅ Autori i turisti mogu da ocene aplikaciju (1-5)  
✅ Opciono ostave komentar  
✅ Sistem beleži vreme (backend)  
✅ Administrator vidi listu svih ocena  
✅ Autori/turisti mogu da izmene svoju ocenu  
✅ Autori/turisti mogu da obrišu svoju ocenu  

## Napomene

- Forma validira da ocena mora biti između 1-5
- Samo vlasnik ocene može da je menja/briše (`canEdit()`)
- Admin ne može da ocenjuje, samo da vidi liste ocena
- Success/error poruke informišu korisnika o rezultatu operacije
