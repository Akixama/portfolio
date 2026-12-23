"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type * as THREE_NS from "three";
import { CHRONO } from "@/lib/projects";

/**
 * A full stack developer, so: a stack. Nine slabs, oldest at the bottom, each printed with a
 * product's name and carrying that product's front page on its top face. They are real bodies.
 * Grab one, throw it, pull one out from the middle. A click without a drag opens the project.
 *
 * Drawn with WebGL where there is some. Where there is not (hardware acceleration switched off,
 * a blocked driver), the same slabs, physics and camera are drawn as CSS 3D boxes instead, so
 * the pile can still be knocked over.
 *
 * The plain list is what the server sends. It stays for keyboards and screen readers, and only
 * shows itself if neither version has started after a few seconds.
 */

const W = 4.7;
const H = 0.62;
const D = 3.0;
const BONE = "";

const setGround = (c: string) => {
  const s = document.documentElement.style;
  if (c) s.setProperty("--ground", c);
  else s.removeProperty("--ground");
};

export function Stack() {
  const host = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const restack = useRef<() => void>(() => {});
  const [ready, setReady] = useState(false);
  const [messy, setMessy] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let dead = false;
    let cleanup = () => {};

    (async () => {
      const [THREE, CANNON, { RoundedBoxGeometry }] = await Promise.all([
        import("three"),
        import("cannon-es"),
        import("three/examples/jsm/geometries/RoundedBoxGeometry.js"),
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
        gl.setPixelRatio(Math.min(devicePixelRatio, 2));
        gl.shadowMap.enabled = true;
        gl.shadowMap.type = THREE.PCFSoftShadowMap;
      }
      el.appendChild(view.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
      scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d2c4, 2.1));
      const sun = new THREE.DirectionalLight(0xffffff, 2.2);
      sun.position.set(-6, 13, 9);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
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

      /* ---------- printing ---------- */

      const aniso = gl?.capabilities.getMaxAnisotropy() ?? 1;
      const paint = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
        const cv = document.createElement("canvas");
        cv.width = w;
        cv.height = h;
        draw(cv.getContext("2d")!);
        const t = new THREE.CanvasTexture(cv);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = aniso;
        return t;
      };

      /** One slab as six flat faces, lit by hand: the top catches the light, the sides do not. */
      const PX = 100;
      const boxFaces = (p: (typeof CHRONO)[number], into: THREE_NS.Object3D) => {
        if (!css) return;
        const face = (w: number, h: number, light: number, at: number[], turn: number[]) => {
          const d = document.createElement("div");
          d.className = "st-face";
          d.style.width = `${w * PX + 1}px`;
          d.style.height = `${h * PX + 1}px`;
          d.style.color = p.on;
          d.style.background = `color-mix(in srgb, ${p.color} ${100 - Math.abs(light)}%, ${light < 0 ? "black" : "white"})`;
          const o = new css.CSS3DObject(d);
          o.scale.setScalar(1 / PX);
          o.position.set(at[0], at[1], at[2]);
          o.rotation.set(turn[0], turn[1], 0);
          into.add(o);
          return d;
        };
        const q = Math.PI / 2;
        face(W, H, 0, [0, 0, D / 2], [0, 0]).textContent = p.name;
        face(W, H, -14, [0, 0, -D / 2], [0, Math.PI]).textContent = p.name;
        face(D, H, -20, [W / 2, 0, 0], [0, q]);
        face(D, H, -8, [-W / 2, 0, 0], [0, -q]);
        face(W, D, -26, [0, -H / 2, 0], [q, 0]);
        const lid = face(W, D, 10, [0, H / 2, 0], [-q, 0]);
        if (p.art?.src.startsWith("/shots")) {
          const pic = document.createElement("i");
          pic.style.backgroundImage = `url(${p.art.src})`;
          lid.append(pic);
        }
      };
      const shades: { o: THREE_NS.Object3D; d: HTMLElement }[] = [];

      const geo = new RoundedBoxGeometry(W, H, D, 4, 0.07);
      const trash: { dispose(): void }[] = [geo, floor.geometry, floor.material as THREE_NS.Material];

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

      let baseX = 0;
      const items = CHRONO.map((p, i) => {
        const wide = Math.round(256 * (W / H));
        const front = paint(wide, 256, (c) => {
          c.fillStyle = p.color;
          c.fillRect(0, 0, wide, 256);
          c.fillStyle = p.on;
          c.textBaseline = "middle";
          c.font = `800 158px ${family}`;
          c.letterSpacing = "-6px";
          c.fillText(p.name, 80, 136);
        });
        const top = paint(1024, Math.round(1024 * (D / W)), (c) => {
          c.fillStyle = p.color;
          c.fillRect(0, 0, 1024, 700);
        });
        const flat = new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.62 });
        const face = new THREE.MeshStandardMaterial({ map: front, roughness: 0.62 });
        const lid = new THREE.MeshStandardMaterial({ map: top, roughness: 0.5 });
        trash.push(front, top, flat, face, lid);

        if (gl && p.art?.src.startsWith("/shots")) {
          const img = new Image();
          img.onload = () => {
            const c = (top.image as HTMLCanvasElement).getContext("2d")!;
            const cw = 1024;
            const ch = (top.image as HTMLCanvasElement).height;
            const m = 44;
            const bw = cw - m * 2;
            const bh = ch - m * 2;
            const k = Math.max(bw / img.width, bh / img.height);
            c.save();
            c.beginPath();
            c.roundRect(m, m, bw, bh, 14);
            c.clip();
            c.drawImage(img, m + (bw - img.width * k) / 2, m, img.width * k, img.height * k);
            c.restore();
            top.needsUpdate = true;
            dirty = true;
          };
          img.src = p.art.src;
        }

        // right, left, top, bottom, front, back
        const mesh = new THREE.Mesh(geo, [flat, flat, lid, flat, face, face]);
        mesh.castShadow = mesh.receiveShadow = true;
        mesh.userData.i = i;
        scene.add(mesh);
        if (css) {
          boxFaces(p, mesh);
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
        return { p, mesh, body, home };
      });

      const joint = new CANNON.Body({ mass: 0, collisionFilterGroup: 0, collisionFilterMask: 0 });
      world.addBody(joint);

      /* ---------- layout ---------- */

      let small = false;
      const size = () => {
        const w = el.clientWidth;
        const h = el.clientHeight;
        if (!w || !h) return;
        small = w < 860;
        if (gl) gl.setSize(w, h, false);
        else flatR!.setSize(w, h);
        camera.aspect = w / h;
        const dist = small ? Math.max(27, 15.5 / camera.aspect) : Math.max(18.5, 27 / camera.aspect);
        camera.position.set(0, small ? 7.4 : 5.6, dist);
        camera.lookAt(0, small ? 5.4 : 3.05, 0);
        camera.updateProjectionMatrix();
        const half = Math.tan(THREE.MathUtils.degToRad(14)) * (dist - 3) * camera.aspect;
        // Beside the headline, the slabs stop at the end of the words instead of burying them.
        wallL.position.x = small ? -half : -half * 0.16;
        wallR.position.x = half;
        const nx = small ? 0 : half * 0.52;
        const dx = nx - baseX;
        baseX = nx;
        for (const it of items) it.body.position.x += dx;
        dirty = true;
      };

      /* ---------- stacking: an animation, so the pile always ends up perfect ---------- */

      type Move = { t0: number; from: InstanceType<typeof CANNON.Vec3>; q: InstanceType<typeof CANNON.Quaternion> };
      let moves: (Move | null)[] = items.map(() => null);
      let building = false;

      const build = (fromSky: boolean) => {
        building = true;
        const now = performance.now();
        items.forEach((it, i) => {
          it.body.type = CANNON.Body.KINEMATIC;
          it.body.velocity.setZero();
          it.body.angularVelocity.setZero();
          if (fromSky) {
            it.body.position.set(baseX + it.home.x, 15 + i * 0.5, it.home.z);
            it.body.quaternion.setFromEuler(0, 0.9, i % 2 ? 0.25 : -0.25);
          }
          moves[i] = {
            t0: now + i * (still ? 0 : 85),
            from: it.body.position.clone(),
            q: it.body.quaternion.clone(),
          };
        });
        setMessy(false);
      };

      const stepBuild = (now: number) => {
        let left = 0;
        items.forEach((it, i) => {
          const m = moves[i];
          if (!m) return;
          const t = still ? 1 : Math.min(1, Math.max(0, (now - m.t0) / 620));
          const e = 1 - Math.pow(1 - t, 4);
          const lift = Math.sin(Math.PI * t) * (m.from.y > 9 ? 0 : 2.2);
          it.body.position.set(
            m.from.x + (baseX + it.home.x - m.from.x) * e,
            m.from.y + (it.home.y - m.from.y) * e + lift,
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

      /* ---------- hands ---------- */

      const ray = new THREE.Raycaster();
      const ptr = new THREE.Vector2();
      const drag = new THREE.Plane();
      const at = new THREE.Vector3();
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
        return ray.intersectObjects(items.map((i) => i.mesh))[0];
      };
      const hover = (i: number) => {
        if (i === over) return;
        over = i;
        setGround(i < 0 ? BONE : items[i].p.ground);
        el.style.cursor = i < 0 ? "" : "grab";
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
        b.wakeUp();
        drag.setFromNormalAndCoplanarPoint(
          camera.getWorldDirection(new THREE.Vector3()).negate(),
          hit.point,
        );
        joint.position.set(hit.point.x, hit.point.y, hit.point.z);
        const local = b.pointToLocalFrame(joint.position);
        hold = new CANNON.PointToPointConstraint(b, local, joint, new CANNON.Vec3(), 420);
        world.addConstraint(hold);
        downAt = { x, y, t: performance.now(), far: false };
        el.style.cursor = "grabbing";
        return true;
      };

      const pointerMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        look = { x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 };
        dirty = true;
        if (tip.current)
          tip.current.style.transform = `translate3d(${Math.min(e.clientX - r.left + 18, r.width - 270)}px, ${e.clientY - r.top + 20}px, 0)`;
        if (held >= 0) {
          if (Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 7 && !downAt.far) {
            downAt.far = true;
            items.forEach((it) => it.body.wakeUp());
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
        const p = items[held].p;
        if (hold) world.removeConstraint(hold);
        hold = null;
        held = -1;
        el.style.cursor = "";
        const clicked = !downAt.far && performance.now() - downAt.t < 450;
        if (e.type === "pointerup" && clicked) {
          setGround(BONE);
          router.push(`/work/${p.slug}`);
        }
        hover(-1);
      };

      const down = (e: PointerEvent) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        if ((e.target as Element).closest("a,button")) return;
        if (grab(e.clientX, e.clientY)) e.preventDefault();
      };
      // A finger on a slab moves the slab; a finger anywhere else still scrolls the page.
      const touch = (e: TouchEvent) => {
        const t = e.touches[0];
        if (!building && pick(t.clientX, t.clientY)) e.preventDefault();
      };
      const leave = () => held < 0 && hover(-1);

      const hero = el.parentElement!;
      hero.addEventListener("pointerdown", down);
      hero.addEventListener("pointerleave", leave);
      el.addEventListener("touchstart", touch, { passive: false });
      hero.addEventListener("pointermove", pointerMove);
      window.addEventListener("pointermove", outside);
      window.addEventListener("pointerup", drop);
      window.addEventListener("pointercancel", drop);
      function outside(e: PointerEvent) {
        if (held >= 0 && !hero.contains(e.target as Node)) pointerMove(e);
      }

      /* ---------- frame ---------- */

      let dirty = true;
      let seen = true;
      let raf = 0;
      let last = performance.now();
      const cam = { x: 0, y: 0 };

      const frame = (now: number) => {
        raf = seen ? requestAnimationFrame(frame) : 0;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const awake = items.some((it) => it.body.sleepState !== CANNON.Body.SLEEPING);
        if (building) stepBuild(now);
        else if (awake || held >= 0) world.step(1 / 120, dt, 8);

        const tx = still ? 0 : look.x * 1.5;
        const ty = still ? 0 : -look.y * 0.6;
        const drift = Math.abs(tx - cam.x) + Math.abs(ty - cam.y) > 0.002;
        if (!awake && !building && held < 0 && !dirty && !drift) return;
        dirty = false;

        cam.x += (tx - cam.x) * 0.06;
        cam.y += (ty - cam.y) * 0.06;
        const z = camera.position.z;
        camera.position.set(cam.x, (small ? 7.4 : 5.6) + cam.y, z);
        camera.lookAt(0, small ? 5.4 : 3.05, 0);
        for (const it of items) {
          it.mesh.position.set(it.body.position.x, it.body.position.y, it.body.position.z);
          const q = it.body.quaternion;
          it.mesh.quaternion.set(q.x, q.y, q.z, q.w);
        }
        shades.forEach(({ o, d }, i) => {
          const m = items[i].mesh;
          const yaw = new THREE.Euler().setFromQuaternion(m.quaternion, "YXZ").y;
          o.position.set(m.position.x + 0.35, 0.005, m.position.z - 0.25);
          o.rotation.set(-Math.PI / 2, 0, yaw);
          d.style.opacity = String(Math.max(0, 0.34 - m.position.y * 0.16));
        });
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
        trash.forEach((t) => t.dispose());
        gl?.dispose();
        view.domElement.remove();
        setGround(BONE);
      };
    })().catch(() => {}); // a failed download leaves the list, which then shows itself

    return () => {
      dead = true;
      cleanup();
    };
  }, [router]);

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
              onBlur={() => setGround(BONE)}
            >
              {p.name}
            </Link>
          </li>
        ))}
      </ol>
      <button
        type="button"
        className={`st-restack${messy ? " on" : ""}`}
        tabIndex={messy ? 0 : -1}
        onClick={() => restack.current()}
      >
        Stack it back up
      </button>
    </>
  );
}
