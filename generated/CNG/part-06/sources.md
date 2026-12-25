# CNG Part 6 (California): charts

Drawn by OAT on 2026-12-24 with `make_part06_charts.py` (this folder):
`python3 make_part06_charts.py <this folder>`. Needs matplotlib and Inter.
Palette and type follow `oat-standards/standards/design-system.md`.

License: OAT's own work. The charts redraw public figures; no third-party
image is used.

## part06-chart-caPrices.png

- Data: `part06-chart-caPrices.csv`, January 2025 to November 2026.
- Gasoline: U.S. EIA, California All Grades All Formulations Retail Gasoline
  Prices, monthly. https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?n=PET&s=EMM_EPM0_PTE_SCA_DPG&f=M
  (released 2026-12-22, read 2026-12-24).
- Home gas: U.S. EIA, California Price of Natural Gas Delivered to Residential
  Consumers, monthly. https://www.eia.gov/dnav/ng/hist/n3010ca3m.htm
  (released 2026-11-30, read 2026-12-24). April, May and September 2026 are
  marked NA and later months aren't out; the chart leaves them blank.
- Derived: dollars per thousand cubic feet × 0.12357 = dollars per
  gallon-equivalent (123.57 cubic feet, https://afdc.energy.gov/fuels/properties).
  Gas only: the compressor's electricity is not in it.

## part06-chart-carbCngKits.png

- Data: `part06-chart-carbCngKits.csv`, counted by OAT from CARB's list of
  certified alternative fuel retrofit systems for 1994 and newer vehicles,
  "Last Updated: December 16th, 2026", read 2026-12-24.
  https://ww2.arb.ca.gov/sites/default/files/aftermarket/altfuel/altfuelsys04.pdf
- Counted: every row with fuel "CNG", by model year, 2012 on. PC and LDT are
  "car or light truck"; MDV, MDE and HDE are "medium or heavy". One system can
  have several rows, one for each engine family. CNG/diesel systems are left out.
- The 2013 car-or-light-truck row is BAF Technologies B-52-2 (Ford, LDT). No
  row for a later model year is a PC or LDT running on CNG.
- A certificate on the list doesn't mean the kit is still sold.

The two `part06-table-*.png` files are from an earlier draft. Their figures
don't hold for California, and the article doesn't use them.
