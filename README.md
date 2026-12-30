# ZEEL — Zoned Energy Estimator for Labs

Early-planning energy estimation for laboratory buildings. Enter the areas of 21
laboratory zone types and see the energy, carbon and cost that programme implies,
across five climate zones and seven conservation measures.

**For early planning and proposal work.** The arithmetic is deliberately linear —
fixed zone intensities scaled by the areas you give them — which is what makes
the relationship between programme and energy legible and instant. The output is
there to convey an idea, not to predict a saving. Not for design submissions,
energy targets, compliance paths, or quantified measure savings.

Everything runs in the browser: no account, no upload, nothing kept.

**Open the tool: [zeel.peasestudio.com](https://zeel.peasestudio.com/)** (beta)

Part of [Pease Studio](https://peasestudio.com/): free, lightweight tools for
building performance.

![ZEEL on a 115,000 sf laboratory programme. Zone areas are entered on the left, grouped by air system. On the right, the estimated EUI of 133 kBtu/sf/yr sits on a scale, with total energy, carbon and cost below.](docs/screenshots/overview.png)

## What it does

- **A programme editor** for 21 zone types, grouped by the air system that serves
  them, with each zone's energy intensity beside its area.
- **Three starting programmes** from the 2019 study, at 133, 75 and 52
  kBtu/sf/yr.
- **Two studies**: five climate zones at baseline, and the energy measures at 5A
  Boston.
- **Charts** of where the floor area and the energy go, how fuel flows to end uses
  and rooms, and which rooms are intense and which only look it. Each one exports
  as a PNG.
- **IP and SI**, light and dark, desk and phone.

![A Sankey diagram from ZEEL: electricity and natural gas flow to plug loads, fans, chillers, heat recovery and boilers, and then to the lab, vivarium, special lab, general and auditorium air systems.](docs/screenshots/energy-flow.png)

## Where the numbers come from

One IES:VE model of a 115,000 sf STEM building, simulated in 2019, with custom
meters on electricity, fossil fuel, air and water flows per zone. Building-wide
plant totals are allocated to zones by flow share; only room and plug electricity
is a genuine per-zone quantity. A zone's EUI is a signature, not a measurement.

The study was presented at I2SL 2019 as *Quantifying Zoned Energy Approaches for
Academic Science Buildings* by Rishi Nandi (Perkins & Will) and Patrick Pease
(Arup).

Twelve simulation cases: five climate zones at baseline, and eight cases at 5A
Boston. **Measures were never simulated in the other climate zones and are never
interpolated across them** — the tool ships two study modes rather than inventing
the missing 28 cells.

## Layout

```
src/model/         dataset types, the loader, presets and air-system groups
src/engine/        estimate, compare and spread: pure functions
src/units/         IP and SI, converted at the boundary
src/charts/        hand-authored SVG charts and the palettes
src/education/     zone notes, checks on the programme, benchmarks
src/io/            PNG export
src/ui/            the page
scripts/extract/   Excel to JSON pipeline
schema/            JSON Schema for the dataset, enforced in tests
data/              generated dataset.json: committed, never hand-edited
docs/              extraction, deploying and the design system
test/              consistency, schema and published-figure tests
worker/            the Cloudflare Worker entry point
source/            the 2019 workbooks: not committed, see docs/extraction.md
```

## Getting started

You need Node 22.

```bash
npm install
npm run dev              # http://localhost:5184
npm test                 # type checks, then runs the suite
npm run build
npm run preview:worker   # the real Workers runtime, with headers and 404s
```

`npm run extract` regenerates the dataset and needs the 2019 workbooks in
`source/`. You do not need it to run or change the app.

[CLAUDE.md](CLAUDE.md) is the orientation to the code. Read
[docs/deploying.md](docs/deploying.md) before changing anything about hosting or
the content security policy.

## Contributing

Bug reports, corrections to the engineering, and pull requests are welcome.

- **Report a problem or suggest something** by opening an
  [issue](https://github.com/patpease/zeel/issues). For a number that looks
  wrong, include the inputs, the unit system and the value you expected with its
  source. A screenshot of the programme helps, as ZEEL keeps nothing.
- **Before a large change**, open an issue first so the approach can be agreed.
- **To send a change**, fork the repository, branch from `main`, and open a pull
  request that says what changed and why. Run the checks first:

  ```bash
  npm test && npm run build
  ```

- **For anything visible**, look at it in the browser in both themes, in IP and
  SI, and at phone width. A green suite does not prove the page works.
- **Do not edit `data/dataset.json` by hand.** It is generated, and golden tests
  hold it to the figures published in 2019.
- **Keep the framing.** The tool conveys an idea and does not predict a saving, so
  it never states a tolerance and never carries a measure to another climate zone.


Contributions are accepted under the project's [MIT licence](LICENSE).

## Licence

[MIT](LICENSE). The dataset is derived from a study by Arup and Perkins & Will;
see [docs/extraction.md](docs/extraction.md). Chart palettes are credited in
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
