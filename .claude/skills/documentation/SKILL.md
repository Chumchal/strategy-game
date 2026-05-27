---
name: documentation
description: Tento skill definuje standardní styl dokumentace a komentářů v projektu.
---

## Jazyk komentářů

Komentáře píši **česky**. JSDoc tagy (`@param`, `@returns`) zůstávají anglicky, ale jejich popis je česky.

---

## Základní pravidla

- Za žádných okolností nezasahuj do funkce kód!
- Komentáře jsou **stručné a výstižné**. Neměly by být zbytečně dlouhé, ale měly by jasně vysvětlit záměr kódu.
- Komentáře se zaměřují na **proč** a **co** kód dělá, ne na **jak**. Neopisují syntaxi, ale záměr a účel.
- Komentáře jsou **nad** kódem, který popisují, ne vedle nebo pod ním.
- Existující komentáře nemaž ani neměn.

---

## Pravidla pro typy (type alias)

Každá skupina příbuzných typů dostane jednu úvodní řádkovou poznámku s `//** */` nebo `//`:

```typescript
// Success response types for API calls
type ResourceResponse = SuccessGetOne<"information-system", ResourceData>;
type ResourcesResponse = SuccessGetAll<"information-systems", ResourceData[]>;
```

Složitější typy (se strukturou) dostanou komentář vysvětlující jejich účel:

```typescript
// Data pro Zobrazení a Editaci záznamu (VIEW/EDIT)
type EditData = CreateData & {
  resourceData: ResourceData;
};
// Data pro List (Tabulku)
type ListData = CreateData & {
  resourcesData: ResourceData[];
};
```

Typy Props dostávají komentář s popisem k čemu slouží (jaký scénář pokrývají):

```typescript
// Props structure for Create data fetching
type CreateProps = { purpose: "create" };
// Props structure for creating a subordinate IS (needs parent IS UUID)
type CreateSubProps = {
  purpose: "create-sub";
  uuid: uuid;
};
```

---

## JSDoc pro exportované funkce

Hlavní exportovaná funkce dostane plný JSDoc blok:

```typescript
/**
 * Stručný popis funkce — co dělá a na jakém principu. Zmínit přetížení pokud existuje.
 * @param {TypParametru} nazevParametru - Popis co parametr určuje / obsahuje.
 * @returns {Promise<TypNávratu>} - Popis co funkce vrací a za jakých podmínek.
 */
```

Příklad ze vzorového souboru:

```typescript
/**
 * Tzv. přetížená funkce pro získávání dat pro stránku informačních systémů. Na základě účelu načítá buď data pro vytvoření záznamu, zobrazení/editaci konkrétního záznamu nebo seznam záznamů.
 * @param {CreateProps | CreateSubProps | EditProps | ListProps} props - Parametry pro načítaní dat, které určují účel načítaní (create, create-sub, edit/view, list) a případně UUID záznamu.
 * @returns {Promise<Data>} - Vrací data ve formátu odpovídajícím účelu načítaní nebo chybovou strukturu v případě neúspěchu.
 */
```

- I když si budeš myslet že: "Hint odstraněn — JSDoc typy jsou zbytečné" tak postupuj dle vzoru.

---

## Sekční komentáře uvnitř funkce

Logické bloky uvnitř funkce se oddělují formátem `// ---- Popis sekce ----`:

```typescript
// ---- Vrácení dat pro vytvoření záznamu ("create") ----
if (props.purpose === "create") { ... }

// ---- Vrácení dat pro vytvoření podřízeného záznamu nebo zobrazení/editaci záznamu ----
if (props.purpose === "create-sub" || ...) { ... }

// ---- Vrácení dat pro zobrazení seznamu záznamů ("list") ----
if (props.purpose === "list") { ... }
```

---

## Inline komentáře nad bloky kódu

Krátké vysvětlující komentáře předcházejí logické skupiny příkazů. Popisují **záměr**, ne syntaxi:

```typescript
// Získání API a frontend URL pro daný resource z konfigurace
const resourceSetting = getResourcePropertys("information-systems");

// Načtení pomocných dat z API, která jsou potřebná pro všechny účely načítaní
const empsFromAPI = await getAll<EmpsResponse>(...);

// Obsluha chybových stavů pomocných dat
if (!empsFromAPI || empsFromAPI.status === "error") { ... }

// Redukce zaměstnanců pouze na potřebná data
const employeesData: ReducedEmp[] = empsFromAPI.data.employees.map(...);

// Společná základní data pro všechny účely
const baseData: CreateData = { ... };
```

---

## Komentáře uvnitř HTML kódu

- Unvitř dlouhého HTML kódu obsahujícího více bloků v komponentách použij komentování jednotlivých bloků
- Komentuj funkci, nebo účel bloku jasně a krátce:

```typescript (JSX)
{/* Editovat */}
      <div className="rounded-lg bg-muted/50 px-3 py-2">
        ...
      </div>
{/* Nový IS */}
      <Button asChild className="w-full justify-start gap-2" title="Vytvoř nový IS">
        ...
      </Button>
```

---

## Co nekomentovat

- Triviální jednořádkové operace, kde je záměr jasný z kódu
- Importy (žádné komentáře nad importy)
- Každý jednotlivý řádek — komentáře jsou nad **skupinami**, ne nad řádky

---

## Shrnutí vzoru

| Co                         | Formát                                 |
| -------------------------- | -------------------------------------- |
| Skupina typů               | `// Krátký popis` nad skupinou         |
| Typ s účelem/strukturou    | `// Popis (ZKRATKA)` nad typem         |
| Exportovaná funkce         | Plný JSDoc blok (česky)                |
| Sekce uvnitř funkce        | `// ---- Popis sekce ----`             |
| Logický blok kódu          | `// Jednořádkový popis záměru`         |
| Záchranná větev (fallback) | `// Pokud není splněn žádný z výše...` |
