# Slide Studio

Slide Studio je editor prezentací, kvízů a interaktivních show. Aplikace obsahuje také původní hotovou 92snímkovou prezentaci VÍM s moderátorskou režií.

## Hlavní části

- `/` — knihovna projektů, rychlé založení, šablony a vizuální editor.
- `/show/vim` — původní VÍM moderátorská režie a samostatné promítací okno.

Nové projekty se v první etapě ukládají do úložiště aktuálního prohlížeče (`localStorage`). Nejsou zatím synchronizovány mezi zařízeními ani uživateli. Při blokovaném úložišti aplikace zobrazí varování a data zůstanou dostupná pouze do zavření stránky.

## Editor

Editor nabízí plátno 16:9, seznam snímků, vlastnosti vybraného snímku, automatické ukládání a režim prezentování. Podporované typy snímků: titulní, text, obrázek, otázka se čtyřmi odpověďmi, odpočet a závěr. Snímky lze přidávat, duplikovat, mazat a přesouvat. U otázky se označuje správná odpověď; při prezentování se odhalí dalším stisknutím.

Obrázky lze vložit URL adresou nebo nahrát jako soubor do 2,5 MB. Uložené obrázky jsou v této verzi součástí lokálního projektu v prohlížeči. V editoru lze projekt stáhnout jako JSON zálohu.

## Původní prezentace VÍM

Původní projekt zůstal samostatný na `/show/vim`. Obsahuje 92 původních snímků plus úvodní video, zvukové ukázky, moderátorskou hudbu, časovače, kolo štěstí a synchronizaci s promítacím oknem.

Promítací režie vyžaduje dvě okna stejného prohlížeče na jednom počítači. Otevřete promítací okno, přesuňte ho na projektor a ponechte moderátorský panel na notebooku. Zvuk přehrává moderátorské okno.

Ovládání VÍM: šipky / mezerník pro změnu snímku, P pro přehrávání/pozastavení zvuku, R pro přehrání od začátku, F pro celou obrazovku, B pro zatemnění plátna a G pro přehled snímků.

## Vývoj

```sh
bun install
bun run dev
bun run lint
bun run test -- --maxWorkers=2
bun run build
```

Aplikace používá TanStack Start, React, TypeScript a Tailwind CSS. Publikování probíhá přes Lovable; commit do GitHubu sám o sobě nepublikuje produkční web.