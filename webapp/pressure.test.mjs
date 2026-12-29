import test from "node:test";
import assert from "node:assert/strict";
import cases from "./app/cases.json" with { type: "json" };
import traces from "./app/offwell.json" with { type: "json" };
import {
  start,
  end,
  wellAt,
  referenceAt,
  radialWeight,
  riseAt,
} from "./app/pressure.mjs";

test("the original six well endpoints survive interpolation", () => {
  assert.deepEqual(
    cases.map((c) => Math.round(wellAt(c, end))),
    [51, 49, 50, 48, 43, 40],
  );
});
test("every frame stays within the fixed scale and matches both anchors", () => {
  for (const c of cases)
    for (let i = 0; i <= 780; i++) {
      const t = start + ((end - start) * i) / 780;
      const well = wellAt(c, t),
        outer = referenceAt(traces, c.id, t);
      assert.ok(0 <= outer && outer <= well && well <= 52);
      assert.equal(riseAt(well, outer, radialWeight(0, 0)), well);
      assert.ok(
        Math.abs(riseAt(well, outer, radialWeight(4, 4)) - outer) < 1e-8,
      );
      const middle = riseAt(well, outer, radialWeight(2, 0));
      assert.ok(middle >= outer && middle <= well);
      assert.equal(radialWeight(2, 0), radialWeight(0, -2));
    }
});
test("the case 4 proxy affects only the outer trace", () => {
  assert.equal(traces[4], undefined);
  for (const t of [start, 0, 3.5, end]) {
    assert.equal(
      referenceAt(traces, 4, t),
      (referenceAt(traces, 2, t) + referenceAt(traces, 6, t)) / 2,
    );
  }
});
