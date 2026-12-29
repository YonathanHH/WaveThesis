# WaveThesis aquifer explorer

Next.js exports a static site into `out/`. Three.js runs in the browser with OrbitControls. No server routes, environment variables, accounts or database are required to use the explorer.

## Local development

Use Node.js 24 and npm in this directory.

~~~sh
npm ci
npm run dev
~~~

Open http://localhost:3000. For a production check, run `npm run build` and serve `out/` with any static server, for example `python -m http.server 8080 --directory out`. The Vercel project wavethesis-explorer is connected to YonathanHH/WaveThesis. Its root directory is webapp and its production branch is main. Push changes to main to deploy the [live explorer](https://wavethesis-explorer.vercel.app) automatically.

## Evidence and assumptions

- The six geometries use the wave counts and amplitudes in [cases.csv](public/cases.csv). The Three.js mesh is an illustrative sum of orthogonal cosine waves. Vertical exaggeration, shading, grid and injection marker are for orientation. The mesh is independent of the original block discretization. See the B.1 images for the thesis geometry.
- [trace.py](trace.py) samples colored pixels from Figures 4.4.4 and 4.4.5, calibrating the time axis in log10 seconds and pressure in bar. Run `python trace.py` with Pillow installed to regenerate [cases.json](app/cases.json) before building. Each pair stores log10(seconds) and an estimated pressure rise. Times obscured by other curves are omitted. The chart connects available points and interpolates linearly between adjacent readings in log time. The shared display starts at 10^-0.8 seconds. The rounded endpoints agree with [estimates.csv](public/estimates.csv).
- The comparison is descriptive. Block count and permeable volume vary with geometry. This app does not run AUTOUGH2 or predict pressure for new surfaces.
- The [source thesis](public/thesis.pdf), figures and tables are bundled so the deployment works independently of GitHub. Refresh these copies when changing the archive.

## How to read the pressure map

Press Play to advance the surface and chart together. Select another case at the same time or click the chart to scrub. Switch between pressure rise and elevation. Tap or hover over the reconstructed layer to inspect a value. Playback spans 0.16 seconds to 10⁷ seconds on a logarithmic clock. The pressure legend stays fixed at 0–52 bar. Toggle **Arrows toward lower pressure** to show or hide outward paths over the illustrative surface and central cross section. The dots repeat with the logarithmic playback clock. They indicate direction only and cannot be used to infer a fluid velocity or pressure-front speed.

**The spatial field is illustrative.** Only the well and a few selected blocks have published curves. The original cell coordinates, connectivity and full pressure histories are unavailable. Do not interpret the colors as a simulator export, physical propagation speed or a prediction at a real location.

1. The center follows the selected well trace from Chapter 4.
2. Run `python trace_blocks.py` to regenerate [offwell.json](app/offwell.json) from the red curves in the Appendix B.2 images. The script samples every half decade in time, subtracts 34.798 bar and floors small negative readings at zero. The red curves can overlap other traces. A missing sample retains the last value.
3. Appendix B.2 panels 4 and 5 appear identical, including the well curve near 78 bar absolute. This matches Case 5 more closely. For Case 4 only, the viewer averages the off-well rises from the two other 1 m cases. The original Case 4 well curve remains independent.
4. The viewer assigns the off-well reading to the four outer corners. Between the well and corners, it blends by log(1 + 0.65r) divided by log(1 + 0.65√32), where r is horizontal radius on the displayed square from −4 to 4. This arbitrary visual scale assumes radial symmetry. It does not resolve directional flow or fracture exchange. The cross section uses the same field at the center line.

Run `node --test pressure.test.mjs` for the six well endpoints, scale bounds, spatial anchors and Case 4 proxy. The interface uses Public Sans under the [SIL Open Font License](public/OFL.txt).

## Browser checks

Select cases 01–06, inspect the center cut, rotate and zoom the mesh, toggle its grid, and reset the view. Filter the chart to the same amplitude and check for three curves. Scrub the time slider and return to the end of the test. Expected endpoints in case order are approximately 51, 49, 50, 48, 43 and 40 bar.
