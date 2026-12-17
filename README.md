# Roman Offices, Ranks and Priesthoods

**Live page:** [Roman Offices, Ranks and Priesthoods on Winchester Rogue Traders](https://www.winchesterrtt.com/roman-offices). More Roman research tools: [People of the Roman World](https://www.winchesterrtt.com/roman-names), [Roman History Timeline](https://www.winchesterrtt.com/roman-history-timeline), [Roman Military Units and Postings](https://www.winchesterrtt.com/roman-military-units), [Roman Gods and Cults](https://www.winchesterrtt.com/roman-gods) and the [Winchester Rogue Traders home page](https://www.winchesterrtt.com/).

A searchable list of 778 civil and military offices, ranks and priesthoods of the Roman world, from the kings to the Byzantine Empire, Vickery. It is a companion to *People of the Roman World*, the Roman Military Units list and the Roman Gods list.

## What you can search

- **Office or rank:** any spelling or inscription abbreviation (COS, TR PL, PRAEF CASTR).
- **Holder:** the people known to have held the office.
- **Unit:** the army units where a rank is attested.
- **Words in the description:** what the office did, who was eligible, the god it served.
- **Filters:** period, culture, authority (civil, military, priesthood), subtype (each choice shortens the lists after it), cursus honorum, and a year the office was in use.
- **Sort:** by seniority (1 = the emperor, within each authority), name, start year or number of holders. Click a row for the full entry.

## How the site works

There is no server and no database. `index.html` and `app.js` read `data/offices.json` (about 1.2 MB) and search it in the browser. Five offices (Centurio, Consul, Decurio, Senator, Veteranus) have more holders than fit in one cell, so the page shows only the first part of their lists; the complete lists are in `Office_Holders_Full.txt` in the project folder. It is built from `Roman_Offices_and_Ranks.txt` by `scripts/build_site_data.py` in the `Roman_Offices` project folder.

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

Ancient texts: Ammianus Marcellinus, Arrian, Athenaeus, Cassius Dio, Cicero, Dio Chrysostom, Diogenes Laertius, Herodian, Josephus, Julian, Livy, Lucian, Philostratus, Plutarch, Seneca the Younger, Suetonius, Tacitus, Valerius Maximus and Xenophon were read in the digital editions of the Perseus Digital Library (https://www.perseus.tufts.edu/, CC BY-SA 4.0). Athenaeus is the translation by C. D. Yonge (1854). Letters of Cassiodorus: the translation by Thomas Hodgkin (1886), from Project Gutenberg. Coins: Online Coins of the Roman Empire (OCRE) and Coinage of the Roman Republic Online (CRRO), American Numismatic Society (https://numismatics.org/ocre/, ODbL 1.0). Aelius Aristides, Artemidorus, Galen, Libanius, Philo and Polyaenus were read in the First1KGreek editions of the Open Greek and Latin Project (CC BY-SA 4.0). Aurelius Victor, Claudius Mamertinus, Curtius Rufus, the Epitome de Caesaribus, Festus, Macrobius, Quintilian and Seneca the Elder were read in the Latin texts of the Tesserae Project (UB Public License 1.0). Other authors come from The Latin Library and from older translations, out of copyright. Facts were taken from these texts and put in new words.

&copy; 2026 Mark Vickery. Licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
