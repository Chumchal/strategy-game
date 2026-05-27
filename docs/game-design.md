# Game Design – Starořímská budovatelská strategie

## Koncept

Real-time budovatelská strategie zasazená do starověkého Říma. Hráč buduje a rozvíjí
osadu od malé farmy až po rozlehlou říši. Hra je čistě budovatelská bez bojového systému.

## Technické parametry

- **Pohled**: 2D izometrický
- **Mapa**: 60×60 izometrická mřížka
- **Režim hry**: Singleplayer (architektura připravená na budoucí multiplayer)
- **Herní čas**: Plynulý real-time s možností pauzy a nastavení rychlosti (1x, 2x, 3x)

## Suroviny

Hra obsahuje 6 základních surovin:

| Surovina | Popis | Hlavní zdroj |
|----------|-------|--------------|
| Jídlo | Základní potřeba obyvatel, umožňuje růst populace | Farma |
| Dřevo | Stavební materiál pro základní budovy | Pila |
| Kámen | Stavební materiál pro pokročilé budovy | Lom |
| Železo | Surovina pro nástroje a pokročilé stavby | Důl (odemčen v pozdějším věku) |
| Zlato | Měna pro obchod a údržbu budov | Obchod, daně |
| Vliv | Politický vliv pro postup do dalšího věku | Radnice, speciální budovy |

## Věkový systém

Hra má 5 věků. Postup do dalšího věku vyžaduje splnění podmínek (populace, budovy, suroviny).

| Věk | Název | Popis |
|-----|-------|-------|
| 1 | Osada | Začátek hry – základní přežití, farmaření |
| 2 | Vesnice | Rozvoj řemesel, specializace práce |
| 3 | Město | Urbanizace, veřejné budovy, obchod |
| 4 | Provincie | Správa území, politika, luxus |
| 5 | Říše | Vrchol civilizace, monumentální stavby |

## Populace a sociální třídy

Obyvatelstvo se dělí do tří sociálních tříd s různými potřebami:

### Otroci
- Základní pracovní síla
- Potřeby: Jídlo
- Práce: Těžba surovin, stavba budov

### Plebejci
- Střední třída, řemeslníci a obchodníci
- Potřeby: Jídlo, Obydlí, Voda
- Práce: Řemesla, obchod, údržba

### Patriciové
- Elita, správci a politici
- Potřeby: Jídlo, Luxusní obydlí, Voda, Zábava
- Přínos: Vliv, řízení, zvýšení efektivity

## Budovy

### Věk 1 – Osada (8 základních budov)

| Budova | Funkce | Produkuje/Poskytuje |
|--------|--------|---------------------|
| Farma | Produkce jídla | Jídlo |
| Pila | Zpracování dřeva | Dřevo |
| Lom | Těžba kamene | Kámen |
| Obydlí (insulá) | Bydlení pro obyvatele | Kapacita populace |
| Sklad | Ukládání surovin | Zvýšení kapacity skladování |
| Studna | Zásobování vodou | Voda (potřeba obyvatel) |
| Cesta | Propojení budov | Zrychlení přesunu, bonus k efektivitě |
| Radnice | Centrum osady | Vliv, správa, postup do dalšího věku |

### Věky 2–5
Budovy pro pozdější věky budou navrženy a přidány v dalších fázích vývoje.

## Náhodné události

Prozatím nejsou implementovány. Plánováno pro budoucí fázi:
- Přírodní katastrofy (sucho, požáry, záplavy)
- Epidemie
- Příchod obchodníků
- Slavnosti a svátky
- Politické události

## Budoucí rozšíření

- Multiplayer režim
- Náhodné události
- Budovy pro věky 2–5
- Obchodní systém
- Pokročilé politické mechaniky
