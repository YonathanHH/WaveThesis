# Appendix A · Code recovery notes

These scripts preserve the thesis calculations and line numbering as closely as possible. Compare against the [printed listings](../source/appendix-a.pdf). All eight files passed Python syntax checks. They are research transcriptions and have not been validated against AUTOUGH2. Run only in a separate working folder because the scripts use fixed output names.

| Section | File | Inputs and purpose |
|---|---|---|
| A.1 · 72 | [mincmaker.py](modeling/mincmaker.py) | Convert file.dat to a MINC model. Check block selection and the atmosphere threshold. |
| A.2 · 73 | [refine.py](modeling/refine.py) | Refine non_refinedgrid.dat inside polygon.dat (comma-separated x,y pairs). |
| A.3 · 74 | [optimize.py](modeling/optimize.py) | Optimize nodes of non_optimizedgrid.dat inside polygon.dat. |
| A.4 · 75–77 | [radial_maker.py](modeling/radial_maker.py) | Build radial.dat. The printed [PARAM example](modeling/PARAM.txt) requires manual fixed-width verification against p. 77. |
| A.5 · 78 | [lst_csv.py](processing/lst_csv.py) | Specify a block in file.listing. Export time in seconds and pressure in bar to file.csv. |
| A.6 · 78 | [semilogplot.py](processing/semilogplot.py) | Plot a headerless file1.csv with those two columns. Replace the legend placeholder. |
| A.7 · 79–82 | [pressure_transient.py](validation/pressure_transient.py) | Read file1.csv and headerless flow_datafile.csv (seconds, kg/s). Compute pressure changes and derivatives. The thesis credits McLean (2020). |
| A.8 · 83–84 | [analytical_mts.py](validation/analytical_mts.py) | Compare Flowrate.csv (time,flowrate) with headerless 04Radial.csv. The thesis shows only part of the flow schedule. |

The scripts reference PyTOUGH, NumPy, SciPy, pandas and Matplotlib. The sample schedule is in data/Flowrate.csv at the repository root. The other model decks, polygons, listings and numerical pressure histories must be recovered or regenerated before end-to-end testing.

## Transcription decisions

- Removed printed line numbers, normalized smart quotes, restored indentation and rejoined wrapped lines. A.2 and A.3 have descriptive filenames assigned here.
- A.1 lines 22–23 restore the split identifier minc_rockname using its declaration.
- A.4 adds an explicit NumPy import, restores num= on line 26, removes stray slashes on lines 91 and 116 and fixes indentation and the missing closing parenthesis on lines 119–121.
- A.7 adds an explicit sys import. A.8 joins the split numeric literal 1.e-6. The plot on line 36 labels time in bar despite the seconds in the input.
- The listing converter is A.5 despite the A.3 cross-references on pp. 79 and 83.

## Resolve before reproducing results

1. Table 1 gives 34.798 bar. Table 4 gives 3.798 × 10⁶ Pa (37.98 bar). A.8 uses 3.47 × 10⁶ Pa (34.7 bar). Table 1 also labels a volume in m². Check the original decks.
2. A.4 references undefined initial_reservoir_pressure and initial_reservoir_temperature. Line 103 assigns a local variable instead of changing the block volume. Line 112 sets permeability to 10.e-15, different from the 5e-13 estimate. Review these choices and the skin calculation before running.
3. A.7 lines 150–151 take empty slices. This bypasses the rate-history loop. Simply feeding both identical rates from p. 79 would create a zero denominator in the superposition calculation. Confirm the intended single-step treatment.
4. A.8 uses negative flow and expi(z) with positive z. Equation 17 uses E1(z), equivalent to −Ei(−z) for positive z, and Table 3 defines injection as positive. Check both conventions together before using this as a benchmark.
