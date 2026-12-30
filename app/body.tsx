"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
export default function Body({
  selected,
  toggle,
}: {
  selected: string[];
  toggle: (s: string) => void;
}) {
  const host = useRef<HTMLDivElement>(null),
    chosen = useRef(selected),
    action = useRef(toggle),
    [error, setError] = useState(false),
    [back, setBack] = useState(false);
  chosen.current = selected;
  action.current = toggle;
  useEffect(() => {
    if (!host.current) return;
    const root = host.current;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      setError(true);
      return;
    }
    const scene = new THREE.Scene(),
      camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.15, 8.5);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    root.appendChild(renderer.domElement);
    renderer.domElement.setAttribute(
      "aria-label",
      "Rotatable three dimensional muscle group model",
    );
    renderer.domElement.setAttribute("role", "img");
    scene.add(new THREE.HemisphereLight(0xd9eaff, 0x343044, 2.8));
    const light = new THREE.DirectionalLight(0xffead4, 4);
    light.position.set(-3, 4, 5);
    scene.add(light);
    const rim = new THREE.DirectionalLight(0x849eff, 3);
    rim.position.set(3, 1, -4);
    scene.add(rim);
    const group = new THREE.Group();
    scene.add(group);
    const meshes: THREE.Mesh[] = [];
    const ell = (
      name: string,
      x: number,
      y: number,
      z: number,
      sx: number,
      sy: number,
      sz: number,
      rz = 0,
    ) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(1, 28, 20),
        new THREE.MeshStandardMaterial({
          color: 0x9cb2c9,
          metalness: 0.28,
          roughness: 0.38,
        }),
      );
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      m.rotation.z = rz;
      m.userData.name = name;
      group.add(m);
      meshes.push(m);
      return m;
    };
    ell("", 0, 2.05, 0, 0.28, 0.36, 0.27);
    ell("", 0, 1.65, 0, 0.15, 0.22, 0.16);
    ell("", 0, 0.85, 0, 0.59, 0.83, 0.24);
    ell("", 0, -0.05, 0, 0.44, 0.36, 0.25);
    for (const sign of [-1, 1]) {
      ell("Shoulders", sign * 0.65, 1.35, 0, 0.25, 0.29, 0.25, -sign * 0.3);
      ell("Chest", sign * 0.28, 1.13, 0.23, 0.29, 0.25, 0.13, -sign * 0.1);
      ell("Biceps", sign * 0.79, 0.8, 0.05, 0.18, 0.37, 0.18, sign * 0.15);
      ell("Triceps", sign * 0.78, 0.83, -0.12, 0.19, 0.36, 0.15, sign * 0.15);
      ell("Forearms", sign * 0.95, 0.18, 0.04, 0.14, 0.36, 0.14, sign * 0.2);
      ell("", sign * 1.05, -0.24, 0.04, 0.13, 0.2, 0.1);
      ell("Obliques", sign * 0.37, 0.5, 0.17, 0.13, 0.36, 0.13, sign * 0.1);
      ell("Lats", sign * 0.38, 0.85, -0.19, 0.23, 0.43, 0.15, sign * 0.1);
      ell("Back", sign * 0.2, 1.07, -0.25, 0.23, 0.36, 0.13);
      ell("Traps", sign * 0.22, 1.5, -0.15, 0.23, 0.22, 0.12, sign * 0.4);
      ell("Glutes", sign * 0.23, -0.15, -0.15, 0.25, 0.31, 0.2);
      ell("Quads", sign * 0.29, -0.73, 0.09, 0.24, 0.59, 0.22, -sign * 0.03);
      ell("Hamstrings", sign * 0.29, -0.75, -0.13, 0.21, 0.54, 0.17);
      ell("", sign * 0.3, -1.3, 0, 0.16, 0.16, 0.15);
      ell("Calves", sign * 0.3, -1.76, -0.04, 0.17, 0.43, 0.17);
      ell("", sign * 0.3, -2.24, 0.13, 0.15, 0.13, 0.3);
    }
    for (let i = 0; i < 3; i++)
      for (const s of [-1, 1])
        ell("Abs", s * 0.115, 0.76 - i * 0.19, 0.247, 0.11, 0.09, 0.07);
    const ray = new THREE.Raycaster(),
      pointer = new THREE.Vector2();
    let dragging = false,
      startX = 0,
      lastX = 0,
      moved = false;
    const down = (e: PointerEvent) => {
      dragging = true;
      startX = lastX = e.clientX;
      moved = false;
      renderer.domElement.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      if (Math.abs(e.clientX - startX) > 4) moved = true;
      group.rotation.y += (e.clientX - lastX) * 0.012;
      lastX = e.clientX;
    };
    const up = (e: PointerEvent) => {
      dragging = false;
      if (moved) return;
      const r = renderer.domElement.getBoundingClientRect();
      pointer.set(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        (-(e.clientY - r.top) / r.height) * 2 + 1,
      );
      ray.setFromCamera(pointer, camera);
      const hit = ray.intersectObjects(meshes)[0];
      if (hit?.object.userData.name) action.current(hit.object.userData.name);
    };
    renderer.domElement.addEventListener("pointerdown", down);
    renderer.domElement.addEventListener("pointermove", move);
    renderer.domElement.addEventListener("pointerup", up);
    const resize = () => {
      const w = root.clientWidth,
        h = root.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(root);
    resize();
    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      for (const m of meshes) {
        const on = chosen.current.includes(m.userData.name);
        (m.material as THREE.MeshStandardMaterial).color.set(
          on ? 0xf0b89c : 0x9cb2c9,
        );
        (m.material as THREE.MeshStandardMaterial).emissive.set(
          on ? 0x51291e : 0x000000,
        );
      }
      renderer.render(scene, camera);
    };
    animate();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.dispose();
      for (const m of meshes) {
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      }
      renderer.domElement.remove();
    };
  }, []);
  return (
    <div className="body-canvas" ref={host}>
      {error && (
        <div className="anatomy-fallback">
          <div className="inline">
            <button
              className={"pill " + (!back ? "light" : "")}
              onClick={() => setBack(false)}
            >
              Front
            </button>
            <button
              className={"pill " + (back ? "light" : "")}
              onClick={() => setBack(true)}
            >
              Back
            </button>
            <small>Shaded view · WebGL unavailable</small>
          </div>
          <svg
            viewBox="0 0 300 470"
            aria-label={back ? "Back muscle groups" : "Front muscle groups"}
          >
            <defs>
              <radialGradient id="neutralMuscle" cx=".3" cy=".25">
                <stop stopColor="#c8dbec" />
                <stop offset=".65" stopColor="#829eb9" />
                <stop offset="1" stopColor="#495e7c" />
              </radialGradient>
              <radialGradient id="activeMuscle" cx=".3" cy=".25">
                <stop stopColor="#ffd7b5" />
                <stop offset=".6" stopColor="#d99579" />
                <stop offset="1" stopColor="#87536a" />
              </radialGradient>
            </defs>
            <ellipse
              cx="150"
              cy="450"
              rx="65"
              ry="9"
              fill="#122342"
              opacity=".25"
            />
            <g fill="url(#neutralMuscle)" stroke="#e3edff55" strokeWidth=".7">
              <ellipse cx="150" cy="35" rx="23" ry="30" />
              <rect x="138" y="58" width="24" height="26" rx="10" />
              <path d="M113 80Q150 68 187 80L195 150 179 220 181 270 174 427Q162 448 153 428L150 290 146 428Q133 448 122 428L117 270 122 220 105 150Z" />
              <ellipse
                cx="67"
                cy="236"
                rx="10"
                ry="20"
                transform="rotate(15 67 236)"
              />
              <ellipse
                cx="233"
                cy="236"
                rx="10"
                ry="20"
                transform="rotate(-15 233 236)"
              />
              <ellipse cx="132" cy="435" rx="13" ry="9" />
              <ellipse cx="166" cy="435" rx="13" ry="9" />
            </g>
            {(back
              ? [
                  ["Traps", 150, 95, 28, 25, 0],
                  ["Back", 150, 134, 25, 37, 0],
                  ["Lats", 122, 145, 17, 39, -8],
                  ["Lats", 178, 145, 17, 39, 8],
                  ["Shoulders", 100, 101, 19, 22, 20],
                  ["Shoulders", 200, 101, 19, 22, -20],
                  ["Triceps", 88, 153, 14, 31, 15],
                  ["Triceps", 212, 153, 14, 31, -15],
                  ["Forearms", 75, 202, 11, 28, 12],
                  ["Forearms", 225, 202, 11, 28, -12],
                  ["Glutes", 130, 223, 21, 27, 0],
                  ["Glutes", 170, 223, 21, 27, 0],
                  ["Hamstrings", 129, 287, 18, 44, -2],
                  ["Hamstrings", 171, 287, 18, 44, 2],
                  ["Calves", 130, 380, 13, 34, 0],
                  ["Calves", 170, 380, 13, 34, 0],
                ]
              : [
                  ["Shoulders", 100, 101, 19, 22, 20],
                  ["Shoulders", 200, 101, 19, 22, -20],
                  ["Chest", 129, 115, 23, 21, 0],
                  ["Chest", 171, 115, 23, 21, 0],
                  ["Biceps", 88, 153, 14, 31, 15],
                  ["Biceps", 212, 153, 14, 31, -15],
                  ["Forearms", 75, 202, 11, 28, 12],
                  ["Forearms", 225, 202, 11, 28, -12],
                  ["Abs", 140, 152, 9, 11, 0],
                  ["Abs", 160, 152, 9, 11, 0],
                  ["Abs", 140, 176, 9, 11, 0],
                  ["Abs", 160, 176, 9, 11, 0],
                  ["Abs", 140, 200, 9, 11, 0],
                  ["Abs", 160, 200, 9, 11, 0],
                  ["Obliques", 121, 175, 9, 34, -5],
                  ["Obliques", 179, 175, 9, 34, 5],
                  ["Quads", 128, 282, 19, 49, -2],
                  ["Quads", 172, 282, 19, 49, 2],
                  ["Calves", 130, 380, 13, 34, 0],
                  ["Calves", 170, 380, 13, 34, 0],
                ]
            ).map(([name, x, y, rx, ry, r], i) => (
              <ellipse
                key={i}
                cx={Number(x)}
                cy={Number(y)}
                rx={Number(rx)}
                ry={Number(ry)}
                transform={`rotate(${r} ${x} ${y})`}
                fill={
                  selected.includes(String(name))
                    ? "url(#activeMuscle)"
                    : "url(#neutralMuscle)"
                }
                stroke="#e8f2ff60"
                strokeWidth=".7"
                onClick={() => toggle(String(name))}
              >
                <title>{name}</title>
              </ellipse>
            ))}
          </svg>
        </div>
      )}
    </div>
  );
}
