"use client";
import { useState, useRef } from "react";
import {
  BookOpen,
  ArrowUpRight,
  RotateCcw,
  Grid3x3,
  Box,
  ChartSpline,
  Mouse,
  Layers3,
  Info,
  X,
  MapPin,
  Activity,
  ChevronRight,
  Maximize2,
  Minimize2,
} from "lucide-react";
import Terrain from "./Terrain";
import cases from "./cases.json";

const colors = [
  "#bf9fff",
  "#ffab70",
  "#7cb5ff",
  "#4de2cd",
  "#e8cd71",
  "#f28fb9",
];
const name = (i) => "Case 0" + i;
function Wave({ waves, amp, logo = false }) {
  return (
    <svg
      viewBox="0 0 60 32"
      width={logo ? 46 : 58}
      fill="none"
      aria-hidden="true"
    >
      {(logo ? [0, 5, 10] : [5]).map((y) => (
        <path
          key={y}
          d={Array.from(
            { length: 91 },
            (_, i) =>
              (i ? "L" : "M") +
              (1 + (i * 58) / 90) +
              "," +
              (11 + y + amp * 10 * Math.cos((i / 90) * waves * Math.PI * 2)),
          ).join("")}
          stroke="currentColor"
          strokeWidth={logo ? 3 : 1.8}
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}
function Chart({ selected, pick }) {
  const [time, setTime] = useState(7),
    [all, setAll] = useState(true);
  const x = (t) => 46 + (t + 0.8) * 88,
    y = (p) => 190 - 3.18 * p;
  const timeLabel =
    time === 7
      ? "116 days"
      : time < 3
        ? (10 ** time).toPrecision(2) + " s"
        : time < 5
          ? (10 ** time / 3600).toFixed(1) + " h"
          : (10 ** time / 86400).toFixed(1) + " days";
  const at = (c) => c.points.find((p) => p[0] >= time) ?? c.points.at(-1);
  const visible = cases.filter((c) => all || c.amp === selected.amp);
  return (
    <section className="panel chart">
      <div className="row">
        <h2>
          <Activity />
          Pressure response
        </h2>
        <select
          aria-label="Comparison group"
          value={all ? "all" : "same"}
          onChange={(e) => setAll(e.target.value === "all")}
        >
          <option value="all">All six cases</option>
          <option value="same">Same amplitude</option>
        </select>
      </div>
      <div className="plot">
        <div>
          <div className="caption">
            Pressure rise (bar) <span>≈ digitized curves</span>
          </div>
          <svg
            className="graph"
            viewBox="0 0 772 225"
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setTime(
                Math.min(
                  7,
                  Math.max(
                    -0.8,
                    (((e.clientX - r.left) / r.width) * 772 - 46) / 88 - 0.8,
                  ),
                ),
              );
            }}
          >
            {[0, 10, 20, 30, 40, 50].map((p) => (
              <g key={p}>
                <line x1="46" x2={x(7)} y1={y(p)} y2={y(p)} />
                <text x="28" y={y(p) + 4} textAnchor="end">
                  {p}
                </text>
              </g>
            ))}
            {[
              "1s",
              "10s",
              "100s",
              "1,000s",
              "10⁴s",
              "10⁵s",
              "10⁶s",
              "10⁷s",
            ].map((v, i) => (
              <text key={v} x={x(i)} y="215" textAnchor="middle">
                {v}
              </text>
            ))}
            {[...visible]
              .sort((a, b) => (a === selected) - (b === selected))
              .map((c) => (
                <polyline
                  key={c.id}
                  stroke={colors[c.id - 1]}
                  strokeWidth={selected === c ? 3.8 : 1.9}
                  fill="none"
                  points={c.points
                    .filter((p) => p[0] >= -0.8)
                    .map(([t, p]) => x(t) + "," + y(p))
                    .join(" ")}
                />
              ))}
            <line
              x1={x(time)}
              x2={x(time)}
              y1="12"
              y2="190"
              strokeDasharray="4 3"
              style={{ stroke: "#96acbe" }}
            />
            {visible.map((c) => (
              <circle
                key={c.id}
                cx={x(time)}
                cy={y(at(c)[1])}
                r={selected === c ? 5 : 3}
                fill={colors[c.id - 1]}
              />
            ))}
          </svg>
          <input
            type="range"
            min="-.8"
            max="7"
            step=".01"
            value={time}
            aria-label="Logarithmic injection time"
            aria-valuetext={timeLabel}
            onChange={(e) => setTime(+e.target.value)}
          />
          <div className="axis">Injection time · logarithmic scale</div>
        </div>
        <aside>
          <div className="row">
            At {timeLabel}
            <button onClick={() => setTime(7)}>End of test</button>
          </div>
          {visible.map((c) => (
            <button
              className={selected === c ? "active" : ""}
              onClick={() => pick(c)}
              key={c.id}
            >
              <i style={{ background: colors[c.id - 1] }} />
              {name(c.id)}
              <b>≈ {Math.round(at(c)[1])} bar</b>
            </button>
          ))}
        </aside>
      </div>
      <p>
        Approximate readings from thesis figures{" "}
        <a href="/4.4.4.png" target="_blank">
          4.4.4
        </a>{" "}
        and{" "}
        <a href="/4.4.5.png" target="_blank">
          4.4.5
        </a>
        . Permeable volume also varied across cases.
      </p>
    </section>
  );
}
export default function Page() {
  const [model, pick] = useState(cases[3]),
    [section, cut] = useState(false),
    [mesh, grid] = useState(true),
    [reset, setReset] = useState(0),
    [large, expand] = useState(false);
  const dialog = useRef(null);
  return (
    <>
      <header>
        <div className="row wrap">
          <strong>
            <Wave logo waves={1.25} amp={0.72} />
            WaveThesis
          </strong>
          <nav>
            <button onClick={() => dialog.current.showModal()}>
              <Info />
              Study notes
            </button>
            <a href="/thesis.pdf" target="_blank">
              <BookOpen />
              Read thesis
              <ArrowUpRight />
            </a>
          </nav>
        </div>
      </header>
      <main className="wrap">
        <div className="intro row">
          <div>
            <h1>Aquifer explorer</h1>
            <p>
              Compare six reconstructed basalt aquifers and their injection
              pressure histories.
            </p>
          </div>
          <span>
            <MapPin />
            Reykjanes Peninsula, Iceland
          </span>
        </div>
        <div className="layout">
          <section
            className={"panel viewport" + (large ? " full" : "")}
            onKeyDown={(e) => {
              if (e.key === "Escape") expand(false);
            }}
          >
            <div className="toolbar row">
              <div className="tabs">
                <button
                  className={!section ? "on" : ""}
                  onClick={() => cut(false)}
                >
                  <Box />
                  3D view
                </button>
                <button
                  className={section ? "on" : ""}
                  onClick={() => cut(true)}
                >
                  <ChartSpline />
                  Cross section
                </button>
              </div>
              <div className="actions">
                {!section && (
                  <button
                    className={mesh ? "on" : ""}
                    aria-pressed={mesh}
                    title="Toggle grid"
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
            <Terrain {...{ model, section, mesh, reset }} />
            <span className="well">Injection well</span>
            <div className="legend">
              <span>Low</span>
              <i />
              High <em>Relative elevation</em>
            </div>
            <div className="hint">
              <Mouse />
              {section ? "Scroll to zoom" : "Drag to rotate · Scroll to zoom"}
            </div>
            <div className="metrics" aria-live="polite">
              {[
                ["Selected", name(model.id)],
                ["Amplitude", model.amp.toFixed(1) + " m"],
                ["Blocks", model.blocks],
                [
                  "Final rise",
                  "≈ " + Math.round(model.points.at(-1)[1]) + " bar",
                ],
              ].map(([k, v]) => (
                <div key={k}>
                  <small>{k}</small>
                  <b>{v}</b>
                </div>
              ))}
            </div>
          </section>
          <section className="panel cases">
            <h2>
              <Layers3 />
              Model cases
            </h2>
            <div className="labels">
              <span>Case</span>
              <span>Profile</span>
              <span>Waves</span>
              <span>Amp.</span>
            </div>
            {cases.map((c) => (
              <button
                key={c.id}
                aria-label={name(c.id)}
                aria-pressed={c === model}
                onClick={() => pick(c)}
              >
                <b>0{c.id}</b>
                <Wave {...c} />
                <span>{c.waves}</span>
                <span>{c.amp.toFixed(1)} m</span>
                <ChevronRight />
              </button>
            ))}
            <a href={"/B.1." + model.id + ".png"} target="_blank">
              Original case geometry <ArrowUpRight />
            </a>
          </section>
        </div>
        <Chart selected={model} pick={pick} />
        <footer className="row">
          Yonathan Hary Hutagalung · Reykjavík University · 2024
          <a href="https://github.com/YonathanHH/WaveThesis">
            GitHub <ArrowUpRight />
          </a>
        </footer>
      </main>
      <dialog ref={dialog}>
        <div className="row">
          <h2>Study notes</h2>
          <button aria-label="Close" onClick={() => dialog.current.close()}>
            <X />
          </button>
        </div>
        <h3>Six synthetic aquifers</h3>
        <p>
          Water was injected at 0.5 kg/s for 10 million seconds at 10 °C. Each
          model represents a permeable layer between basalt flows. The viewer
          uses cosine surfaces with exaggerated heights to illustrate wave count
          and amplitude. The cross section cuts through the central well.
          Compare with the original geometry in Appendix B.
        </p>
        <h3>Reading the comparison</h3>
        <p>
          The chart follows colored lines digitized from pages 63–64. All six
          are visible from about 0.16 seconds. The curves start near zero and
          are interpreted as pressure rise. Readings are approximate, especially
          where lines overlap.
        </p>
        <p>
          At 1 m amplitude, the final increase falls from about 49 bar with one
          wave to 40 with three. Block count and permeable volume also changed,
          so the difference cannot be attributed to shape alone.
        </p>
        <a href="/cases.csv" download>
          Download case definitions <ArrowUpRight />
        </a>
      </dialog>
    </>
  );
}
