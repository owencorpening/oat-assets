# Image provenance: what is still missing

Checked 2026-12-24 with oat-tools' `tools/assets/validate-provenance.js`.
Before: 235 of 297 image folders lacked a provenance file
([provenance-before.json](provenance-before.json)). Now: 8.

A `url.txt`, `license.txt` or `photographer.txt` was written only when it could
cover every picture in the folder. What is known about the rest is below.

## Look at these first: live articles

1. **CNG Manifesto, Figure 1 (downtown Fresno).** Credited "Chewbacca2101, CC BY-SA 4.0". Wikimedia Commons [deleted the photo on 2026-08-10](https://commons.wikimedia.org/wiki/Commons:Deletion_requests/Downtown_Fresno_Skyline_With_Mountains.jpg_and_derivatives) as a copyright violation: a professional photographer said it was their non-free photo. There is no license to use it. Also in the CNG Manifesto carousel. Replace it.
2. **The bridge photo in the article header.** It is Randall Metting's, from [their 2012 post](https://randallmetting.com/2012/07/11/bridge-over-excellent-water/) (`cimg0773.jpg`), with the tagline added. 13 published articles have it in their source. No permission is recorded here, and the page states no license. Say if you have permission; if not, ask or replace it.
3. **Aquifer Restoration Manifesto, cover and figure.** The caption says "Nile Bend, Egypt, October 2000 ... Jesse Allen; Landsat-7". The picture is NASA's [Egypt, 5 February 2003](https://commons.wikimedia.org/wiki/File:Egypt_-_2003_-_MODIS.jpg), by Jacques Descloitres, MODIS Rapid Response Team, NASA/GSFC. It is public domain, so only the caption, alt text and carousel are wrong.
4. **Water Part VIII, Figure 1 and cover.** Credited "Image: NuScale Power", with no license or permission recorded. It is a company picture, so ask NuScale or find its press terms.
5. **Water Part IV, Figure 2 (Tigris-Euphrates).** The caption's source is a Britannica page. No permission is recorded.

## Folders that still fail the check

### With a picture in a live article

#### `generated/water-series/manifesto`

- **Missing:** license.txt, photographer.txt
- **Known:** `nileBendNasa.jpg` is public domain, by Jacques Descloitres, MODIS Rapid Response Team, NASA/GSFC (pixels compared with the Commons copy). `Downtown_Fresno_with_mountains_.jpg` is the deleted Fresno photo, byte for byte the one in `CNG/manifesto/downtownFresnoSierraNevada`.
- **Looked:** NASA Earth Observatory, Visible Earth, Wikimedia Commons and its deletion log.
- **Would settle it:** deleting the unused Fresno copy here, once the article has another photo.

#### `generated/water-series/common`

- **Missing:** url.txt, license.txt, photographer.txt
- **Known:** `truck-illustration.webp` is the NuScale Power picture (Part VIII carousel). `MEWIS.png` (Part III carousel) and `enforcing-neutrality.png` were made or edited with Google AI, says their own metadata, which names no model.
- **Not known:** where `watershed-diagnostic.png` (a table) and `series-index.jpg` (a Substack share card with a portrait) were made, and who took the portrait.
- **Looked:** embedded metadata, commit 7d0c6e2 (merged from the old graphics repo, no notes), oat-content.
- **Would settle it:** NuScale's terms, and Owen saying who took the portrait and made the table.

#### `generated/water-series/part-08`

- **Missing:** url.txt, license.txt
- **Known:** `part08-diagram-bespokeVsStandardized.png` (live) is our own work. `part8-linkedin-promo.jpeg` has the NuScale Power picture behind its text; no article uses it.
- **Looked:** oat-content, commit 7d0c6e2, trade press that shows a similar NuScale mock-up.
- **Would settle it:** NuScale's terms, or deleting the promo.

#### `generated/water-series/part-09`

- **Missing:** url.txt, license.txt, photographer.txt
- **Known:** the `gwetc*` charts and the table are our own work, from the HTML, SVG and CSV here and in oat-content. The five `part09-map-*-preview.png` maps are ours, drawn with Leaflet; map data © OpenStreetMap contributors.
- **Not known:** the source of `aLongPipelineStretches...AigeneratedImage.jpg`, which no article uses. Its name looks like the title of a stock site's premium AI picture.
- **Looked:** web search for the title.
- **Would settle it:** the page it was downloaded from, or deleting it.

#### `.`

The four pictures in the repo's top folder.

- **Missing:** license.txt
- **Known:** `gwetcCorridorScorecard.png` (live, Part X) and `gwetcRevenueRamp.png` are our own work. `pennybacker-linkedin-banner.jpg` and `pennybacker-x-banner.jpg` are Randall Metting's bridge photo.
- **Looked:** Metting's page. The full-size copy in `brand/Pennybacker` has the same size as their original, and its camera data.
- **Would settle it:** Metting's permission.

### Used only by drafts

None.

### Not used by any article

#### `photos/water-series/part-09`

- **Missing:** url.txt, license.txt, photographer.txt
- **Known, by comparing the pictures:** `blackConcreteRoad...` is [Jake Blucker's](https://unsplash.com/photos/tMzCrBkM99Y) and `loneRoad...` is [Diego Jimenez's](https://unsplash.com/photos/lone-road-going-to-mountains-A-NVHPka9Rk), who asks for a link to diego.cool. Both: Unsplash License.
- **Not known:** the pages of the other five. File names say two are from Unsplash (`anEmptyRoad...`, `greyAsphaltRoad...`); three have the title form Pexels uses. `highVoltagePowerLines...` may be Pexels photo 28912010.
- **Looked:** web search for each title. Pexels refuses automated visits, so its pages weren't opened.
- **Would settle it:** opening those pages in a browser, or deleting the folder.

#### `water-series/part-09/scenicViewOfLakePowellsRedRockFormationsFreeStockPhoto`

- **Missing:** url.txt, license.txt, photographer.txt
- **Known:** the file name has the title form Pexels uses.
- **Looked:** web search for the title; Pexels refuses automated visits.
- **Would settle it:** finding the title on Pexels in a browser.

#### `water-series/part-09/viewOfAPondAtASewageTreatmentFreeStockPhoto`

- **Missing:** url.txt, license.txt, photographer.txt
- **Known:** the file name has the title form Pexels uses.
- **Looked:** web search for the title; Pexels refuses automated visits.
- **Would settle it:** finding the title on Pexels in a browser.

## Folders that pass, but whose files don't really say

Used in live articles or their carousels:

- `CNG/manifesto/downtownFresnoSierraNevada`: item 1 above. Its license and photographer files said CC BY-SA 4.0 and Chewbacca2101; they now say what Commons found.
- `brand/Pennybacker`: all three files are empty. The photo is Metting's (item 2).
- `water-series/part-08/infrastructureCorridor`: license "Unknown" (item 4). `photographer.txt` now has the article's credit.
- `water-series/common/AridRegion`: filled today from Part I's own caption. It is a Google Maps screenshot, not an openly licensed map.
- `water-series/part-04/yarmoukIrrigation2012vs2015`: the composite's own page and license aren't recorded.
- `water-series/part-02/pipelineInTrench`: Pixabay, no photo page.
- `water-series/common/WaterTreatment`: four pictures, one credit.
- `water-series/part-10/aid-model-failure-pathways`, `water-series/part-10/egypt-sovereignty-corridor`, `water-series/part-10/morocco-draa-valley`, `water-series/part-10/tunisia-algeria`: `url.txt` is empty.

Not in a live article:

- `brand/AppliedThinkingBanner`: says "original" and "yours", but `url.txt` is Metting's page and the photo is on it.
- `template`: Metting's photo, empty license.
- `water-series/part-09/an-aerial-view-of-a-highway-intersection-with-multiple-lanes-photo-city-image-on-unsplash`: says "CC0 Equivalent", but its page is under the paid Unsplash+ License. Don't use it without a subscription.
- The other four `water-series/part-09` stock photos marked "CC0 Equivalent" are Unsplash or Pexels photos. Those sites have their own licenses, which aren't CC0. Part IX also credits two of them as CC0.
- `water-series/common/NuclearReactor`: "unknown".
- `water-series/common/ArdabilConstruction`: "Unknown", "MANUAL CHECK REQUIRED".
- `CNG/common/Pipeline`: Pixabay ID 7476508, contributor to be looked up.
- `water-series/common/IndusRiverBasin`: only ICIMOD's home page and "check terms".
- `water-series/common/AmudaryaBasin`, `water-series/common/HelmandRiverBasin`, `water-series/common/SyrianResources`, `water-series/common/TigrisEuphratesBasin`: "check Wikimedia", but Commons has no file at the recorded names.
- `water-series/common/BrahmaputraRiverMap`: the `.png` is a saved Britannica web page, not a picture. The Commons file it names is CC BY-SA 4.0, by Sagarika keshri.
- `family-history/armand-bayou-protest/chat-gpt-image-jun-2-2026-03-10-57-pm`, `family-history/armand-bayou-protest/chat-gpt-image-jun-9-2026-01-52-20-pm`, `water-series/part-01-intro/chat-gpt-image-jun-2-2026-08-39-42-pm`: ChatGPT pictures. The license is empty and `url.txt` holds the picture's data instead of an address.
- `water-series/part-01-intro/forest-landscape`, `water-series/part-01-intro/ocean-wave-pexels`: all three files are empty.

Fixed today, confirmed on its Commons page: `water-series/common/DisiWaterConveyance` is CC0, by Eddie Gerald.
