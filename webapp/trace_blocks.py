"""Digitize a representative off-well trace from each distinct Appendix B.2 plot."""
import json
from pathlib import Path
from statistics import median
from PIL import Image

# Pixel x at 0.1 and 10^7 s, pixel y at pressure ticks, and tick pressures.
# Case 4 appears to duplicate 5, including block names and well trace.
calibration = {
    1: (298, 662, 315, 86, 40, 80),
    2: (383, 912, 474, 114, 40, 80),
    3: (431, 944, 382, 122, 50, 80),
    5: (473, 900, 385, 56, 40, 80),
    6: (402, 864, 419, 60, 35, 75),
}
traces = {}
for case, (left, right, bottom, top, low, high) in calibration.items():
    image = Image.open(f"public/B.2.{case}.png").convert("RGB")
    values = []
    for step in range(17):
        x = round(left + (right - left) * step / 16)
        samples = []
        for u in range(x-4, x+5):
            for y in range(top-60, round(bottom+(low-34)*(bottom-top)/(high-low))):
                r, g, b = image.getpixel((u,y))
                if r - max(g,b) > 45 and not (step < 5 and y < (bottom+top)/2):
                    samples.append(y)
        if not samples:
            # Overlapping traces near the baseline or at the final plateau.
            values.append(values[-1] if values else 0)
            continue
        pressure = low + (bottom - median(samples)) * (high-low)/(bottom-top)
        values.append(max(0, round(pressure - 34.798, 1)))
    traces[case] = values
print(traces)
Path("app/offwell.json").write_text(json.dumps(traces, indent=2) + "\n")
