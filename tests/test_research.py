import re
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from analysis.compare_cases import comparison
from tools.pressure_csv import read_pressure

ROOT = Path(__file__).resolve().parents[1]


class ResearchTests(unittest.TestCase):
    def test_estimates_by_wave_count(self):
        values = comparison()
        self.assertEqual(values[0.5].tolist(), [51, 50, 43])
        self.assertEqual(values[1.0].tolist(), [49, 48, 40])

    def test_pressure_formats_keep_first_observation(self):
        with TemporaryDirectory() as folder:
            path = Path(folder) / "example.csv"
            for header in ("", "time,pressure\n"):
                with self.subTest(header=header):
                    path.write_text(header + "1,35\n10,38\n", encoding="utf8")
                    self.assertEqual(read_pressure(path), ([1, 10], [35, 38]))

    def test_research_links(self):
        docs = [ROOT / "README.md", ROOT / "tools/README.md",
                ROOT / "research/index.html", *(ROOT / "research").rglob("*.md")]
        for doc in docs:
            text = doc.read_text(encoding="utf-8-sig")
            for url in re.findall(r'(?:href="|src="|\]\()([^")]+)', text):
                if not url.startswith(("#", "http:", "https:")):
                    self.assertTrue((doc.parent / url).exists(), f"{doc} -> {url}")
