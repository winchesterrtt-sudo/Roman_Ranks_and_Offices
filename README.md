# Roman Offices, Ranks and Priesthoods

**Live page:** [Roman Offices, Ranks and Priesthoods on Winchester Rogue Traders](https://www.winchesterrtt.com/roman-offices). More Roman research tools: [People of the Roman World](https://www.winchesterrtt.com/roman-names), [Roman History Timeline](https://www.winchesterrtt.com/roman-history-timeline), [Roman Military Units and Postings](https://www.winchesterrtt.com/roman-military-units), [Roman Gods and Cults](https://www.winchesterrtt.com/roman-gods) and the [Winchester Rogue Traders home page](https://www.winchesterrtt.com/).

A searchable list of 639 civil and military offices, ranks and priesthoods of the Roman world, from the kings to the Byzantine Empire, by Mark Vickery. It is a companion to *People of the Roman World*, the Roman Military Units list and the Roman Gods list.

## What you can search

- **Office or rank:** any spelling or inscription abbreviation (COS, TR PL, PRAEF CASTR).
- **Holder:** the people known to have held the office.
- **Unit:** the army units where a rank is attested.
- **Words in the description:** what the office did, who was eligible, the god it served.
- **Filters:** period, culture, authority (civil, military, priesthood), subtype (each choice shortens the lists after it), cursus honorum, and a year the office was in use.
- **Sort:** by seniority (1 = the emperor, within each authority), name, start year or number of holders. Click a row for the full entry.

## How the site works

There is no server and no database. `index.html` and `app.js` read `data/offices.json` (about 1.1 MB) and search it in the browser. Seven offices (Consul, Senator, Praetor, Decurio, Proconsul, Centurio, Veteranus) have more holders than fit in one cell, so the page shows only the first part of their lists; the complete lists are in `Office_Holders_Full.txt` in the project folder. It is built from `Roman_Offices_and_Ranks.txt` by `scripts/build_site_data.py` in the `Roman_Offices` project folder.

## Files

- `index.html`, `app.js`: the page.
- `data/offices.json`: the data.
- `LICENSE`, `README.md`, `readme.txt`, `SEO_Info.txt`, `.nojekyll`: licence, descriptions, web page names and a GitHub Pages setting.

## Updating the site

1. Edit the offices in the project's scripts and rebuild the list (`python -I scripts\build_offices.py`).
2. Run `python -I scripts\build_site_data.py` in the project folder.
3. Upload the changed files in `WebFiles` to the GitHub repository.

## Putting it on GitHub Pages

1. Use the public repository `Roman_Ranks_and_Offices` (https://github.com/winchesterrtt-sudo/Roman_Ranks_and_Offices).
2. Upload everything inside `WebFiles` (index.html, app.js, data, LICENSE, README.md, .nojekyll) to the root.
3. Settings, then Pages: deploy from the `main` branch, `/ (root)` folder.
4. Embed it in Squarespace with the code in `SEO_Info.txt`.

&copy; 2026 Mark Vickery. Licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
