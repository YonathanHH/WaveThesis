"use client";
import { useEffect, useRef } from "react";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// Analytic approximation. Display units and vertical scaling are illustrative.
export default function Terrain({ model, section, reset, mesh }) {
  const host = useRef(null);
  useEffect(() => {
    const el = host.current,
      canvas = document.createElement("canvas");
    el.append(canvas);
    const camera = new T.OrthographicCamera(-7, 7, 5, -5, 0.1, 100);
    camera.position.set(...(section ? [0, 0.01, 16] : [7, 7.6, 12]));
    const nav = new OrbitControls(camera, canvas);
    nav.target.y = section ? 0.35 : 0.25;
    nav.enablePan = false;
    nav.enableRotate = !section;
    nav.minZoom = 0.62;
    nav.maxZoom = 2.4;
    nav.minPolarAngle = 0.28;
    nav.maxPolarAngle = 1.48;
    nav.update();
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
    if (mesh && !section) segments(lines, 0x092954, 0.52);
    const floor = [],
      edges = [];
    for (let i = -10; i <= 10; i++) {
      const a = i / 2;
      floor.push(-5, -1.6, a, 5, -1.6, a, a, -1.6, -5, a, -1.6, 5);
    }
    if (!section) segments(floor, 0x6e98bf, 0.23);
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
      }
    segments(edges, 0x7feaf3, 0.95);
    const top = 2.45,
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
      0xffb064,
    );
    part(new T.SphereGeometry(0.09), top, 0xffc480);
    part(new T.SphereGeometry(0.13), well + 0.06, 0xffad62);
    part(
      new T.TorusGeometry(0.25, 0.022, 8, 44),
      well + 0.04,
      0xffc07e,
    ).rotation.x = Math.PI / 2;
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
      renderer.render(scene, camera);
      const q = new T.Vector3(0, top, 0).project(camera);
      label.style.left = (q.x + 1) * 50 + "%";
      label.style.top = ((1 - q.y) * el.clientHeight) / 2 + "px";
    }
    const resize = new ResizeObserver(() => {
      const w = el.clientWidth,
        b = el.clientHeight;
      if (!w || !b) return;
      const span = Math.max(
        section ? 10 : 13.1,
        ((section ? 6.7 : 9.3) * w) / b,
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
  return (
    <div ref={host} className="terrain">
      <div className="fallback">
        <img src={"/B.1." + model.id + ".png"} alt="Original case geometry" />
        WebGL unavailable · Thesis geometry
      </div>
    </div>
  );
}
