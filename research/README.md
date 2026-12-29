# How does a wavy lava contact change injection pressure?

Yonathan Hary Hutagalung · Reykjavík University · MSc in Sustainable Energy Science · June 2024

In six synthetic aquifers, the models with taller or more closely spaced waves generally needed less pressure to accept the same injection rate by the end of the test. **The grid also changed the amount of permeable rock.** These simulations cannot tell us how much of the pressure difference came from shape alone.

![Cross sections and 3D views of the six permeable layers](figures/2.2.10.png)

*Figure 2.2.10 · p. 44. Each panel pairs a cross section through the injection point with a 3D view of the permeable layer.*

## Six tests at the same injection rate

Water entered the central block at 0.5 kg/s for 10⁷ seconds, about 116 days. Each row links the geometry to its pressure history and the block locations used to trace flow.

| Case | Waves | Amplitude¹ | Blocks | Rise² | Evidence |
|---|---:|---:|---:|---:|---|
| 1 | 1 | 0.5 m | 180 | ≈51 bar | [Shape](figures/B.1.1.png) · [Well](figures/3.4.1.png) · [Blocks](figures/B.2.1.png) |
| 2 | 1 | 1 m | 215 | ≈49 bar | [Shape](figures/B.1.2.png) · [Well](figures/3.4.2.png) · [Blocks](figures/B.2.2.png) |
| 3 | 2 | 0.5 m | 303 | ≈50 bar | [Shape](figures/B.1.3.png) · [Well](figures/3.4.3.png) · [Blocks](figures/B.2.3.png) |
| 4 | 2 | 1 m | 471 | ≈48 bar | [Shape](figures/B.1.4.png) · [Well](figures/3.4.4.png) · [Blocks](figures/B.2.4.png) |
| 5 | 3 | 0.5 m | 396 | ≈43 bar | [Shape](figures/B.1.5.png) · [Well](figures/3.4.5.png) · [Blocks](figures/B.2.5.png) |
| 6 | 3 | 1 m | 649 | ≈40 bar | [Shape](figures/B.1.6.png) · [Well](figures/3.4.6.png) · [Blocks](figures/B.2.6.png) |

¹ Wave count and amplitude come from Table 2 (p. 43), block counts from Table 5 (p. 64).

² Approximate end-of-test rise in bar, read to the nearest bar from Figures 4.4.4–5. The vertical axes say pressure, but the curves start near zero. Appendix B.2 starts near 35 bar. The rise interpretation and rounded values are estimates. Exact time series require the simulator output.

[Case definitions](tables/cases.csv) · [Plot estimates](tables/estimates.csv) · [Model parameters](tables/parameters.csv)

## What changed during injection?

**More waves lowered the late pressure response.** At 1 m amplitude, the one-wave case ended near 49 bar of pressure increase and the three-wave case near 40 bar. The one- and two-wave curves cross early, so their final ordering does not hold throughout injection.

![Comparison of one, two and three waves at 1 m](figures/4.4.5.png)

*Figure 4.4.5 · p. 64. Compare with [0.5 m amplitude](figures/4.4.4.png). Time is logarithmic.*

**Taller waves also lowered the late response.** Compare 0.5 m with 1 m while holding wave count fixed in [one wave](figures/4.4.1.png), [two waves](figures/4.4.2.png) and [three waves](figures/4.4.3.png) (pp. 62–63).

**Permeable volume matters.** Cases 5 and 6 have three waves each, but increasing amplitude also increased the block count from 396 to 649. The [flat controls](figures/4.4.6.png) show lower pressures with more blocks. The [paired comparisons](figures/4.4.7.png) match flat and wavy models by block count (pp. 64–66). A stronger follow-up would keep physical permeable volume fixed across geometries and test grid resolution.

**Flow followed the contact.** In cases 3–6 the pressure patterns followed adjacent waves. Cases 5 and 6 showed upward flow near the well. Changing the injection position in those two tests produced little visible difference in the pressure curves (pp. 66–70).

![Original and modified injection positions in cases 5 and 6](figures/4.4.18.png)

*Figure 4.4.18 · p. 70. [Compare the resulting curves](figures/4.4.19.png).*

## From outcrop to simulation

1. **Observe the contacts.** Fieldwork in northern Reykjanes included Hafnarfjörður, Hvassahraun and Helguvík. A [Helguvík outcrop](figures/2.1.4.png) showed a wavy surface with breccia above it and an estimated amplitude of 2–10 m. Winter weather prevented drone surveying. The six smaller, regular geometries were built in TIM as synthetic experiments (abstract and pp. 36–38).
2. **Build a benchmark.** Match the injection block of a single-layer rectangular grid with a radial PyTOUGH model extending about 20 km. Use a 0.25 m layer, closed upper and lower boundaries and logarithmic radial spacing. Compare the radial response with the constant-rate Theis solution and inspect the pressure derivative (pp. 39–40, 46–52).
3. **Refine near the well.** Start with a 20 × 20 km rectangular domain and 2 km cells. Eleven refinements bring the central 36 × 36 m area to roughly 2.4 m cells. For 3D, retain the horizontal grid and taper vertical spacing from 20 m to 0.25 m toward the contact (pp. 40–42).
4. **Vary the contact.** Compare a flat 3D layer with the six wavy cases in AUTOUGH2. Use 10 °C isothermal water, 25% reservoir porosity and 5 × 10⁻¹³ m² permeability. The enclosing rock has 0.01% porosity and 10⁻¹⁶ m² permeability (pp. 42–44).
5. **Test fracture effects.** Compare single-porosity models with multiple interacting continua (MINC), using two fracture sets and two matrix regions. Examine exchange between fractures and matrix through pressure derivatives and mass flow between neighboring blocks (pp. 45, 57–61).

## What the benchmarks showed

- **Radial against Theis.** The thesis attributes early departures to wellbore storage. The MINC case shows a small hump in the first 100 seconds, associated with fracture–matrix exchange. See [analytical comparison](figures/3.1.3.png) and [derivatives](figures/4.1.6.png).
- **Radial against 2D.** The [pressure traces](figures/4.2.1.png) are similar. The thesis suggests that flow in multiple directions accounts for the small difference (p. 59).
- **2D against flat 3D.** The [responses](figures/4.3.1.png) diverge after about 10 seconds. The 3D model allows some flow into the low-permeability rock above and below the contact. The 2D boundaries are closed (p. 61).

## Source material

Extracted from *Investigation of Permeable Aquifers at the Contact Zones of Basaltic Lava Flow*. The page numbers refer to the full thesis. The excerpts preserve the original typesetting, formulas and printed code.

[Methods, pp. 36–49](source/methods.pdf) · [Results through conclusions, pp. 50–71](source/results.pdf) · [Appendix A, pp. 72–84](source/appendix-a.pdf) · [Appendix B, pp. 85–91](source/appendix-b.pdf)

[Figure index](figures.csv) · [Code and transcription notes](code/README.md)

The 73 images retain their embedded dimensions. Where the PDF stored transparency separately, the image and mask were combined on white. Appendix B identifiers append the case number to the section number. Check original credits before reusing maps or reference diagrams.
