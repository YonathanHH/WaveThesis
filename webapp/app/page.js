"use client";
import { useState, useRef, useEffect } from "react";
import {
  ArrowUpRight,
  RotateCcw,
  Grid3x3,
  X,
  Maximize2,
  Minimize2,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Info,
} from "lucide-react";
import Terrain from "./Terrain";
import cases from "./cases.json";
import traces from "./offwell.json";
import { start, end, formatTime, wellAt, referenceAt } from "./pressure.mjs";

function Profile({ waves, amp }) {
  const d = Array.from(
    { length: 81 },
    (_, i) =>
      (i ? "L" : "M") +
      i +
      " " +
      (15 - amp * 11 * Math.cos((i / 40 - 1) * waves * Math.PI)),
  ).join(" ");
  return (
    <svg viewBox="0 0 80 32" aria-hidden="true">
      <path d={d + "V32H0Z"} fill="currentColor" opacity=".09" />
      <path d={d} stroke="currentColor" strokeWidth="1.9" fill="none" />
    </svg>
  );
}
const names = ["One", "Two", "Three"];
const colors = [
  "#305d99",
  "#8857ab",
  "#b34420",
  "#087671",
  "#926502",
  "#b33666",
];
const Xpos = (t) => 42 + (t - start) * 90,
  Y = (v) => 201 - v * 3.5;
const paths = cases.map((c) =>
  c.points
    .filter((p) => p[0] >= start)
    .map(([t, v]) => Xpos(t) + "," + Y(v))
    .join(" "),
);
function Chart({ model, pick, time, seek }) {
  const [all, setAll] = useState(true);
  const visible = cases.filter((c) => all || c.amp === model.amp);
  function move(e) {
    const r = e.currentTarget.getBoundingClientRect();
    seek(
      Math.max(
        start,
        Math.min(
          end,
          (((e.clientX - r.left) / r.width) * 776 - 42) / 90 + start,
        ),
      ),
    );
  }
  return (
    <section className="chart">
      <div className="line">
        <h2>Pressure at the well</h2>
        <select
          aria-label="Comparison group"
          value={all ? "all" : "same"}
          onChange={(e) => setAll(e.target.value === "all")}
        >
          <option value="all">All six cases</option>
          <option value="same">Same amplitude</option>
        </select>
      </div>
      <p>Pressure rise in bar · Click the curves to set the injection time.</p>
      <div className="comparison">
        <svg
          className="graph"
          viewBox="0 0 776 238"
          role="img"
          aria-label="Pressure rise versus time on a logarithmic axis"
          onPointerDown={move}
          onPointerMove={(e) => {
            if (e.buttons === 1) move(e);
          }}
        >
          {[0, 10, 20, 30, 40, 50].map((v) => (
            <g key={v}>
              <line x1="42" x2="744" y1={Y(v)} y2={Y(v)} stroke="#cdd3d1" />
              <text x="30" y={Y(v) + 5} textAnchor="end">
                {v}
              </text>
            </g>
          ))}
          {[
            "1 s",
            "10 s",
            "100 s",
            "10³ s",
            "10⁴ s",
            "10⁵ s",
            "10⁶ s",
            "10⁷ s",
          ].map((v, i) => (
            <text key={i} x={Xpos(i)} y="228" textAnchor="middle">
              {v}
            </text>
          ))}
          {[...visible]
            .sort((a, b) => Number(a === model) - Number(b === model))
            .map((c) => (
              <polyline
                key={c.id}
                stroke={colors[c.id - 1]}
                opacity={c === model ? 1 : 0.65}
                strokeWidth={c === model ? 4 : 2}
                fill="none"
                points={paths[c.id - 1]}
              />
            ))}
          <line
            x1={Xpos(time)}
            x2={Xpos(time)}
            y1="12"
            y2="202"
            stroke="#293e40"
            strokeDasharray="4 3"
          />
          {visible.map((c) => (
            <circle
              key={c.id}
              cx={Xpos(time)}
              cy={Y(wellAt(c, time))}
              r={model === c ? 6 : 4}
              stroke="white"
              fill={colors[c.id - 1]}
            />
          ))}
        </svg>
        <div className="keys">
          <div className="line">
            <b>At {formatTime(time)}</b>
            <button onClick={() => seek(end)}>End of test</button>
          </div>
          {visible.map((c) => (
            <button
              key={c.id}
              aria-pressed={model === c}
              onClick={() => pick(c)}
            >
              <i style={{ background: colors[c.id - 1] }} />
              Case {c.id}
              <span>≈ {Math.round(wellAt(c, time))} bar</span>
            </button>
          ))}
        </div>
      </div>
      <p>
        Logarithmic time scale. Well curves traced from{" "}
        <a href="/4.4.4.png" target="_blank">
          Figure 4.4.4
        </a>{" "}
        and{" "}
        <a href="/4.4.5.png" target="_blank">
          Figure 4.4.5
        </a>
        . Permeable volume also varied across cases.
      </p>
    </section>
  );
}

export default function Page() {
  const [model, pick] = useState(cases[3]),
    [section, cut] = useState(false),
    [pressure, shade] = useState(true),
    [mesh, grid] = useState(true),
    [arrows, showArrows] = useState(true),
    [reset, setReset] = useState(0),
    [large, expand] = useState(false);
  const [time, setTime] = useState(4.2),
    [playing, play] = useState(false),
    [speed, rate] = useState(1);
  const dialog = useRef(null);
  const rise = wellAt(model, time),
    reference = referenceAt(traces, model.id, time);
  function seek(t) {
    play(false);
    setTime(t);
  }
  useEffect(() => {
    if (!playing) return;
    let previous = performance.now(),
      frame;
    function advance(now) {
      const elapsed = Math.min(160, now - previous);
      if (elapsed >= 40) {
        previous = now;
        setTime((t) =>
          Math.min(end, t + (elapsed * speed * (end - start)) / 24000),
        );
      }
      frame = requestAnimationFrame(advance);
    }
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [playing, speed]);
  useEffect(() => {
    if (time >= end) play(false);
  }, [time]);
  useEffect(() => {
    function escape(e) {
      if (e.key === "Escape" && !dialog.current.open) expand(false);
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);
  function notes() {
    play(false);
    dialog.current.showModal();
  }
  return (
    <>
      <header>
        <div className="wrap line">
          <strong>
            <Profile waves={2} amp={0.95} />
            WaveThesis
          </strong>
          <nav>
            <button onClick={notes}>Study notes</button>
            <a href="/thesis.pdf" target="_blank">
              Read thesis <ArrowUpRight />
            </a>
          </nav>
        </div>
      </header>
      <main className="wrap">
        <div className="intro">
          <h1 className="ts-title">Aquifer explorer</h1>
          <p>
            Reykjanes Peninsula, Iceland <span>·</span> Injection at 0.5 kg/s
          </p>
        </div>
        <div className="layout">
          <section
            className={"viewport" + (large ? " full" : "")}
            aria-label="Interactive aquifer"
          >
            <div className="toolbar line">
              <div className="tabs">
                <button aria-pressed={!section} onClick={() => cut(false)}>
                  3D view
                </button>
                <button aria-pressed={section} onClick={() => cut(true)}>
                  Cross section
                </button>
              </div>
              <div className="actions">
                {!section && (
                  <button
                    title="Toggle grid"
                    aria-pressed={mesh}
                    onClick={() => grid(!mesh)}
                  >
                    <Grid3x3 />
                  </button>
                )}
                <button title="Reset view" onClick={() => setReset(reset + 1)}>
                  <RotateCcw />
                </button>
                <button
                  title={large ? "Exit expanded view" : "Expand view"}
                  onClick={() => expand(!large)}
                >
                  {large ? <Minimize2 /> : <Maximize2 />}
                </button>
              </div>
            </div>
            <div className="scene">
              <Terrain
                {...{
                  model,
                  section,
                  mesh,
                  reset,
                  pressure,
                  rise,
                  reference,
                  arrows,
                  time,
                }}
              />
              <span className="well">Well · ≈ {Math.round(rise)} bar</span>
              <span hidden className="probe" />
            </div>
            <div className="layer line">
              <select
                aria-label="Surface color"
                value={pressure ? "heat" : "elev"}
                onChange={(e) => shade(e.target.value === "heat")}
              >
                <option value="heat">Pressure rise</option>
                <option value="elev">Elevation</option>
              </select>
              <div className={"scale" + (pressure ? "" : " elev")}>
                {pressure ? "0" : "Low"}
                <i />
                {pressure ? "52 bar" : "High"}
              </div>
            </div>
            <div className="player">
              <button title="Start of test" onClick={() => seek(start)}>
                <SkipBack />
              </button>
              <button
                className="ts-button"
                aria-label={playing ? "Pause" : "Play"}
                onClick={() => {
                  if (time === end) setTime(start);
                  play(!playing);
                }}
              >
                {playing ? <Pause /> : <Play />}
              </button>
              <button title="End of test" onClick={() => seek(end)}>
                <SkipForward />
              </button>
              <output>{formatTime(time)}</output>
              <input
                type="range"
                min={start}
                max={end}
                step=".001"
                value={time}
                onChange={(e) => seek(+e.target.value)}
                aria-label="Logarithmic injection time"
                aria-valuetext={formatTime(time)}
                style={{
                  "--pct": (100 * (time - start)) / (end - start) + "%",
                }}
              />
              <select
                aria-label="Playback speed"
                value={speed}
                onChange={(e) => rate(+e.target.value)}
              >
                {[0.5, 1, 2, 4].map((v) => (
                  <option value={v} key={v}>
                    {v}×
                  </option>
                ))}
              </select>
            </div>
            <div className="map-notes">
              {pressure && (
                <label className="direction-toggle">
                  <input
                    type="checkbox"
                    checked={arrows}
                    onChange={(e) => showArrows(e.target.checked)}
                  />
                  Arrows toward lower pressure
                </label>
              )}
              <button className="note" onClick={notes}>
                <Info />
                Illustrative pressure map · How it’s estimated
              </button>
            </div>
          </section>
          <aside className="cases">
            <h2>Case {model.id}</h2>
            <p>
              {names[model.waves - 1]} {model.waves === 1 ? "wave" : "waves"} ·{" "}
              {model.amp.toFixed(1)} m amplitude · {model.blocks} blocks
            </p>
            <div className="labels">
              <span>Case</span>
              <span>Profile</span>
              <span>Amplitude</span>
              <span>Well rise</span>
            </div>
            {cases.map((c) => (
              <button
                key={c.id}
                aria-label={
                  "Case " +
                  c.id +
                  ", " +
                  c.waves +
                  " waves, " +
                  c.amp +
                  " m amplitude"
                }
                aria-pressed={c === model}
                onClick={() => pick(c)}
              >
                <b>{c.id}</b>
                <Profile {...c} />
                <span>{c.amp.toFixed(1)} m</span>
                <span>≈ {Math.round(wellAt(c, time))} bar</span>
              </button>
            ))}
            <div className="sources">
              <a href={"/B.1." + model.id + ".png"} target="_blank">
                Geometry <ArrowUpRight />
              </a>
              <a href={"/B.2." + model.id + ".png"} target="_blank">
                Block curves <ArrowUpRight />
              </a>
            </div>
            <p className="tip">
              {model.id === 4
                ? "Case 4 uses the average off-well rise from Cases 2 and 6."
                : "Select a case to compare it at the same time."}{" "}
              {pressure
                ? "Tap the surface to inspect a point."
                : "Drag to rotate in 3D view."}
            </p>
          </aside>
        </div>
        <Chart {...{ model, pick, time, seek }} />
        <footer className="line">
          Yonathan Hary Hutagalung · Reykjavík University · 2024
          <a href="https://github.com/YonathanHH/WaveThesis">
            GitHub <ArrowUpRight />
          </a>
        </footer>
      </main>
      <dialog ref={dialog}>
        <div className="line">
          <h2>Study notes</h2>
          <button aria-label="Close" onClick={() => dialog.current.close()}>
            <X />
          </button>
        </div>
        <h3>What the arrows mean</h3>
        <p>
          Arrows point away from the well toward lower estimated pressure along
          the reconstructed layer. The moving dots show direction only. Their
          speed does not represent fluid velocity or the speed of a pressure
          front. The thesis does not provide a full 3D flow field.
        </p>
        <h3>What the colors mean</h3>
        <p>
          The map illustrates pressure rise above the starting pressure. The
          well follows the published curve. Elsewhere, colors interpolate
          outward with logarithmic distance to a representative off-well reading
          from Appendix B.2. Its placement at the corners is a visual
          assumption. The original 3D pressure field is unavailable.
        </p>
        <p>
          The panels for Cases 4 and 5 appear identical. Their well curve
          matches Case 5. For Case 4 only, the outer estimate averages Cases 2
          and 6, which also have 1 m amplitude. The six well curves remain
          separate.
        </p>
        <h3>Reading the experiment</h3>
        <p>
          Each model received water at 10 °C for 10 million seconds, about 116
          days. Playback advances in equal logarithmic steps. The shared
          timeline starts near 0.16 seconds. Estimates from Figures 4.4.4–5 and
          Appendix B.2 are approximate, especially where lines overlap.
        </p>
        <p>
          These synthetic surfaces use exaggerated heights. The center cut
          crosses the injection well. At 1 m amplitude the final well rise drops
          from about 49 bar with one wave to 40 with three. Permeable volume
          also changed, so the difference cannot be attributed to geometry
          alone.
        </p>
        <a href="/cases.csv" download>
          Download case definitions
        </a>
      </dialog>
    </>
  );
}
