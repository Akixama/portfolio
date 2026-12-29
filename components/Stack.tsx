"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type * as THREE_NS from "three";
import { CHRONO, type Project } from "@/lib/projects";
import { setGround } from "@/lib/ground";
import { drawCover, drawFacts, drawPicture, drawSpine } from "@/lib/print";

/**
 * A full stack developer, so: a stack. Ten books, oldest at the bottom, one per product. They
 * are real bodies: grab one, throw it, pull one out from the middle. Hovering slides a book out
 * towards you. Clicking takes it off the pile, turns it to face you and opens the cover, with
 * the project printed on the pages; closing puts it back where it was.
 *
 * Drawn with WebGL where there is some. Where there is not (hardware acceleration switched off,
 * a blocked driver), the same books, physics and camera are drawn with CSS 3D instead. The
 * printing is the same canvas either way.
 *
 * The plain list is what the server sends. It stays for keyboards and screen readers, and only
 * shows itself if neither version has started after a few seconds.
 */

// A closed book lying down: W along the spine, H thick, D from spine to page edge.
const W = 4.7;
const H = 0.62;
const D = 3.0;
const BOARD = 0.07;
const PAPER = "#f7f2e6";

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeBoth = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const unit = (v: number) => Math.min(1, Math.max(0, v));

export function Stack() {
  const host = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const restack = useRef<() => void>(() => {});
  const shut = useRef<() => void>(() => {});
  const [ready, setReady] = useState(false);
  const [messy, setMessy] = useState(false);
  const [open, setOpen] = useState<Project | null>(null);

  useEffect(() => {
    if (!open) return;
    panel.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => e.key === "Escape" && shut.current();
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let dead = false;
    let cleanup = () => {};

    (async () => {
      const [THREE, CANNON, { RoundedBoxGeometry }, { mergeGeometries }] = await Promise.all([
        import("three"),
        import("cannon-es"),
        import("three/examples/jsm/geometries/RoundedBoxGeometry.js"),
        import("three/examples/jsm/utils/BufferGeometryUtils.js"),
      ]);
      const family = getComputedStyle(document.body).fontFamily;
      await document.fonts.load(`800 60px ${family}`).catch(() => {});
      if (dead) return;

      const probe = document.createElement("canvas").getContext("webgl2");
      probe?.getExtension("WEBGL_lose_context")?.loseContext();
      let gl: THREE_NS.WebGLRenderer | null = null;
      if (probe) {
        try {
          gl = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        } catch {
          gl = null;
        }
      }
      const css = gl ? null : await import("three/examples/jsm/renderers/CSS3DRenderer.js");
      if (dead) {
        gl?.dispose();
        return;
      }
      const flatR = css ? new css.CSS3DRenderer() : null;
      const view = (gl ?? flatR)!;

      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (gl) {
        gl.setPixelRatio(Math.min(devicePixelRatio, 1.5));
        gl.shadowMap.enabled = true;
        // Redrawn only when a book moves, not every time the camera drifts.
        gl.shadowMap.autoUpdate = false;
        gl.shadowMap.type = THREE.PCFSoftShadowMap;
      }
      el.appendChild(view.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
      scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d2c4, 2.1));
      const sun = new THREE.DirectionalLight(0xffffff, 2.2);
      sun.position.set(-6, 13, 9);
      sun.castShadow = true;
      sun.shadow.mapSize.set(1536, 1536);
      sun.shadow.radius = 7;
      sun.shadow.bias = -0.0004;
      sun.shadow.normalBias = 0.03;
      Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 12, bottom: -8, far: 40 });
      scene.add(sun);

      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(80, 80),
        new THREE.ShadowMaterial({ opacity: 0.2 }),
      );
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      scene.add(floor);

      const trash: { dispose(): void }[] = [floor.geometry, floor.material as THREE_NS.Material];
      let dirty = true;
      let fresh = true; // the shadows need drawing again

      /* ---------- binding a book, in either renderer ---------- */

      const PX = 100;
      const aniso = gl?.capabilities.getMaxAnisotropy() ?? 1;
      const basis = (x: number[], y: number[], z: number[]) =>
        new THREE.Quaternion().setFromRotationMatrix(
          new THREE.Matrix4().makeBasis(
            new THREE.Vector3(...x),
            new THREE.Vector3(...y),
            new THREE.Vector3(...z),
          ),
        );
      // Which way is up for something printed on the spine, on a page, and inside the cover
      // (which is upside down until the cover has swung over).
      const SPINE = new THREE.Quaternion();
      const PAGE = basis([0, 0, -1], [-1, 0, 0], [0, 1, 0]);
      const INSIDE = basis([0, 0, 1], [-1, 0, 0], [0, -1, 0]);

      type Draw = (c: CanvasRenderingContext2D, w: number, h: number, done: () => void) => void;

      /** A printed sheet: one canvas, shown on a plane or as the element itself. */
      const print = (
        into: THREE_NS.Object3D,
        w: number,
        h: number,
        at: [number, number, number],
        turn: THREE_NS.Quaternion,
        res: number,
        lit: boolean,
        draw: Draw,
      ) => {
        const cv = document.createElement("canvas");
        cv.width = Math.round(w * res);
        cv.height = Math.round(h * res);
        const c = cv.getContext("2d")!;
        let o: THREE_NS.Object3D;
        if (css) {
          cv.className = "st-print";
          cv.style.width = `${w * PX}px`;
          cv.style.height = `${h * PX}px`;
          o = new css.CSS3DObject(cv);
          o.scale.setScalar(1 / PX);
          draw(c, cv.width, cv.height, () => {});
        } else {
          const map = new THREE.CanvasTexture(cv);
          map.colorSpace = THREE.SRGBColorSpace;
          map.anisotropy = aniso;
          draw(c, cv.width, cv.height, () => {
            map.needsUpdate = true;
            // Sent to the graphics card now, not on the frame where it is first seen.
            gl!.initTexture(map);
            dirty = true;
          });
          const g = new THREE.PlaneGeometry(w, h);
          const m = lit
            ? new THREE.MeshStandardMaterial({ map, roughness: 0.62 })
            : new THREE.MeshBasicMaterial({ map });
          const mesh = new THREE.Mesh(g, m);
          mesh.receiveShadow = lit;
          trash.push(map, g, m);
          o = mesh;
        }
        o.position.set(...at);
        o.quaternion.copy(turn);
        into.add(o);
        return o;
      };

      /** A flat CSS face, shaded by hand. Only used without WebGL. */
      const face = (
        into: THREE_NS.Object3D,
        w: number,
        h: number,
        color: string,
        at: [number, number, number],
        rx: number,
        ry: number,
      ) => {
        const d = document.createElement("div");
        d.className = "st-face";
        d.style.width = `${w * PX + 1}px`;
        d.style.height = `${h * PX + 1}px`;
        d.style.background = color;
        const o = new css!.CSS3DObject(d);
        o.scale.setScalar(1 / PX);
        o.position.set(...at);
        o.rotation.set(rx, ry, 0);
        into.add(o);
      };

      const flatBoard = new RoundedBoxGeometry(W, BOARD, D, 3, 0.03);
      const spineBoard = new RoundedBoxGeometry(W, H, BOARD, 3, 0.03);
      // The back board and the spine are one piece of cloth, so they are one thing to draw.
      const back = mergeGeometries([
        flatBoard.clone().translate(0, -H / 2 + BOARD / 2, 0),
        spineBoard.clone().translate(0, 0, D / 2 - BOARD / 2),
      ]);
      // One plain box throws the shadow for the whole book.
      const caster = new THREE.BoxGeometry(W - 0.03, H - 0.03, D - 0.03);
      const unseen = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
      const block = new THREE.BoxGeometry(W - 0.14, H - BOARD * 2, D - BOARD - 0.08);
      const grip = new THREE.BoxGeometry(W, H, D);
      const ghost = new THREE.MeshBasicMaterial({ visible: false });
      const paper = new THREE.MeshStandardMaterial({ color: "#efe7d4", roughness: 0.95 });
      trash.push(flatBoard, spineBoard, back, caster, unseen, block, grip, ghost, paper);

      const bind = (p: Project, root: THREE_NS.Object3D) => {
        // The cover turns on the edge it shares with the spine.
        const lid = new THREE.Group();
        lid.position.set(0, H / 2 - BOARD / 2, D / 2);
        root.add(lid);

        if (css) {
          const q = Math.PI / 2;
          const dim = (n: number) => `color-mix(in srgb, ${p.color} ${100 - n}%, black)`;
          face(root, W, D, dim(26), [0, -H / 2, 0], q, 0);
          face(root, W, H, p.color, [0, 0, D / 2 - 0.004], 0, 0);
          face(root, D, H, "#d9cfb8", [W / 2, 0, 0], 0, q);
          face(root, D, H, "#e9dfc9", [-W / 2, 0, 0], 0, -q);
          face(root, W, H, "#d9cfb8", [0, 0, -D / 2], 0, Math.PI);
          face(root, W, D, PAPER, [0, H / 2 - BOARD, 0], -q, 0);
          face(lid, W, D, dim(8), [0, BOARD / 2 - 0.02, -D / 2], q, 0);
        } else {
          const cloth = new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.62 });
          trash.push(cloth);
          const add = (g: THREE_NS.BufferGeometry, m: THREE_NS.Material, y: number, z: number, to = root) => {
            const b = new THREE.Mesh(g, m);
            b.position.set(0, y, z);
            b.receiveShadow = true;
            to.add(b);
          };
          add(back, cloth, 0, 0);
          add(block, paper, 0, -BOARD / 2 + 0.03);
          add(flatBoard, cloth, 0, -D / 2, lid);
          const shade = new THREE.Mesh(caster, unseen);
          shade.name = "caster";
          shade.castShadow = true;
          root.add(shade);
        }
        print(root, W - 0.1, H - 0.08, [0, 0, D / 2 + 0.004], SPINE, 400, true, (c, w, h, done) =>
          drawSpine(c, w, h, p, family, done),
        );
        print(lid, D - 0.08, W - 0.08, [0, BOARD / 2 + 0.004, -D / 2], PAGE, 220, true, (c, w, h, done) =>
          drawCover(c, w, h, p, family, done),
        );
        return lid;
      };

      /**
       * The two inside pages, printed when a book is first opened. This is several frames' worth of
       * work, so it is done before the book starts to move, and never while hovering.
       */
      const typeset = (it: Item) => {
        const w = D - 0.14;
        const h = W - 0.14;
        const res = Math.min(330, 200 * Math.max(1, devicePixelRatio));
        if (it.pages.length) return;
        it.pages.push(
            print(it.lid, w, h, [0, -BOARD / 2 - 0.006, -D / 2], INSIDE, res, false, (c, cw, ch, done) =>
              drawFacts(c, cw, ch, it.p, family, done),
            ),
            print(it.root, w, h, [0, H / 2 - BOARD + 0.006, 0], PAGE, res, false, (c, cw, ch, done) =>
              drawPicture(c, cw, ch, it.p, family, done),
            ),
        );
      };
      /* ---------- the pile ---------- */

      const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -24, 0), allowSleep: true });
      (world.solver as InstanceType<typeof CANNON.GSSolver>).iterations = 24;
      world.defaultContactMaterial.friction = 0.42;
      world.defaultContactMaterial.restitution = 0.06;

      const plane = (rx: number, ry: number) => {
        const b = new CANNON.Body({ mass: 0, shape: new CANNON.Plane() });
        b.quaternion.setFromEuler(rx, ry, 0);
        world.addBody(b);
        return b;
      };
      plane(-Math.PI / 2, 0);
      const wallL = plane(0, Math.PI / 2);
      const wallR = plane(0, -Math.PI / 2);
      plane(0, 0).position.z = -5;
      plane(0, Math.PI).position.z = 2.7;

      const shades: { o: THREE_NS.Object3D; d: HTMLElement }[] = [];
      let baseX = 0;

      const items = CHRONO.map((p, i) => {
        const root = new THREE.Mesh(grip, ghost);
        root.userData.i = i;
        scene.add(root);
        const lid = bind(p, root);
        if (css) {
          const d = document.createElement("div");
          d.className = "st-shade";
          const o = new css.CSS3DObject(d);
          o.scale.setScalar(1 / PX);
          scene.add(o);
          shades.push({ o, d });
        }

        const body = new CANNON.Body({
          mass: 2,
          shape: new CANNON.Box(new CANNON.Vec3(W / 2, H / 2, D / 2)),
          linearDamping: 0.06,
          angularDamping: 0.16,
          sleepSpeedLimit: 0.25,
          sleepTimeLimit: 0.4,
        });
        world.addBody(body);

        // A hand-made pile, not a rendered one: each sits a little off true, always the same.
        const j = Math.sin((i + 1) * 12.9898) * 43758.5453;
        const r1 = j - Math.floor(j) - 0.5;
        const r2 = ((j * 7.13) % 1) - 0.5;
        const home = {
          x: r1 * 0.5,
          y: H / 2 + i * (H + 0.002),
          z: r2 * 0.18,
          q: new CANNON.Quaternion().setFromEuler(0, r2 * 0.2 - 0.3, 0),
        };
        return { p, root, lid, body, home, pages: [] as THREE_NS.Object3D[], peek: 0, ajar: 0 };
      });
      type Item = (typeof items)[number];

      const joint = new CANNON.Body({ mass: 0, collisionFilterGroup: 0, collisionFilterMask: 0 });
      world.addBody(joint);

      /* ---------- layout ---------- */

      let small = false;
      const eye = () => (small ? 7.4 : 5.6);
      const aimAt = () => (small ? 5.4 : 3.05);
      const size = () => {
        const w = el.clientWidth;
        const h = el.clientHeight;
        if (!w || !h) return;
        small = w < 860;
        if (gl) gl.setSize(w, h, false);
        else flatR!.setSize(w, h);
        camera.aspect = w / h;
        const dist = small ? Math.max(27, 15.5 / camera.aspect) : Math.max(18.5, 27 / camera.aspect);
        camera.position.set(0, eye(), dist);
        camera.lookAt(0, aimAt(), 0);
        camera.updateProjectionMatrix();
        const half = Math.tan(THREE.MathUtils.degToRad(14)) * (dist - 3) * camera.aspect;
        // Beside the headline, the books stop at the end of the words instead of burying them.
        wallL.position.x = small ? -half : -half * 0.16;
        wallR.position.x = half;
        const nx = small ? 0 : half * 0.52;
        const dx = nx - baseX;
        baseX = nx;
        for (const it of items) it.body.position.x += dx;
        dirty = fresh = true;
      };

      /* ---------- stacking: an animation, so the pile always ends up perfect ---------- */

      type Move = { t0: number; from: InstanceType<typeof CANNON.Vec3>; q: InstanceType<typeof CANNON.Quaternion>; lift: number };
      let moves: (Move | null)[] = items.map(() => null);
      let building = false;

      const build = (fromSky: boolean, last = -1) => {
        building = true;
        const now = performance.now();
        items.forEach((it, i) => {
          if (!world.bodies.includes(it.body)) world.addBody(it.body);
          it.body.type = CANNON.Body.KINEMATIC;
          it.body.velocity.setZero();
          it.body.angularVelocity.setZero();
          if (fromSky) {
            it.body.position.set(baseX + it.home.x, 15 + i * 0.5, it.home.z);
            it.body.quaternion.setFromEuler(0, 0.9, i % 2 ? 0.25 : -0.25);
          }
          const far = Math.hypot(
            it.body.position.x - baseX - it.home.x,
            it.body.position.y - it.home.y,
            it.body.position.z - it.home.z,
          );
          moves[i] = {
            // Putting a book back: the others make room, then it slides in.
            t0: now + (still ? 0 : last < 0 ? i * 85 : i === last ? 200 : 0),
            from: it.body.position.clone(),
            q: it.body.quaternion.clone(),
            lift: fromSky || i === last ? 0 : Math.min(2.2, far * 0.9),
          };
        });
        setMessy(false);
      };

      const stepBuild = (now: number) => {
        let left = 0;
        items.forEach((it, i) => {
          const m = moves[i];
          if (!m) return;
          const t = still ? 1 : unit((now - m.t0) / 620);
          const e = 1 - Math.pow(1 - t, 4);
          it.body.position.set(
            m.from.x + (baseX + it.home.x - m.from.x) * e,
            m.from.y + (it.home.y - m.from.y) * e + Math.sin(Math.PI * t) * m.lift,
            m.from.z + (it.home.z - m.from.z) * e,
          );
          m.q.slerp(it.home.q, e, it.body.quaternion);
          if (t < 1) left++;
        });
        if (!left) {
          moves = items.map(() => null);
          building = false;
          items.forEach((it) => {
            it.body.type = CANNON.Body.DYNAMIC;
            it.body.velocity.setZero();
            it.body.angularVelocity.setZero();
            it.body.sleep();
          });
        }
      };
      restack.current = () => {
        hover(-1);
        build(false);
      };

      /* ---------- reading ---------- */

      let reading: { i: number; t0: number; begun: boolean; from: THREE_NS.Vector3; q: THREE_NS.Quaternion } | null = null;
      let closing = { i: -1, from: 0, t0: 0 };
      const FACING = basis([0, -1, 0], [0, 0, 1], [-1, 0, 0]);

      // Held up to the camera, a book would throw a shadow over the whole room.
      const shadow = (it: Item, on: boolean) =>
        it.root.children.forEach((o) => {
          if (o.name === "caster") o.castShadow = on;
        });

      const openBook = (i: number) => {
        const it = items[i];
        typeset(it);
        shadow(it, false);
        reading = {
          i,
          t0: performance.now(),
          begun: false,
          from: it.root.position.clone(),
          q: it.root.quaternion.clone(),
        };
        // Out of the pile it comes, and whatever was on top drops.
        world.removeBody(it.body);
        items.forEach((o) => o.body.wakeUp());
        el.style.cursor = "";
        tip.current?.classList.remove("on");
        setGround(it.p.ground);
        setOpen(it.p);
        if (scrollY > 8) scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
      };

      const closeBook = () => {
        if (!reading) return;
        const it = items[reading.i];
        const { position: p, quaternion: q } = it.root;
        it.body.position.set(p.x, p.y, p.z);
        it.body.quaternion.set(q.x, q.y, q.z, q.w);
        closing = { i: reading.i, from: it.lid.rotation.x, t0: performance.now() };
        const last = reading.i;
        shadow(it, true);
        reading = null;
        over = -1;
        setGround("");
        setOpen(null);
        build(false, last);
      };
      shut.current = closeBook;

      const goal = new THREE.Vector3();
      const mid = new THREE.Vector3();
      const turned = new THREE.Quaternion();
      const sway = new THREE.Quaternion();
      const swayE = new THREE.Euler();
      const stepRead = (now: number) => {
        if (!reading) return;
        // The clock starts on the first frame drawn, so time spent printing is not skipped over.
        if (!reading.begun) Object.assign(reading, { begun: true, t0: now });
        const { root, lid } = items[reading.i];
        const t = still ? 1 : unit((now - reading.t0) / 900);
        const e = easeBoth(t);
        const o = easeBoth(still ? 1 : unit((now - reading.t0 - 520) / 850));

        // Far enough from the camera for both pages to fit, above the buttons.
        const span = 2 * Math.tan(THREE.MathUtils.degToRad(14));
        const far = Math.max(W / 0.76 / span, (D * 2) / 0.92 / (span * camera.aspect));
        const up = far * span * (small ? 0.03 : 0.055);
        // Closed it is centred on its cover; opening shifts it so the spine is in the middle.
        goal.set((D / 2) * o, up, -far).applyQuaternion(camera.quaternion).add(camera.position);
        mid.copy(reading.from).add({ x: 0, y: 0.5, z: 4.4 } as THREE_NS.Vector3);
        root.position
          .copy(reading.from)
          .multiplyScalar((1 - e) * (1 - e))
          .addScaledVector(mid, 2 * e * (1 - e))
          .addScaledVector(goal, e * e);

        swayE.set(still ? 0 : look.y * 0.1, still ? 0 : look.x * 0.16, 0);
        turned.copy(camera.quaternion).multiply(sway.setFromEuler(swayE)).multiply(FACING);
        root.quaternion.copy(reading.q).slerp(turned, easeBoth(unit((t - 0.12) / 0.88)));
        lid.rotation.x = o * Math.PI * 0.97;
      };

      /* ---------- hands ---------- */

      const ray = new THREE.Raycaster();
      const ptr = new THREE.Vector2();
      const drag = new THREE.Plane();
      const at = new THREE.Vector3();
      const roots = items.map((i) => i.root);
      let hold: InstanceType<typeof CANNON.PointToPointConstraint> | null = null;
      let held = -1;
      let over = -1;
      let downAt = { x: 0, y: 0, t: 0, far: false };
      let look = { x: 0, y: 0 };

      const aim = (x: number, y: number) => {
        const r = el.getBoundingClientRect();
        ptr.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
        ray.setFromCamera(ptr, camera);
      };
      const pick = (x: number, y: number) => {
        aim(x, y);
        return ray.intersectObjects(roots, false)[0];
      };
      const hover = (i: number) => {
        if (i === over || reading) return;
        over = i;
        dirty = true;
        setGround(i < 0 ? "" : items[i].p.ground);
        el.style.cursor = i < 0 ? "" : "pointer";
        const t = tip.current;
        if (t) {
          t.classList.toggle("on", i >= 0);
          if (i >= 0) t.textContent = items[i].p.line;
        }
      };

      const grab = (x: number, y: number) => {
        if (building) return false;
        const hit = pick(x, y);
        if (!hit) return false;
        held = hit.object.userData.i as number;
        hover(held);
        const b = items[held].body;
        drag.setFromNormalAndCoplanarPoint(
          camera.getWorldDirection(new THREE.Vector3()).negate(),
          hit.point,
        );
        joint.position.set(hit.point.x, hit.point.y, hit.point.z);
        // The book may be drawn slid out from where its body is: hold the same spot on it.
        const shift = items[held].root.position;
        const spot = new CANNON.Vec3(
          hit.point.x - shift.x + b.position.x,
          hit.point.y - shift.y + b.position.y,
          hit.point.z - shift.z + b.position.z,
        );
        hold = new CANNON.PointToPointConstraint(b, b.pointToLocalFrame(spot), joint, new CANNON.Vec3(), 420);
        downAt = { x, y, t: performance.now(), far: false };
        return true;
      };

      const pointerMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        look = { x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 };
        dirty = true;
        if (reading) return;
        if (tip.current)
          tip.current.style.transform = `translate3d(${Math.min(e.clientX - r.left + 18, r.width - 270)}px, ${e.clientY - r.top + 20}px, 0)`;
        if (held >= 0) {
          if (Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 7 && !downAt.far) {
            // Only now is it a drag. Until then the pile has not been touched, so a click
            // leaves it exactly as it was.
            downAt.far = true;
            world.addConstraint(hold!);
            items.forEach((it) => it.body.wakeUp());
            el.style.cursor = "grabbing";
            tip.current?.classList.remove("on");
            setMessy(true);
          }
          if (!downAt.far) return;
          aim(e.clientX, e.clientY);
          if (ray.ray.intersectPlane(drag, at)) {
            joint.position.set(at.x, Math.max(0.35, at.y), THREE.MathUtils.clamp(at.z, -4, 3));
          }
          return;
        }
        const onLink = (e.target as Element).closest?.("a,button");
        hover(e.pointerType === "touch" || onLink ? -1 : ((pick(e.clientX, e.clientY)?.object.userData.i as number) ?? -1));
      };

      const drop = (e: PointerEvent) => {
        if (held < 0) return;
        const i = held;
        if (hold && downAt.far) world.removeConstraint(hold);
        hold = null;
        held = -1;
        el.style.cursor = "";
        const clicked = e.type === "pointerup" && !downAt.far && performance.now() - downAt.t < 600;
        hover(-1);
        if (clicked) openBook(i);
      };

      const down = (e: PointerEvent) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        if ((e.target as Element).closest("a,button,.st-read")) return;
        if (reading) {
          // Anywhere off the book puts it back, once it has finished opening.
          if (performance.now() - reading.t0 < 500) return;
          aim(e.clientX, e.clientY);
          if (!ray.intersectObject(items[reading.i].root, true).length) closeBook();
          return;
        }
        if (grab(e.clientX, e.clientY)) e.preventDefault();
      };
      // A finger on a book moves the book; a finger anywhere else still scrolls the page.
      const touch = (e: TouchEvent) => {
        const t = e.touches[0];
        if (!building && !reading && pick(t.clientX, t.clientY)) e.preventDefault();
      };
      const leave = () => held < 0 && hover(-1);
      const away = () => {
        if (reading && performance.now() - reading.t0 > 1200 && scrollY > innerHeight * 0.45) closeBook();
      };

      const hero = el.parentElement!;
      hero.addEventListener("pointerdown", down);
      hero.addEventListener("pointerleave", leave);
      el.addEventListener("touchstart", touch, { passive: false });
      hero.addEventListener("pointermove", pointerMove);
      window.addEventListener("pointermove", outside);
      window.addEventListener("pointerup", drop);
      window.addEventListener("pointercancel", drop);
      window.addEventListener("scroll", away, { passive: true });
      function outside(e: PointerEvent) {
        if (held >= 0 && !hero.contains(e.target as Node)) pointerMove(e);
      }

      /* ---------- frame ---------- */

      let seen = true;
      let raf = 0;
      let last = performance.now();
      const cam = { x: 0, y: 0 };
      const outward = new THREE.Vector3();

      const frame = (now: number) => {
        raf = seen ? requestAnimationFrame(frame) : 0;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const awake = items.some(
          (it, i) => i !== reading?.i && it.body.sleepState !== CANNON.Body.SLEEPING,
        );
        if (building) stepBuild(now);
        else if (awake || (held >= 0 && downAt.far)) world.step(1 / 120, dt, 8);

        // Books slide out as the pointer finds them; one with nothing on it also lifts its cover.
        let sliding = false;
        items.forEach((it, i) => {
          const want = i === over && !building && !reading && !(held === i && downAt.far) ? 1 : 0;
          const b = it.body.position;
          const flat = it.root.matrixWorld.elements[5] > 0.95;
          const free = !items.some(
            (o) => o !== it && o.body.position.y > b.y + 0.2 && Math.hypot(o.body.position.x - b.x, o.body.position.z - b.z) < 3.6,
          );
          const wantLid = want && free && flat ? 0.5 : 0;
          const k = still ? 1 : 1 - Math.exp(-dt * 11);
          if (Math.abs(want - it.peek) > 0.002 || Math.abs(wantLid - it.ajar) > 0.002) sliding = true;
          it.peek += (want - it.peek) * k;
          it.ajar += (wantLid - it.ajar) * k;
        });
        const shutting = closing.i >= 0;

        const tx = still ? 0 : look.x * 1.5;
        const ty = still ? 0 : -look.y * 0.6;
        const drift = Math.abs(tx - cam.x) + Math.abs(ty - cam.y) > 0.006;
        const turning = reading && now - reading.t0 < 1500;
        if (!awake && !building && held < 0 && !dirty && !drift && !sliding && !shutting && !turning) return;
        dirty = false;

        const ease = 1 - Math.exp(-dt * 3.7);
        cam.x += (tx - cam.x) * ease;
        cam.y += (ty - cam.y) * ease;
        camera.position.set(cam.x, eye() + cam.y, camera.position.z);
        camera.lookAt(0, aimAt(), 0);
        camera.updateMatrixWorld();

        items.forEach((it, i) => {
          if (i === reading?.i) return;
          const q = it.body.quaternion;
          it.root.quaternion.set(q.x, q.y, q.z, q.w);
          outward.set(0, 0, it.peek * 0.62).applyQuaternion(it.root.quaternion);
          it.root.position.set(it.body.position.x, it.body.position.y, it.body.position.z).add(outward);
          it.lid.rotation.x = it.ajar;
        });
        if (shutting) {
          const t = still ? 1 : unit((now - closing.t0) / 420);
          items[closing.i].lid.rotation.x = closing.from * (1 - easeOut(t));
          if (t >= 1) closing.i = -1;
        }
        stepRead(now);

        shades.forEach(({ o, d }, i) => {
          const m = items[i].root;
          const yaw = new THREE.Euler().setFromQuaternion(m.quaternion, "YXZ").y;
          o.position.set(m.position.x + 0.35, 0.005, m.position.z - 0.25);
          o.rotation.set(-Math.PI / 2, 0, yaw);
          d.style.opacity = i === reading?.i ? "0" : String(Math.max(0, 0.34 - m.position.y * 0.16));
        });
        // The pages inside a shut book are not worth drawing.
        for (const it of items) for (const o of it.pages) o.visible = it.lid.rotation.x > 0.01;
        if (gl && (awake || building || held >= 0 || sliding || shutting || turning || fresh)) {
          gl.shadowMap.needsUpdate = true;
        }
        fresh = false;
        view.render(scene, camera);
      };

      const ro = new ResizeObserver(size);
      ro.observe(el);
      const io = new IntersectionObserver(([e]) => {
        seen = e.isIntersecting;
        if (seen && !raf) {
          last = performance.now();
          raf = requestAnimationFrame(frame);
        }
      });
      io.observe(el);
      size();
      build(true);
      // One book is printed ahead, once the pile has landed, to get the first-time work done.
      // Get the page material ready while the books are still falling. Otherwise the first book
      // to open waits a third of a second for it.
      if (gl) {
        const map = new THREE.DataTexture(new Uint8Array(4), 1, 1);
        map.colorSpace = THREE.SRGBColorSpace;
        const m = new THREE.MeshBasicMaterial({ map });
        trash.push(map, m);
        gl.compileAsync(new THREE.Mesh(caster, m), camera, scene).catch(() => {});
      }
      raf = requestAnimationFrame(frame);
      setReady(true);

      cleanup = () => {
        cancelAnimationFrame(raf);
        seen = false;
        ro.disconnect();
        io.disconnect();
        hero.removeEventListener("pointerdown", down);
        hero.removeEventListener("pointerleave", leave);
        hero.removeEventListener("pointermove", pointerMove);
        el.removeEventListener("touchstart", touch);
        window.removeEventListener("pointermove", outside);
        window.removeEventListener("pointerup", drop);
        window.removeEventListener("pointercancel", drop);
        window.removeEventListener("scroll", away);
        trash.forEach((t) => t.dispose());
        gl?.dispose();
        view.domElement.remove();
        setGround("");
      };
    })().catch(() => {}); // a failed download leaves the list, which then shows itself

    return () => {
      dead = true;
      cleanup();
    };
  }, []);

  return (
    <>
      <div className="st-canvas" ref={host} aria-hidden="true" />
      <div className="st-tip" ref={tip} aria-hidden="true" />
      <ol className={`st-list${ready ? " st-hidden" : ""}`} aria-label="Projects, newest first">
        {[...CHRONO].reverse().map((p) => (
          <li key={p.slug}>
            <Link
              href={`/work/${p.slug}`}
              style={{ background: p.color, color: p.on }}
              onFocus={() => setGround(p.ground)}
              onBlur={() => setGround("")}
            >
              {p.name}
            </Link>
          </li>
        ))}
      </ol>
      {open && (
        <div className="st-read" ref={panel} tabIndex={-1} role="dialog" aria-label={open.name}>
          <p>{open.line}</p>
          <div className="st-acts">
          {open.url && (
            <a href={open.url} target="_blank" rel="noopener" className="st-go">
              Open<span>&nbsp;{open.name}</span>
            </a>
          )}
          <Link href={`/work/${open.slug}`} className="st-more">
            How it works
          </Link>
          <button type="button" className="st-more" onClick={() => shut.current()}>
            Put it back
          </button>
          </div>
        </div>
      )}
      <button
        type="button"
        className={`st-restack${messy && !open ? " on" : ""}`}
        tabIndex={messy && !open ? 0 : -1}
        onClick={() => restack.current()}
      >
        Stack it back up
      </button>
    </>
  );
}
