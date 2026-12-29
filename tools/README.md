# Desktop tools

Install the [project requirements](../requirements.txt) as described in the [main README](../README.md). The desktop tools also require Tkinter. Use the commands below from the repository root in PowerShell. Each opens a separate window.

## Convert a listing and plot the pressure history

~~~powershell
.\.venv\Scripts\python.exe tools\GUI_lst_csv.py
.\.venv\Scripts\python.exe tools\GUI_Plot.py
~~~

1. Enter the exact TOUGH2 block identifier. Leave the initial pressure at zero for absolute pressure, or enter the baseline in bar to subtract it. Select a listing and save the resulting CSV. The converter divides pascals by 100,000 before subtracting the baseline.
2. In the plotter, choose **Add File** for each series and enter a legend label. Compare files with the same pressure baseline. Choose **Plot Data**, then **Save Plot**.
3. The plotter reads time in seconds and pressure in bar. It accepts headerless converter output or a header beginning with time. Use positive times for the logarithmic axis.

## Original analysis interfaces

~~~powershell
.\.venv\Scripts\python.exe tools\GUI_PTA.py
.\.venv\Scripts\python.exe tools\GUI_Theis_Solution.py
~~~

| Interface | Inputs | Interpretation |
|---|---|---|
| Pressure transient analysis | Two headerless CSVs, each with time in seconds followed by pressure in bar or mass flow in kg/s | The displayed derivative excludes superposition. The code takes empty slices of the flow schedule, so it cannot validate a variable-rate test. |
| Theis comparison | [Flowrate.csv](../data/Flowrate.csv) with headers, then a headerless numerical pressure history | Enter initial pressure in Pa, thickness and radius in m, permeability in m², fractional porosity and pressure offset in bar. Verify the exponential integral and rate sign before interpreting results. |

The sample flow file uses negative rates. It is intended for the original Theis interface. It cannot substitute for pressure measurements or a TOUGH2 listing. See the [transcription notes](../research/code/README.md) for the equation and sign discrepancies. No numerical pressure histories are included.
