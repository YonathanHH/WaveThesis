"""Replot the six visual estimates from thesis Figures 4.4.4 and 4.4.5."""
from pathlib import Path

import pandas as pd
from matplotlib.figure import Figure

HERE = Path(__file__).resolve().parent
TABLES = HERE.parent / "research" / "tables"


def comparison():
    cases = pd.read_csv(TABLES / "cases.csv")
    estimates = pd.read_csv(TABLES / "estimates.csv")
    data = cases.merge(estimates, on="case", how="outer", validate="one_to_one")
    values = data.pivot(index="waves", columns="amplitude_m", values="approx_pressure_rise_bar")
    if (list(values.index) != [1, 2, 3] or list(values.columns) != [0.5, 1.0]
            or values.isna().any().any() or not data.time_s.eq(10**7).all()):
        raise ValueError("Expected six complete cases at 10 million seconds")
    return values


def draw(values):
    ink, slate, ocean, clay = "#122f3c", "#465e68", "#00746f", "#b44720"
    fig = Figure(figsize=(10, 4.6), facecolor="#f7f8f5")
    ax = fig.add_axes([.14, .23, .81, .49], facecolor="none")
    fig.text(.045, .87, "Pressure rise after 116 days of injection", size=21, weight="bold", color=ink)
    fig.text(.045, .78, "Estimated increase at the well (bar)", color=slate, size=13)
    for x, label, color in [(.57, "0.5 m amplitude", ocean), (.79, "1 m amplitude", clay)]:
        fig.text(x, .78, label, color=color, weight="bold", size=12)
    ax.set(xlim=(37, 54), ylim=(3.5, .5), xticks=range(38, 54, 2))
    ax.set_yticks([1, 2, 3], ["1 wave", "2 waves", "3 waves"])
    ax.spines[:].set_visible(False)
    ax.tick_params(length=0, colors=slate, labelsize=12, pad=8)
    ax.grid(axis="x", color="#dce3e1")
    for waves, row in values.iterrows():
        ax.plot([row[1.0], row[0.5]], [waves]*2, color="#96aaa9", lw=3)
        for amplitude, color, offset in [(.5, ocean, 19), (1., clay, -19)]:
            v = row[amplitude]
            ax.scatter(v, waves, s=155, c=color, zorder=3)
            ax.annotate(f"{v:g}", (v, waves), xytext=(offset, 0), textcoords="offset points",
                        ha="center", va="center", color=color, size=13, weight="bold")
    fig.text(.045, .045, "Source  ·  Thesis figures 4.4.4 and 4.4.5, rounded to the nearest bar. Permeable volume varied by case.",
             size=10.5, color=slate)
    fig.savefig(HERE / "pressure-rise.png", dpi=160)


if __name__ == "__main__":
    draw(comparison())
