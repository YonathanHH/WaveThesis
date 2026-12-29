"use client";
import { useEffect, useRef } from "react";
import { radialWeight, riseAt } from "./pressure.mjs";
import { pressureArrows } from "./pressureArrows";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// Analytic approximation. Display units and vertical scaling are illustrative.
export default function Terrain({
  model,
  section,
  reset,
  mesh,
  pressure,
  arrows,
  time,
  rise,
  reference,
}) {
  const cameraState = useRef(null);
  const host = useRef(null),
    update = useRef(null);
  useEffect(() => {
    const el = host.current,
      canvas = document.createElement("canvas");
    el.append(canvas);
    const camera = new T.OrthographicCamera(-7, 7, 5, -5, 0.1, 100);
    camera.position.set(...(section ? [0, 0.01, 16] : [7, 7.6, 12]));
    const nav = new OrbitControls(camera, canvas);
    nav.target.y = section ? 0.35 : 0.68;
    nav.enablePan = false;
    nav.enableRotate = !section;
    nav.minZoom = 0.62;
    nav.maxZoom = 2.4;
    nav.minPolarAngle = 0.28;
    nav.maxPolarAngle = 1.48;
    const previous = cameraState.current;
    if (previous && previous.section === section && previous.reset === reset) {
      camera.position.copy(previous.position);
      camera.zoom = previous.zoom;
      camera.updateProjectionMatrix();
    }
    nav.update();
    const layers = [];
    const scene = new T.Scene(),
      n = 84,
      depth = section ? 1 : n;
    const h = (x, z) =>
      model.amp *
      0.56 *
      (Math.cos((Math.PI * x * model.waves) / 4) +
        Math.cos((Math.PI * z * model.waves) / 4));
    const ramp = [
      "#182b76",
      "#1258ad",
      "#0786c3",
      "#09b6cc",
      "#35ddcc",
      "#b0f5bf",
    ].map((c) => new T.Color(c));
    const surface = new T.BufferGeometry(),
      vertices = [],
      colors = [],
      indices = [],
      lines = [];
    const line = (a, b) => lines.push(...a, ...b);
    for (let j = 0; j <= depth; j++)
      for (let i = 0; i <= n; i++) {
        const x = (i * 8) / n - 4,
          z = section ? j * 0.06 : (j * 8) / n - 4,
          y = h(x, z),
          k = j * (n + 1) + i;
        const t = T.MathUtils.clamp(2.4 + y * 2.25, 0, 4.99),
          m = Math.floor(t);
        const color = ramp[m].clone().lerp(ramp[m + 1], t - m);
        vertices.push(x, y, z);
        colors.push(...color.toArray());
        if (i < n && j < depth)
          indices.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2);
        if (i < n && j % 2 === 0)
          line([x, y + 0.009, z], [x + 8 / n, h(x + 8 / n, z) + 0.009, z]);
        if (j < depth && i % 2 === 0 && !section)
          line([x, y + 0.009, z], [x, h(x, z + 8 / n) + 0.009, z + 8 / n]);
      }
    surface.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    surface.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    surface.setIndex(indices);
    surface.computeVertexNormals();
    const sheet = new T.Mesh(
      surface,
      new T.MeshStandardMaterial({
        vertexColors: true,
        side: T.DoubleSide,
        roughness: 0.79,
      }),
    );
    scene.add(sheet);
    function register(obj) {
      const g = obj.geometry,
        pos = g.attributes.position;
      const weights = Float32Array.from({ length: pos.count }, (_, i) =>
        radialWeight(pos.getX(i), section ? 0 : pos.getZ(i)),
      );
      if (!g.attributes.color)
        g.setAttribute(
          "color",
          new T.BufferAttribute(new Float32Array(pos.count * 3).fill(1), 3),
        );
      const heat = new T.MeshBasicMaterial({
        vertexColors: true,
        side: T.DoubleSide,
      });
      layers.push({
        obj,
        weights,
        heat,
        base: obj.material,
        original: g.attributes.color.array.slice(),
      });
    }
    register(sheet);
    const sun = new T.DirectionalLight(0xf0ffff, 2.15);
    sun.position.set(-4, 9, 3);
    scene.add(sun, new T.AmbientLight(0xffffff, 1.32));
    function segments(points, color, opacity) {
      const geometry = new T.BufferGeometry();
      geometry.setAttribute(
        "position",
        new T.Float32BufferAttribute(points, 3),
      );
      scene.add(
        new T.LineSegments(
          geometry,
          new T.LineBasicMaterial({ color, transparent: true, opacity }),
        ),
      );
    }
    if (mesh && !section) segments(lines, 0x122835, 0.29);
    const floor = [],
      edges = [];
    for (let i = -10; i <= 10; i++) {
      const a = i / 2;
      floor.push(-5, -1.6, a, 5, -1.6, a, a, -1.6, -5, a, -1.6, 5);
    }
    if (!section) segments(floor, 0x466166, 0.18);
    for (const axis of section ? [0] : [0, 1])
      for (const side of section ? [0.06] : [-4, 4]) {
        const p = (a, b = 0) =>
          axis ? [side, h(side, a) - b, a] : [a, h(a, side) - b, side];
        const v = [],
          idx = [],
          thick = section ? 0.2 : 0.105;
        for (let i = 0; i <= n; i++) {
          const a = (i * 8) / n - 4,
            k = i * 2;
          v.push(...p(a), ...p(a, thick));
          if (i < n) {
            idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3);
            edges.push(...p(a), ...p(a + 8 / n));
          }
        }
        const geo = new T.BufferGeometry();
        geo.setAttribute("position", new T.Float32BufferAttribute(v, 3));
        geo.setIndex(idx);
        scene.add(
          new T.Mesh(
            geo,
            new T.MeshBasicMaterial({
              color: section ? 0x0e97bd : 0x14528d,
              side: T.DoubleSide,
            }),
          ),
        );
        register(scene.children.at(-1));
      }
    segments(edges, 0x233e49, 0.56);
    const top = 2.8,
      well = h(0, 0);
    function part(geometry, y, color) {
      const obj = new T.Mesh(geometry, new T.MeshBasicMaterial({ color }));
      obj.position.y = y;
      scene.add(obj);
      return obj;
    }
    part(
      new T.CylinderGeometry(0.036, 0.036, top - well, 16),
      (well + top) / 2,
      0x172628,
    );
    part(new T.SphereGeometry(0.09), top, 0x152c31);
    part(new T.SphereGeometry(0.13), well + 0.06, 0xffffff);
    part(
      new T.TorusGeometry(0.25, 0.022, 8, 44),
      well + 0.04,
      0x172628,
    ).rotation.x = Math.PI / 2;
    const directions = pressureArrows(h, section, model.waves);
    scene.add(directions.group);
    const label = el.parentNode.querySelector(".well");
    let renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      canvas.remove();
      nav.dispose();
      el.classList.add("unavailable");
      return () => el.classList.remove("unavailable");
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    function draw() {
      directions.orient(camera);
      renderer.render(scene, camera);
      const q = new T.Vector3(0, top, 0).project(camera);
      label.style.left = (q.x + 1) * 50 + "%";
      label.style.top = ((1 - q.y) * el.clientHeight) / 2 + "px";
    }
    const probe = el.parentNode.querySelector(".probe");
    const ray = new T.Raycaster();
    const palette = [
      "#253d89",
      "#178fc0",
      "#26b9ae",
      "#65ce92",
      "#ffbb36",
      "#f35b27",
      "#c72b22",
    ].map((c) => new T.Color(c));
    let sample = null,
      last;
    const paintLabel = () => {
      probe.hidden = !sample || !last?.pressure;
      if (probe.hidden) return;
      const v = sample.point.clone().project(camera);
      probe.style.left =
        Math.min(
          el.clientWidth - 62,
          Math.max(62, ((1 + v.x) * el.clientWidth) / 2),
        ) + "px";
      probe.style.top = ((1 - v.y) * el.clientHeight) / 2 + "px";
      probe.textContent =
        "≈ " +
        Math.round(riseAt(last.rise, last.reference, sample.weight)) +
        " bar";
    };
    function inspect(e) {
      if (e.buttons || !last?.pressure) return;
      const r = canvas.getBoundingClientRect();
      ray.setFromCamera(
        new T.Vector2(
          (2 * (e.clientX - r.left)) / r.width - 1,
          1 - (2 * (e.clientY - r.top)) / r.height,
        ),
        camera,
      );
      const hit = ray.intersectObjects(
        layers.map((l) => l.obj),
        false,
      )[0];
      sample = hit
        ? {
            point: hit.point,
            weight: radialWeight(hit.point.x, section ? 0 : hit.point.z),
          }
        : null;
      paintLabel();
    }
    function clear() {
      sample = null;
      paintLabel();
    }
    canvas.addEventListener("pointermove", inspect);
    canvas.addEventListener("click", inspect);
    canvas.addEventListener("pointerleave", clear);
    nav.addEventListener("change", clear);
    update.current = (pressure, rise, reference, arrows, time) => {
      directions.sync(pressure && arrows && rise > reference, time);
      if (last?.pressure === false && !pressure) return;
      last = { pressure, rise, reference };
      const color = new T.Color();
      for (const { obj, weights, original, heat, base } of layers) {
        obj.material = pressure ? heat : base;
        const attr = obj.geometry.attributes.color;
        if (!pressure) attr.array.set(original);
        else
          for (let i = 0; i < weights.length; i++) {
            const v = Math.min(
              5.999,
              (riseAt(rise, reference, weights[i]) * 6) / 52,
            );
            const k = Math.floor(v);
            color
              .copy(palette[k])
              .lerp(palette[k + 1], v - k)
              .toArray(attr.array, i * 3);
          }
        attr.needsUpdate = true;
      }
      paintLabel();
      draw();
    };
    const resize = new ResizeObserver(() => {
      const w = el.clientWidth,
        b = el.clientHeight;
      if (!w || !b) return;
      const span = Math.max(
        section ? 10 : 12.2,
        ((section ? 6.7 : 7.65) * w) / b,
      );
      camera.left = -span / 2;
      camera.right = span / 2;
      camera.top = (span * b) / w / 2;
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
      renderer.setSize(w, b);
      draw();
    });
    resize.observe(el);
    nav.addEventListener("change", draw);
    return () => {
      cameraState.current = {
        position: camera.position.clone(),
        zoom: camera.zoom,
        section,
        reset,
      };
      update.current = null;
      clear();
      for (const l of layers) {
        l.base.dispose();
        l.heat.dispose();
      }
      resize.disconnect();
      nav.dispose();
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      renderer.dispose();
      canvas.remove();
    };
  }, [model, section, reset, mesh]);
  useEffect(() => {
    update.current?.(pressure, rise, reference, arrows, time);
  }, [pressure, rise, reference, arrows, time, model, section, reset, mesh]);
  return (
    <div ref={host} className="terrain">
      <div className="fallback">
        <img src={"/B.1." + model.id + ".png"} alt="Original case geometry" />
        WebGL unavailable · Thesis geometry
      </div>
    </div>
  );
}
