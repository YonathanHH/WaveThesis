"""Read output from GUI_lst_csv or a pressure CSV with a header."""
import csv


def read_pressure(path):
    times, pressures = [], []
    with open(path, encoding="utf-8-sig", newline="") as stream:
        for line, row in enumerate(csv.reader(stream), 1):
            if not row:
                continue
            if not times and row[0].strip().lower().startswith("time"):
                continue
            try:
                time, pressure = float(row[0]), float(row[1])
            except (IndexError, ValueError) as error:
                raise ValueError(f"{path}, row {line} needs time and pressure") from error
            times.append(time)
            pressures.append(pressure)
    if not times:
        raise ValueError(f"No pressure data in {path}")
    return times, pressures
