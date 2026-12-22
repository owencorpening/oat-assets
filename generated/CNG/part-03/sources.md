# CNG Part 3 ("The Year America Breathed Again"): figures and pull quotes

Drawn by OAT on 2026-12-21 with `make_part03_figures.py` (this folder):
`python3 make_part03_figures.py <this folder>`. Needs matplotlib, Pillow,
Inter and Liberation Sans Italic. Charts follow the palette and type in
`oat-standards/standards/design-system.md`; pull quotes copy the look of
table-tools' pull quote renderer (`oat-standards/sops/actions/sop-blockquote-image.md`).

License: OAT's own work. The charts redraw public figures; no third-party
image is used.

## part03-chart-co2PerEnergy.png

- Data: kg CO2 per million Btu. Natural gas 53.06, motor gasoline 70.22,
  distillate fuel oil No. 2 (diesel) 73.96.
- Source: U.S. EPA, GHG Emission Factors Hub (2024), Table 1, Stationary
  Combustion. https://www.epa.gov/system/files/documents/2024-02/ghg-emission-factors-hub-2024.pdf
  (U.S. government work, public domain.) Checked 2026-12-21.
- Derived: natural gas is 24.4% below gasoline and 28.3% below diesel for
  the same energy. Combustion factors only; engine efficiency and methane
  leakage change real-vehicle results.

## part03-chart-transitBusFuel.png

- Data: `part03-chart-transitBusFuel.csv` (bus counts as published, and the
  shares drawn). Natural gas includes CNG and LNG; "other" includes battery
  electric, hydrogen and propane.
- Source: U.S. DOE Alternative Fuels Data Center, "Transit Buses by Fuel
  Type", https://afdc.energy.gov/data/10302, derived from Tables 21 and 34 in
  Appendix A of APTA's 2023 Public Transportation Fact Book. Read 2026-12-21.
- Shares: natural gas 15.6% (2007), 30.1% (2020 peak), 25.7% (2023);
  diesel 79.8% to 48.5%; hybrid 18.3% (2023).
- Left out: 2012, 2021 and 2022. APTA published no fuel shares for those
  years. AFDC fills them in (2012 is the average of 2011 and 2013; 2021 and
  2022 reuse 2020's percentages), per the notes in its spreadsheet. The chart
  shows gaps instead.
- Which AFDC numbers: the spreadsheet linked from the page ("Transit Buses"
  and "Calculations" sheets, "Last updated September 2025"). The page's own
  chart and table, fed by the spreadsheet's hidden "Condensed" sheet, still
  show different 2018-2021 values. We use the visible sheets because their
  "Calculations" sheet shows the working: Table 34 percent x Table 21 buses.
- Corrected 2026-12-21: 2018-2021 switched from the page's values to the
  spreadsheet's (#43). Corrected 2026-12-22: 2012, 2021 and 2022 removed.

## Pull quotes (verbatim from the draft)

- `part03-pullquote-cngConversionBaysHadReplacedShuttered.png`:
  "CNG conversion bays had replaced shuttered car dealerships."
- `part03-pullquote-theKindOfProblemsYouCan.png`:
  "The kind of problems you can fix with a wrench and an invoice, not a treaty."
