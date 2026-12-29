# WaveThesis · How does the shape of a basalt aquifer affect injection pressure?

**Yonathan Hary Hutagalung** · MSc in Sustainable Energy Science · Reykjavík University · June 2024

[**Launch the 3D explorer**](https://wavethesis-explorer.vercel.app) · [Read the thesis](thesis/MSC-YONATHAN-2024_06_May.pdf) · [Explore the six cases](research/README.md) · [Browse the figures](research/figures/) · [Run the comparison](#recreate-the-chart)

Water can move through permeable rock where one basalt flow meets another. Those contacts undulate. If a geothermal model treats them as flat, how much of the pressure response might it miss?

I used AUTOUGH2 to inject water into six synthetic aquifers at the same rate. **At 1 m amplitude, the pressure rise at the well reached about 49 bar with one wave and 40 bar with three.** Taller waves also gave a lower final pressure rise at each wave count.

![Estimated pressure increases for one, two and three waves are 51, 50 and 43 bar at 0.5 m amplitude and 49, 48 and 40 bar at 1 m.](analysis/pressure-rise.png)

**How to read the chart.** Each point is a visual estimate from [Figure 4.4.4](research/figures/4.4.4.png) or [Figure 4.4.5](research/figures/4.4.5.png), rounded to the nearest bar. The curves start near zero, so I interpret them as pressure increases. The [absolute pressure plots](research/figures/B.2.1.png) start near 35 bar.

**Why volume matters.** Representing the folds on a coarse grid changed the amount of permeable rock. For example, the two three-wave models contained 396 and 649 permeable blocks. Even the [flat models](research/figures/4.4.6.png) showed lower pressure with more blocks. The [matched block comparisons](research/figures/4.4.7.png) help investigate that effect, but the pressure differences above cannot be attributed to geometry alone.

## Explore the aquifers in 3D

[![Interactive aquifer viewer showing case 4 and the six pressure histories](research/explorer.png)](https://wavethesis-explorer.vercel.app)

[Open the explorer](https://wavethesis-explorer.vercel.app) and press **Play** to see how the estimated pressure rise changes across the surface. Switch cases at the same time, tap a point to inspect it, or open the central cross section. The well curves come from published plots. The surrounding colors illustrate a radial interpolation using selected block curves from Appendix B.2. Case 4 uses a proxy for the off-well reading because its panel appears to repeat Case 5. [Source code and digitization method](webapp/README.md)

## From a lava outcrop to a numerical experiment

| Helguvík, Reykjanes Peninsula | Interpretation of the contact |
|---|---|
| ![Basalt outcrop at Helguvík](research/figures/2.1.4.png) | ![Field sketch showing the uneven lava surface and overlying breccia](research/figures/2.1.5.jpeg) |

*Figures 2.1.4–5, p. 38.* I observed an uneven lava surface beneath a layer of broken rock. Winter weather prevented the planned drone survey, so I built idealized surfaces in TIM to vary wave count and amplitude systematically.

| One wave | Three waves |
|---|---|
| ![Case 2 cross section and 3D view](research/figures/B.1.2.png) | ![Case 6 cross section and 3D view](research/figures/B.1.6.png) |
| [Case 2 pressure history](research/figures/3.4.2.png) · 1 m amplitude | [Case 6 pressure history](research/figures/3.4.6.png) · 1 m amplitude |

The red arrow marks the injection well. I injected 10 °C water at **0.5 kg/s for 10⁷ seconds** into a 0.25 m thick block. The permeable layer had 25% porosity and a permeability of 5 × 10⁻¹³ m². [Full model inputs](research/tables/parameters.csv)

## How I checked the models

| Question | Evidence | Related code |
|---|---|---|
| Does the radial model follow the constant-rate Theis solution? | [The curves converge after an early difference](research/figures/3.1.3.png) attributed to wellbore storage. | [Radial grid](research/code/modeling/radial_maker.py) · [Theis comparison](research/code/validation/analytical_mts.py) |
| Does the rectangular grid preserve radial behavior? | [The 2D and radial pressure histories](research/figures/4.2.1.png) track closely. | [Grid refinement](research/code/modeling/refine.py) · [Optimization](research/code/modeling/optimize.py) |
| What changes in 3D? | [The curves diverge after about 10 seconds](research/figures/4.3.1.png). Water can enter the surrounding rock through the upper and lower boundaries in 3D. | [Model setup, pp. 39–45](research/source/methods.pdf) |
| How does fractured rock respond? | [Pressure derivatives](research/figures/4.1.6.png) show the transition from fracture flow to exchange with the rock matrix. | [Multiple interacting continua (MINC)](research/code/modeling/mincmaker.py) · [Transient analysis](research/code/validation/pressure_transient.py) |

## Where the water goes

![Pressure distribution in a cross section of the two-wave model, case 4](research/figures/4.4.13.png)

*Figure 4.4.13, p. 68.* In case 4, the pressure pattern follows the shape of the permeable layer. In [case 6](research/figures/4.4.16.png), water initially moves upward near the well. [Moving the injection point](research/figures/4.4.19.png) made little visible difference to the pressure histories in cases 5 and 6.

The next experiment would hold permeable volume fixed, repeat the comparisons on progressively finer grids and test surfaces measured in the field.

## Recreate the chart

The chart uses the [case definitions](research/tables/cases.csv) and [six approximate readings](research/tables/estimates.csv). It runs without AUTOUGH2. From the repository root in Windows PowerShell with Python 3.12 installed, run

~~~powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe analysis\compare_cases.py
~~~

This rewrites [pressure-rise.png](analysis/pressure-rise.png). The [comparison script](analysis/compare_cases.py) checks that the six cases cover both amplitudes at each wave count and share the same end time.

## Explore the research files

- **[Research archive](research/README.md)** pairs each case with its geometry, pressure curve and block locations. Open [research/index.html](research/index.html) locally after cloning to browse all 73 figures offline.
- **[Desktop tools](tools/README.md)** convert TOUGH2 listings, plot pressure histories and inspect the original analysis tools. The [sample flow schedule](data/Flowrate.csv) contains flow rates only.
- **[Appendix A code](research/code/README.md)** preserves eight transcribed scripts grouped by modeling, processing and validation. The notes identify discrepancies in the printed formulas and parameters.

The original AUTOUGH2 input decks, polygon files, simulation listings and numerical pressure histories are missing. Reproducing the reservoir simulations requires those inputs and a review of the appendix code. The chart above reproduces the summary of the published plots.

## Thesis

Yonathan Hary Hutagalung (2024). *[Investigation of Permeable Aquifers at the Contact Zones of Basaltic Lava Flow](thesis/MSC-YONATHAN-2024_06_May.pdf).* Reykjavík University. Supervised by Juliet Ann Newson.
