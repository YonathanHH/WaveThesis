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
- [trace.py](trace.py) samples colored pixels from Figures 4.4.4 and 4.4.5, calibrating the time axis in log10 seconds and pressure in bar. Run `python trace.py` with Pillow installed to regenerate [cases.json](app/cases.json) before building. Each pair stores log10(seconds) and an estimated pressure rise. Times obscured by other curves are omitted. The chart connects available points and reads the next sampled point at the cursor. The shared display starts at 10^-0.8 seconds. The rounded endpoints agree with [estimates.csv](public/estimates.csv).
- The comparison is descriptive. Block count and permeable volume vary with geometry. This app does not run AUTOUGH2 or predict pressure for new surfaces.
- The [source thesis](public/thesis.pdf), figures and tables are bundled so the deployment works independently of GitHub. Refresh these copies when changing the archive.

## Browser checks

Select cases 01–06, inspect the center cut, rotate and zoom the mesh, toggle its grid, and reset the view. Filter the chart to the same amplitude and check for three curves. Scrub the time slider and return to the end of the test. Expected endpoints in case order are approximately 51, 49, 50, 48, 43 and 40 bar.
