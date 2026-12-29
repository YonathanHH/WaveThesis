import * as T from "three";
import { start, end } from "./pressure.mjs";

// The reconstructed pressure decreases with horizontal radius. Follow
// outward rays over the mesh, without treating them as particle tracks.
export function pressureArrows(height, section, waves) {
  const group = new T.Group();
  const pulses = [];
  const tips = [];
  const ink = new T.MeshBasicMaterial({ color: 0x102737 });
  const outline = new T.MeshBasicMaterial({
    color: 0xffffff,
    side: T.BackSide,
  });
  const dot = new T.MeshBasicMaterial({ color: 0xffffff });
  const count = section ? 2 : 4;
  // End near the next crest on the multi-wave surfaces.
  const radius = waves === 2 ? 3.48 : waves === 3 ? 2.38 : 2.8;
  for (let i = 0; i < count; i++) {
    const angle = (i * Math.PI * 2) / count;
    const dx = Math.cos(angle),
      dz = Math.sin(angle);
    function point(radius) {
      const x = radius * dx,
        z = radius * dz;
      return new T.Vector3(x, height(x, z) + (section ? 0.27 : 0.19), z);
    }
    const path = new T.CatmullRomCurve3(
      Array.from({ length: 31 }, (_, j) =>
        point(0.56 + ((radius - 0.56) * j) / 30),
      ),
    );
    const base = path.getPoint(1);
    const direction = point(radius + 0.32)
      .sub(base)
      .normalize();
    for (const edge of [false, true]) {
      const material = edge ? outline : ink;
      const shaft = new T.Mesh(
        new T.TubeGeometry(path, 36, edge ? 0.066 : 0.043, 10, false),
        material,
      );
      const length = edge ? 0.44 : 0.37;
      const head = new T.Mesh(
        new T.ConeGeometry(edge ? 0.19 : 0.155, length, 20),
        material,
      );
      tips.push({ head, direction, base, length });

      group.add(shaft, head);
    }
    const marker = new T.Mesh(new T.SphereGeometry(0.068, 12, 8), dot);
    group.add(marker);
    pulses.push({ path, marker });
  }
  function sync(visible, time) {
    group.visible = visible;
    if (!visible) return;
    // A repeating cue on the log-time clock, independent of physical speed.
    const phase = (((time - start) / (end - start)) * 10) % 1;
    for (const { path, marker } of pulses) {
      path.getPointAt(phase, marker.position);
      marker.scale.setScalar(Math.min(1, phase * 8, (1 - phase) * 8));
    }
  }
  // Orient each tip along the shaft as seen from this camera, so it
  // remains legible even when the slope runs almost toward the viewer.
  const view = new T.Vector3(),
    tangent = new T.Vector3();
  const up = new T.Vector3(0, 1, 0);
  function orient(camera) {
    camera.getWorldDirection(view);
    for (const { head, direction, base, length } of tips) {
      tangent.copy(direction).projectOnPlane(view).normalize();
      head.visible = tangent.lengthSq() > 0;
      head.quaternion.setFromUnitVectors(up, tangent);
      head.position.copy(base).addScaledVector(tangent, length / 2 - 0.05);
    }
  }
  return { group, sync, orient };
}
