# Water Part XII ("The 1900 AD Baseline"): chart, diagrams, cover and cards

Drawn by OAT on 2026-12-28 with `make_part12_figures.js`, in Part XI's styles
and sizes. Each figure has an article-width PNG and a `-phone.png` for narrow
screens. Needs puppeteer (from oat-tools) and Inter. The article has no tables.

## Chart

- `part12-chart-seaLevelMath` (data: the `.csv` beside it): section 3.
  - 4,500 km³ and 12.6 mm: Konikow (2011), global groundwater depletion
    1900–2008, <https://pubs.usgs.gov/publication/70036173>.
  - 5.5 mm: the article's proposal, 2,000 km³ held once, at Konikow's ratio
    (4,500 / 12.6 = about 360 km³ per mm).
  - 4.4 mm a year: NASA Sea Level Change,
    <https://sealevel.nasa.gov/understanding-sea-level/key-indicators/global-mean-sea-level/>.

## Diagrams (schematics, not to scale; recharge is the article's proposal)

- `part12-diagram-crustLoading`: section 1, "Lithospheric Counter-Weight" and
  "Seismic Damping". The measured 1–3 mm a year is Amos et al. (2014),
  <https://doi.org/10.1038/nature13275>. 2,000 gigatonnes is the weight of
  2,000 km³ of water. Earthquake risk from injection: USGS, cited in the article.
- `part12-diagram-trophicChain`: section 2, "The Chain". The steps are the
  article's; the short line under each is a plain-language gloss.
- `part12-diagram-hydraulicWall`: section 3, "The Hydraulic Wall". The 1965
  date is Orange County Water District, cited in the article. It shows no real
  place.

## Size comparison (text, not a figure)

- Executive Summary, "Tactical Buffer": what 2,000 km³ looks like.
  - About four years of the Mississippi: average discharge at the mouth is
    593,000 cubic feet per second, about 530 km³ a year, so 2,000 km³ is about
    3.8 years. That excludes the Atchafalaya; the whole system averages 651,000
    (about 580 km³ a year, 3.4 years). USGS, "Largest Rivers in the United
    States" (Open-File Report 87-242), <https://pubs.usgs.gov/of/1987/ofr87-242/>.
  - More than 50 Lake Meads: 28,945,000 acre-feet at elevation 1,221.4 feet,
    about 35.7 km³, so 2,000 km³ is about 56 of them. Bureau of Reclamation,
    Hoover Dam FAQ, <https://www.usbr.gov/lc/hooverdam/faqs/lakefaqs.html>.

## Cover

- `part12-cover-the1900AdBaseline.jpg` (1733 x 1300, the size of Part XI's
  cover): made with `make_part12_cover_quote.js`. Title and subtitle are the
  article's.
- Photo: stream from an artesian well in Kern County, California, and herd of
  cattle, 1888, by Carleton E. Watkins. Library of Congress, Prints and
  Photographs Division, LCCN 2006679268 (no known restrictions).
  [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Stream_from_an_artesian_well_in_Kern_County,_California,_and_herd_of_cattle_LCCN2006679268.jpg).
  Public domain in the United States.
- Changes: cropped, warm tint, darkened behind the text. The unedited photo is
  in `water-series/part-12/watkins-kern-county-artesian-stream-1888/`.

## Pull quote cards

Made with the same script, from the shared card design in oat-tools
(`extensions/table-tools/lib/pullquoteCard.js`). No outside imagery.

- `part12-pullquote-byBundlingWaterEnergyAndTransport.png`: Executive Summary.
- `part12-pullquote-theCorridorDoesNotFightWildfires.png`: section 2b.
- `part12-pullquote-nationsPayForTheEnergyAnd.png`: section 4.

License: OAT's own work, except the cover photo (public domain).
