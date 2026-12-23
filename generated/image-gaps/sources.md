# Image gaps (oat-content #74): charts, diagrams and photos

Drawn or collected by OAT on 2026-12-22 to break the image-free runs over 800
words in published articles (the image-gap line in
`oat-standards/sops/guardrails/sop-pullquote-selection.md`).

`make_image_gap_figures.py` (this folder) redraws every chart and diagram:
`python3 make_image_gap_figures.py <oat-assets root>`. Needs matplotlib and
Inter. Palette and type follow `oat-standards/standards/design-system.md`.
Each figure is written into its article's own `generated/` folder.

## Charts (sourced numbers only)

- `generated/CNG/part-01/part01-chart-co2PerMmbtu.png`, CNG Part 1.
  Motor gasoline 70.22 and natural gas 53.06 kg CO₂ per mmBtu: EPA, *GHG
  Emission Factors Hub* (January 2025), Table 1, the PDF the article already
  links. Combustion CO₂ only; methane leakage is not in these factors.
  53.06 / 70.22 = 0.756, so 24% less, the article's figure.
- `generated/standalone/already-doing-it/already-doing-it-chart-hillfortTop100.png`,
  They've Already Been Doing It. Top 100 detections (confidence above 0.94) in
  Molise, Italy: 15 hillforts; 85 false positives (10 villages, 10 field
  systems, 65 terrain features). Landauer, Maddison, Fontana & Posluschny,
  "Archaeological Site Detection: Latest Results from a Deep Learning Based
  Europe Wide Hillfort Search", *Journal of Computer Applications in
  Archaeology* (2025), Table 5. doi:10.5334/jcaa.178. The article cites it as
  "Fontana et al."

## Diagrams (the article's own plan or argument, no outside data)

Each says so on the image ("The article's plan, not measured data" or similar).
Words come from the article, shortened.

- `generated/water-series/part-10/part10-diagram-threeYearCycle.png`: Part X,
  section 7, "The Three-Year Window Clarified".
- `generated/water-series/part-10/part10-diagram-whoBuildsCertifiesOperates.png`:
  Part X, section 9, "The Standardization Ecosystem".
- `generated/water-series/part-10/part10-diagram-twoCorps.png`: Part X,
  section 5, "Governance and Execution: The Two-Corps Doctrine".
- `generated/standalone/already-doing-it/already-doing-it-diagram-adaptiveSurvey.png`:
  They've Already Been Doing It, the fifth file (the micro-core protocol). The
  article's sources say this protocol is not a real paper; the diagram says
  "A concept in the story, not a funded survey".
- `generated/water-series/part-08/part08-diagram-bespokeVsStandardized.png`:
  Part VIII, section 3, "Standardization vs. Bespoke Infrastructure".
- `generated/water-series/part-07/part07-diagram-surgeSequence.png`: Part VII,
  the executive summary's "Bottom-Up" sequence and sections 1 to 4.
- `generated/water-series/part-01/part01-diagram-retentionOptions.png`: Part I,
  section 5, "Retention: Holding Water for Hard Days".
- `generated/standalone/image-attribution-bookmarklet/bookmarklet-diagram-captureFlow.png`:
  the bookmarklet article, "The Solution" and "The Technical Details".
- `generated/water-series/roadmap/roadmap-diagram-registryDimensions.png`: the
  water roadmap, "The Planetary Aquifer Registry".

## Photos and outside figures (provenance files beside each)

- `standalone/already-doing-it/coronaHeatmapAbuGhraibGHR036/`: Fig 5 of
  Pistola, Orrù, Marchetti, Roccetti et al., "AI-ming backwards: Vanishing
  archaeological landscapes in Mesopotamia and automatic detection of sites on
  CORONA imagery", *PLOS ONE* (2025), doi:10.1371/journal.pone.0330419.
  CC BY 4.0. CORONA imagery from USGS. Resized to 1600 px wide, saved as JPEG.
- `standalone/already-doing-it/saxamaraDroneChile/`: Fig 2 (drone photo of
  the Saxamara settlement) of Castiello, Landauer & Saintenoy, "Remote Sensing
  and AI Coupled Approach for Large-Scale Archaeological Mapping in the Andean
  Arid Highlands", *Remote Sensing* 17(20), 3499 (2025), doi:10.3390/rs17203499.
  CC BY 4.0. Resized to 1600 px wide, saved as JPEG.
- `water-series/part-10/inuvikUtilidor/`: above-ground utilidor in Inuvik,
  Northwest Territories, February 2025. OhanaUnited, Wikimedia Commons
  ("Inuvik utilidor 2.jpg"). CC BY-SA 4.0. Resized to 1600 px wide.
- `water-series/manifesto/aralSea1989And2014/`: the Aral Sea in 1989 and 2014.
  NASA, collage by Producercunningham, Wikimedia Commons. Public domain.
- `CNG/manifesto/nelsonsColumnGreatSmog1952/`: Nelson's Column in the Great
  Smog, December 1952. N T Stobbs, via geograph.org.uk and Wikimedia Commons.
  CC BY-SA 2.0.
