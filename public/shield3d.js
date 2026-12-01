/* ==========================================================================
   Bilim Qalqoni — Detailed 3D Immunity Shield, Satin Ribbon & Defense System
   Public API: Shield3D.update(lit[], score), .pulse(), .hit(), .celebrate()
   ========================================================================== */
window.Shield3D = (() => {
  const host = document.getElementById("shieldStage");
  const T = window.THREE;
  let renderer;

  try {
    if (!T) throw new Error("THREE not loaded");
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (err) {
    if (host) host.classList.add("nowebgl");
    return { update() {}, pulse() {}, hit() {}, celebrate() {} };
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  host.prepend(renderer.domElement);

  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(36, 1, 0.1, 60);

  // Crisp studio environment reflection map
  try {
    const envCanvas = document.createElement("canvas");
    envCanvas.width = 512;
    envCanvas.height = 256;
    const ctx = envCanvas.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#352229");
    grad.addColorStop(0.5, "#131318");
    grad.addColorStop(1, "#070709");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = "#fff6eb";
    ctx.fillRect(40, 30, 145, 72);
    ctx.fillStyle = "#ffd9bf";
    ctx.fillRect(320, 48, 120, 52);
    ctx.fillStyle = "#ffe4e6";
    ctx.fillRect(195, 8, 130, 28);
    const envTex = new T.CanvasTexture(envCanvas);
    envTex.mapping = T.EquirectangularReflectionMapping;
    envTex.encoding = T.sRGBEncoding;
    const pmrem = new T.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(envTex).texture;
    envTex.dispose();
    pmrem.dispose();
  } catch (e) {}

  // Studio 3-point + dynamic upgrade light
  const keyLight = new T.DirectionalLight(0xfff1df, 2.35);
  keyLight.position.set(3.2, 4.4, 5.4);
  const rimLight = new T.DirectionalLight(0xfb7185, 1.8);
  rimLight.position.set(-4.2, 2.2, -3.2);
  const fillLight = new T.DirectionalLight(0xe4e4e7, 0.55);
  fillLight.position.set(-3.0, -1.5, 4.0);
  const backLight = new T.PointLight(0xe11d48, 0.5, 14);
  backLight.position.set(0, 0.1, -2.2);
  const burstLight = new T.PointLight(0xffffff, 0, 8);
  burstLight.position.set(0, 0.1, 1.8);
  scene.add(keyLight, rimLight, fillLight, backLight, burstLight, new T.AmbientLight(0xffffff, 0.18));

  const TIERS = [0x52525b, 0xe11d48, 0xf59e0b, 0x10b981, 0xeab308];
  const FIELD_OP = [0.02, 0.10, 0.22, 0.38, 0.56];
  const tierOf = (s) => (s === 15 ? 4 : s >= 10 ? 3 : s >= 5 ? 2 : s >= 1 ? 1 : 0);

  /* ---------- 1. Detailed 3D Shield Architecture ---------- */
  const shieldGroup = new T.Group();
  scene.add(shieldGroup);

  function shieldHalfWidth(y) {
    if (y >= 0.2) return 1.05;
    const t = Math.max(0, Math.min(1, (0.2 - y) / 1.9));
    return 1.05 * Math.pow(1 - t, 0.72);
  }

  function topArchY(x) {
    const nx = Math.min(1, Math.abs(x) / 1.05);
    return 1.3 + 0.16 * (1 - nx * nx);
  }

  const outline = new T.Shape();
  outline.moveTo(-1.05, 1.3);
  outline.quadraticCurveTo(0, 1.56, 1.05, 1.3);
  outline.lineTo(1.05, 0.2);
  outline.bezierCurveTo(1.05, -0.7, 0.5, -1.32, 0, -1.7);
  outline.bezierCurveTo(-0.5, -1.32, -1.05, -0.7, -1.05, 0.2);
  outline.closePath();

  // Outer heavy metallic frame
  const rimMat = new T.MeshStandardMaterial({
    color: 0x71717a,
    metalness: 0.95,
    roughness: 0.22,
    emissive: 0x000000,
    emissiveIntensity: 0
  });
  const rimMesh = new T.Mesh(
    new T.ExtrudeGeometry(outline, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.15,
      bevelSegments: 4,
      curveSegments: 36
    }),
    rimMat
  );
  rimMesh.position.z = -0.12;
  shieldGroup.add(rimMesh);

  // Inner dark armor chassis
  const bodyMat = new T.MeshStandardMaterial({
    color: 0x141418,
    metalness: 0.8,
    roughness: 0.36,
    emissive: 0xe11d48,
    emissiveIntensity: 0
  });
  const bodyMesh = new T.Mesh(
    new T.ExtrudeGeometry(outline, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 3,
      curveSegments: 36
    }),
    bodyMat
  );
  bodyMesh.position.z = -0.11;
  shieldGroup.add(bodyMesh);

  // Decorative perimeter rivets along outer bezel
  const rivetMat = new T.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.96, roughness: 0.18 });
  const rivetGeo = new T.SphereGeometry(0.032, 12, 8);
  const rivetPositions = [
    [0, 1.50], [-0.55, 1.44], [0.55, 1.44], [-1.11, 1.28], [1.11, 1.28],
    [-1.12, 0.72], [1.12, 0.72], [-1.12, 0.18], [1.12, 0.18],
    [-0.98, -0.42], [0.98, -0.42], [-0.66, -1.04], [0.66, -1.04], [0, -1.68]
  ];
  const rivets = rivetPositions.map(([rx, ry]) => {
    const m = new T.Mesh(rivetGeo, rivetMat);
    m.position.set(rx, ry, 0.095);
    m.scale.z = 0.6;
    shieldGroup.add(m);
    return m;
  });

  // Central crest medallion + inner geometric star backing behind ribbon
  const crestMat = new T.MeshStandardMaterial({
    color: 0x27272a,
    metalness: 0.92,
    roughness: 0.24,
    emissive: 0x000000,
    emissiveIntensity: 0
  });
  const crestRing = new T.Mesh(new T.TorusGeometry(0.49, 0.025, 14, 72), crestMat);
  crestRing.position.set(0, 0.07, 0.28);
  const crestInner = new T.Mesh(new T.TorusGeometry(0.36, 0.012, 10, 64), crestMat);
  crestInner.position.set(0, 0.07, 0.285);
  shieldGroup.add(crestRing, crestInner);

  // 15 custom-contoured beveled armor plates
  function buildPolyGeo(pts2d, depth = 0.058) {
    const shape = new T.Shape();
    shape.moveTo(pts2d[0][0], pts2d[0][1]);
    for (let i = 1; i < pts2d.length; i++) shape.lineTo(pts2d[i][0], pts2d[i][1]);
    shape.closePath();
    return new T.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.016,
      bevelSegments: 2
    });
  }

  const DARK_PLATE = new T.Color(0x18181c);
  const plates = [];
  const platesGroup = new T.Group();
  platesGroup.position.z = 0.16;
  shieldGroup.add(platesGroup);

  const rowBounds = [
    [1.24, 0.72],
    [0.68, 0.18],
    [0.14, -0.36],
    [-0.40, -0.88],
    [-0.92, -1.46]
  ];
  const GAP = 0.036;

  for (let r = 0; r < 5; r++) {
    const [yT, yB] = rowBounds[r];
    const wT = shieldHalfWidth(yT) * 0.89;
    const wB = shieldHalfWidth(yB) * 0.89;

    for (let c = 0; c < 3; c++) {
      let pts;
      if (r < 4) {
        const colBounds = (w) => [
          [-w, -w * 0.33 - GAP * 0.5],
          [-w * 0.33 + GAP * 0.5, w * 0.33 - GAP * 0.5],
          [w * 0.33 + GAP * 0.5, w]
        ];
        const [xTL, xTR] = colBounds(wT)[c];
        const [xBL, xBR] = colBounds(wB)[c];
        if (r === 0) {
          const xTM = (xTL + xTR) * 0.5;
          pts = [
            [xBL, yB],
            [xBR, yB],
            [xTR, topArchY(xTR) * 0.92],
            [xTM, topArchY(xTM) * 0.92],
            [xTL, topArchY(xTL) * 0.92]
          ];
        } else {
          pts = [
            [xBL, yB],
            [xBR, yB],
            [xTR, yT],
            [xTL, yT]
          ];
        }
      } else {
        const cTop = wT * 0.33;
        if (c === 0) {
          pts = [
            [-0.06, -1.38],
            [-cTop + 0.04, -1.16],
            [-cTop - GAP * 0.5, yT],
            [-wT, yT],
            [-shieldHalfWidth(-1.14) * 0.88, -1.14]
          ];
        } else if (c === 1) {
          pts = [
            [0, yB],
            [cTop - GAP * 0.5, -1.12],
            [cTop - GAP * 0.5, yT],
            [-cTop + GAP * 0.5, yT],
            [-cTop + GAP * 0.5, -1.12]
          ];
        } else {
          pts = [
            [0.06, -1.38],
            [shieldHalfWidth(-1.14) * 0.88, -1.14],
            [wT, yT],
            [cTop + GAP * 0.5, yT],
            [cTop - 0.04, -1.16]
          ];
        }
      }

      const mat = new T.MeshStandardMaterial({
        color: DARK_PLATE.clone(),
        metalness: 0.68,
        roughness: 0.46,
        emissive: 0x000000,
        emissiveIntensity: 0
      });
      const mesh = new T.Mesh(buildPolyGeo(pts), mat);
      platesGroup.add(mesh);
      plates.push({ mesh, mat, k: 0, flash: 0 });
    }
  }

  /* ---------- 2. Satin 3D AIDS Red Ribbon ---------- */
  function createSatinRibbonGeometry(curve, segments, width, thickness) {
    const frames = [];
    const worldZ = new T.Vector3(0, 0, 1);
    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      const pos = curve.getPointAt(u);
      const tan = curve.getTangentAt(u).normalize();
      let side = new T.Vector3().crossVectors(worldZ, tan);
      if (side.lengthSq() < 1e-5) side.set(1, 0, 0);
      side.normalize();
      const norm = new T.Vector3().crossVectors(tan, side).normalize();
      frames.push({ pos, tan, side, norm, u });
    }

    const hw = width * 0.5;
    const ht = thickness * 0.5;
    const prof = [
      [-hw, -ht * 0.6],
      [-hw * 0.85, -ht],
      [hw * 0.85, -ht],
      [hw, -ht * 0.6],
      [hw, ht * 0.6],
      [hw * 0.85, ht],
      [-hw * 0.85, ht],
      [-hw, ht * 0.6]
    ];
    const ringLen = prof.length;
    const positions = [];
    const normals = [];
    const indices = [];

    for (let i = 0; i <= segments; i++) {
      const { pos, side, norm } = frames[i];
      for (let j = 0; j < ringLen; j++) {
        const [px, py] = prof[j];
        positions.push(
          pos.x + side.x * px + norm.x * py,
          pos.y + side.y * px + norm.y * py,
          pos.z + side.z * px + norm.z * py
        );
        const nx = side.x * (px / hw) * 0.25 + norm.x * (py / ht);
        const ny = side.y * (px / hw) * 0.25 + norm.y * (py / ht);
        const nz = side.z * (px / hw) * 0.25 + norm.z * (py / ht);
        const nl = Math.hypot(nx, ny, nz) || 1;
        normals.push(nx / nl, ny / nl, nz / nl);
      }
    }

    for (let i = 0; i < segments; i++) {
      const a0 = i * ringLen;
      const b0 = (i + 1) * ringLen;
      for (let j = 0; j < ringLen; j++) {
        const jn = (j + 1) % ringLen;
        indices.push(a0 + j, b0 + j, b0 + jn);
        indices.push(a0 + j, b0 + jn, a0 + jn);
      }
    }

    const addCap = (ringIdx, flip) => {
      const cIdx = positions.length / 3;
      const { pos, tan } = frames[ringIdx];
      positions.push(pos.x, pos.y, pos.z);
      const sign = flip ? -1 : 1;
      normals.push(tan.x * sign, tan.y * sign, tan.z * sign);
      const base = ringIdx * ringLen;
      for (let j = 0; j < ringLen; j++) {
        const jn = (j + 1) % ringLen;
        if (flip) indices.push(cIdx, base + jn, base + j);
        else indices.push(cIdx, base + j, base + jn);
      }
    };
    addCap(0, true);
    addCap(segments, false);

    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    geo.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  const ribbonPts = [
    [-0.44, -0.94, 0.01],
    [-0.28, -0.52, 0.02],
    [-0.08, -0.08, 0.03],
    [0.06, 0.20, 0.04],
    [0.24, 0.55, 0.055],
    [0.34, 0.92, 0.065],
    [0.22, 1.24, 0.07],
    [0.00, 1.34, 0.075],
    [-0.22, 1.24, 0.07],
    [-0.34, 0.92, 0.065],
    [-0.24, 0.55, 0.075],
    [-0.06, 0.20, 0.095],
    [0.08, -0.08, 0.11],
    [0.28, -0.52, 0.105],
    [0.44, -0.94, 0.095]
  ].map((p) => new T.Vector3(...p));

  const ribbonCurve = new T.CatmullRomCurve3(ribbonPts, false, "catmullrom", 0.5);
  const ribbonMat = new T.MeshPhysicalMaterial({
    color: 0xd1133e,
    roughness: 0.24,
    metalness: 0.08,
    clearcoat: 0.9,
    clearcoatRoughness: 0.16,
    emissive: 0x9f1239,
    emissiveIntensity: 0.16
  });

  const ribbonGroup = new T.Group();
  ribbonGroup.position.set(0, 0.02, 0.34);
  ribbonGroup.scale.setScalar(0.76);
  shieldGroup.add(ribbonGroup);
  ribbonGroup.add(new T.Mesh(createSatinRibbonGeometry(ribbonCurve, 220, 0.185, 0.034), ribbonMat));

  /* ---------- 3. Immunity Barrier, Halos & Upgrade Sparks ---------- */
  const fieldWire = new T.LineSegments(
    new T.WireframeGeometry(new T.IcosahedronGeometry(1, 2)),
    new T.LineBasicMaterial({ color: 0x52525b, transparent: true, opacity: 0.02, depthWrite: false })
  );
  const fieldShell = new T.Mesh(
    new T.IcosahedronGeometry(1, 2),
    new T.MeshBasicMaterial({ color: 0x52525b, transparent: true, opacity: 0, side: T.BackSide, depthWrite: false })
  );
  scene.add(fieldWire, fieldShell);

  const haloOuter = new T.Mesh(
    new T.TorusGeometry(1.82, 0.016, 8, 160),
    new T.MeshBasicMaterial({ color: 0xeab308, transparent: true, opacity: 0 })
  );
  haloOuter.position.z = -0.35;
  const haloInner = new T.Mesh(
    new T.TorusGeometry(1.58, 0.01, 8, 140),
    new T.MeshBasicMaterial({ color: 0xeab308, transparent: true, opacity: 0 })
  );
  haloInner.position.z = -0.3;
  scene.add(haloOuter, haloInner);

  // Two shockwave rings for dramatic visible upgrade pulse
  const pulseMesh = new T.Mesh(
    new T.RingGeometry(0.92, 1.0, 96),
    new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })
  );
  pulseMesh.position.z = 0.38;
  const pulseMesh2 = new T.Mesh(
    new T.RingGeometry(0.84, 0.9, 96),
    new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })
  );
  pulseMesh2.position.z = 0.34;
  scene.add(pulseMesh, pulseMesh2);
  let pulseT = 1;

  // Radial upgrade spark burst pool
  const glowCanvas = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const x = c.getContext("2d");
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,0.4)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    return new T.CanvasTexture(c);
  })();

  const sparkCount = 32;
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkVel = [];
  for (let i = 0; i < sparkCount; i++) {
    const a = (i / sparkCount) * Math.PI * 2;
    const sp = 1.6 + Math.random() * 1.4;
    sparkVel.push(new T.Vector3(Math.cos(a) * sp, Math.sin(a) * sp, (Math.random() - 0.2) * 1.1));
  }
  const sparkGeo = new T.BufferGeometry();
  sparkGeo.setAttribute("position", new T.BufferAttribute(sparkPos, 3));
  const sparkMat = new T.PointsMaterial({
    color: 0xffffff,
    size: 0.14,
    map: glowCanvas,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: T.AdditiveBlending
  });
  const sparks = new T.Points(sparkGeo, sparkMat);
  sparks.position.z = 0.35;
  scene.add(sparks);
  let sparkT = 1;

  /* ---------- 4. 15 CD4 Immune Cells ---------- */
  const cells = [];
  for (let i = 0; i < 15; i++) {
    const cellGroup = new T.Group();
    const coreMat = new T.MeshStandardMaterial({
      color: 0xfafafa,
      roughness: 0.2,
      metalness: 0.12,
      emissive: 0x52525b,
      emissiveIntensity: 0.9
    });
    const core = new T.Mesh(new T.SphereGeometry(0.056, 16, 12), coreMat);
    const memMat = new T.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.12,
      metalness: 0,
      transparent: true,
      opacity: 0.35,
      clearcoat: 0.95
    });
    const membrane = new T.Mesh(new T.IcosahedronGeometry(0.095, 1), memMat);
    const sprite = new T.Sprite(
      new T.SpriteMaterial({
        map: glowCanvas,
        color: 0x52525b,
        transparent: true,
        opacity: 0.58,
        blending: T.AdditiveBlending,
        depthWrite: false
      })
    );
    sprite.scale.setScalar(0.62);
    cellGroup.add(core, membrane, sprite);
    cellGroup.visible = false;
    scene.add(cellGroup);

    cells.push({
      group: cellGroup,
      coreMat,
      memMat,
      sprite,
      tilt: ((i % 3) - 1) * 0.58 + (i % 2 ? 0.22 : -0.22),
      ph: i * 2.39996,
      sp: 0.48 + (i % 4) * 0.08,
      rad: 1.56 + (i % 3) * 0.12,
      k: 0
    });
  }

  /* ---------- 5. Ambient Depth Particles ---------- */
  const moteCount = 70;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 6.8;
    motePos[i * 3 + 1] = (Math.random() - 0.5) * 5.2;
    motePos[i * 3 + 2] = -1.4 - Math.random() * 2.6;
  }
  const moteGeo = new T.BufferGeometry();
  moteGeo.setAttribute("position", new T.BufferAttribute(motePos, 3));
  const moteMat = new T.PointsMaterial({
    color: 0xa1a1aa,
    size: 0.05,
    map: glowCanvas,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
    blending: T.AdditiveBlending
  });
  const motes = new T.Points(moteGeo, moteMat);
  scene.add(motes);

  /* ---------- 6. Attacking HIV Virions ---------- */
  function makeVirus() {
    const g = new T.Group();
    g.add(
      new T.Mesh(
        new T.IcosahedronGeometry(0.16, 1),
        new T.MeshStandardMaterial({
          color: 0x3f242c,
          roughness: 0.55,
          metalness: 0.25,
          flatShading: true
        })
      )
    );
    const n = 26;
    const cone = new T.ConeGeometry(0.032, 0.16, 6);
    cone.translate(0, 0.15 + 0.075, 0);
    const im = new T.InstancedMesh(
      cone,
      new T.MeshStandardMaterial({
        color: 0xe6d3b0,
        roughness: 0.45,
        emissive: 0x4c0519,
        emissiveIntensity: 0.7
      }),
      n
    );
    const up = new T.Vector3(0, 1, 0);
    const q = new T.Quaternion();
    const mtx = new T.Matrix4();
    const d = new T.Vector3();
    const one = new T.Vector3(1, 1, 1);
    const zero = new T.Vector3();
    for (let i = 0; i < n; i++) {
      const y = 1 - (2 * (i + 0.5)) / n;
      const r = Math.sqrt(1 - y * y);
      const th = i * 2.39996;
      d.set(Math.cos(th) * r, y, Math.sin(th) * r);
      q.setFromUnitVectors(up, d);
      im.setMatrixAt(i, mtx.compose(zero, q, one));
    }
    g.add(im);
    scene.add(g);
    return g;
  }

  const viruses = [];
  for (let i = 0; i < 6; i++) {
    viruses.push({
      g: makeVirus(),
      ph: i * 1.05,
      sp: (i % 2 ? 1 : -1) * (0.2 + (i % 3) * 0.05),
      rad: 2.85 + (i % 3) * 0.24,
      ph2: i * 1.7,
      phase: 0,
      t: 0,
      start: new T.Vector3(),
      tgt: new T.Vector3(),
      forced: false,
      spin: new T.Vector3(Math.random(), Math.random(), Math.random()).multiplyScalar(0.8)
    });
  }

  const orbitPt = (v, time, out) => {
    const a = v.ph + time * v.sp;
    return out.set(Math.cos(a) * v.rad * 0.85, Math.sin(a * 1.3 + v.ph2) * 1.7, Math.sin(a) * v.rad * 0.9);
  };

  /* ---------- 7. State & Public Controls ---------- */
  let lit = Array(15).fill(false);
  let prevLit = Array(15).fill(false);
  let score = 0;
  let tier = 0;
  let defR = 1.28;
  let celebrated = false;
  let cT = -1;

  const curCol = new T.Color(TIERS[0]);
  const tgtCol = new T.Color(TIERS[0]);
  let shake = 0;
  let redFlash = 0;
  let fieldFlash = 0;
  let upgradeBoost = 0;
  let atkTimer = 2.0;
  let elapsed = 0;

  let dragX = 0;
  let dragY = 0;
  let pointX = 0;
  let pointY = 0;
  let isDown = false;
  let rotX = 0;
  let rotY = 0;

  const ease = (t) => t * t * (3 - 2 * t);
  const tmp = new T.Vector3();

  function launchVirus(v, forced) {
    v.start.copy(v.g.position);
    if (forced) {
      tmp.set((Math.random() - 0.5) * 0.75, (Math.random() - 0.5) * 1.1, 1.15);
    } else {
      tmp.copy(v.g.position).normalize().multiplyScalar(defR);
    }
    v.tgt.copy(tmp);
    v.phase = 1;
    v.t = 0;
    v.forced = forced;
  }

  function update(nextLit, nextScore) {
    for (let i = 0; i < 15; i++) {
      if (nextLit[i] && !prevLit[i] && plates[i]) {
        plates[i].flash = 1.0;
      }
    }
    prevLit = nextLit.slice();
    lit = nextLit.slice();
    score = nextScore;
    tier = tierOf(score);
    tgtCol.setHex(TIERS[tier]);
    defR = 1.28 + 1.16 * (score / 15);
    if (score === 15 && !celebrated) {
      celebrated = true;
      cT = 0;
    }
    if (score < 15) {
      celebrated = false;
      cT = -1;
    }
  }

  function pulse() {
    pulseT = 0;
    sparkT = 0;
    upgradeBoost = 1.0;
    fieldFlash = 0.85;
    viruses.forEach((v) => {
      if (v.phase === 1) {
        v.phase = 2;
        v.t = 0;
        v.from = v.g.position.clone();
      }
    });
  }

  function hit() {
    const free = viruses.filter((v) => v.phase === 0);
    if (free.length) {
      launchVirus(free[Math.floor(Math.random() * free.length)], true);
    }
  }

  function celebrate() {
    cT = 0;
    pulse();
  }

  const cv = renderer.domElement;
  cv.addEventListener("pointerdown", (e) => {
    isDown = true;
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener("pointerup", () => {
    isDown = false;
  });
  cv.addEventListener("pointercancel", () => {
    isDown = false;
  });
  cv.addEventListener("pointerleave", () => {
    if (!isDown) {
      pointX = 0;
      pointY = 0;
    }
  });
  cv.addEventListener("pointermove", (e) => {
    const rect = cv.getBoundingClientRect();
    pointX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    pointY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    if (isDown) {
      dragX = Math.max(-1.25, Math.min(1.25, dragX + e.movementX * 0.012));
      dragY = Math.max(-0.65, Math.min(0.65, dragY + e.movementY * 0.008));
    }
  });

  function resize() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    const t = Math.tan(T.MathUtils.degToRad(cam.fov / 2));
    cam.position.set(0, -0.08, Math.max(3.1 / t, 2.75 / (t * cam.aspect)));
    cam.lookAt(0, -0.08, 0);
  }
  new ResizeObserver(resize).observe(host);
  resize();

  /* ---------- 8. Animation Loop ---------- */
  let lastNow = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - lastNow) / 1000, 0.05);
    lastNow = now;
    elapsed += dt;

    const p = score / 15;
    const kc = 1 - Math.exp(-dt * 4.5);
    curCol.lerp(tgtCol, kc);
    document.documentElement.style.setProperty("--tier", "#" + curCol.getHexString());

    if (!isDown) {
      dragX *= Math.exp(-dt * 2.2);
      dragY *= Math.exp(-dt * 2.2);
    }

    let spin = 0;
    if (cT >= 0) {
      cT += dt;
      spin = ease(Math.min(cT / 2.8, 1)) * Math.PI * 2;
      if (cT > 2.8) cT = -2;
    }

    const ty = pointX * 0.42 + dragX + Math.sin(elapsed * 0.55) * 0.14;
    const tx = pointY * 0.25 + dragY + Math.sin(elapsed * 0.4) * 0.05;
    rotY += (ty - rotY) * (1 - Math.exp(-dt * 4));
    rotX += (tx - rotX) * (1 - Math.exp(-dt * 4));

    upgradeBoost *= Math.exp(-dt * 3.2);
    shieldGroup.rotation.set(rotX, rotY + spin, 0);
    const breath = 1 + Math.sin(elapsed * 1.4) * 0.012 + (tier === 4 ? 0.03 : 0) + upgradeBoost * 0.045;
    shieldGroup.scale.setScalar(breath);

    shake *= Math.exp(-dt * 6);
    redFlash *= Math.exp(-dt * 4);
    fieldFlash *= Math.exp(-dt * 2.8);
    shieldGroup.position.set(
      Math.sin(elapsed * 70) * 0.045 * shake,
      Math.cos(elapsed * 63) * 0.03 * shake,
      0
    );
    bodyMat.emissiveIntensity = redFlash * 0.85;

    // 15 armor plates with per-answer flash & polish boost
    plates.forEach((pl, i) => {
      pl.k += ((lit[i] ? 1 : 0) - pl.k) * (1 - Math.exp(-dt * 7));
      pl.flash *= Math.exp(-dt * 3.5);
      pl.mesh.position.z = pl.k * 0.06 + pl.flash * 0.055;
      pl.mat.color.copy(DARK_PLATE).lerp(curCol, pl.k);
      pl.mat.emissive.copy(curCol);
      pl.mat.emissiveIntensity =
        pl.k * (0.38 + 0.42 * p) +
        pl.flash * 1.15 +
        (tier >= 3 ? Math.sin(elapsed * 2.1 + i * 0.35) * 0.08 * pl.k : 0);
      pl.mat.metalness = 0.68 + 0.27 * pl.k;
      pl.mat.roughness = 0.46 - 0.26 * pl.k;
    });

    // Rim, rivets, crest & satin ribbon
    rimMat.color.setHex(0x71717a).lerp(curCol, Math.min(1, p * 1.3) * 0.68);
    rimMat.emissive.copy(curCol);
    rimMat.emissiveIntensity = upgradeBoost * 0.45 + (tier === 4 ? 0.16 : 0);
    rivets.forEach((rv) => {
      rv.scale.setScalar(1 + upgradeBoost * 0.18);
    });

    crestMat.color.setHex(0x27272a).lerp(curCol, Math.min(1, p * 1.2) * 0.7);
    crestMat.emissive.copy(curCol);
    crestMat.emissiveIntensity = p * 0.38 + upgradeBoost * 0.5;

    const rk = tier === 0 ? 0.25 : 0.65 + 0.09 * tier;
    ribbonMat.color.setHex(0x9f1239).lerp(new T.Color(0xf43f5e), rk);
    ribbonMat.emissiveIntensity +=
      ((tier === 0 ? 0.08 : 0.16 + 0.09 * tier) - ribbonMat.emissiveIntensity) * kc + upgradeBoost * 0.18;

    // Protective dome & double halos
    const fo = FIELD_OP[tier] + fieldFlash * 0.42;
    fieldWire.material.opacity += (fo - fieldWire.material.opacity) * kc;
    fieldShell.material.opacity = fieldWire.material.opacity * 0.16;
    fieldWire.material.color.copy(curCol);
    fieldShell.material.color.copy(curCol);
    const fs = defR + 0.08 + upgradeBoost * 0.08;
    fieldWire.scale.setScalar(fs);
    fieldShell.scale.setScalar(fs);
    fieldWire.rotation.y += dt * (0.08 + p * 0.08);
    fieldWire.rotation.x += dt * 0.03;

    const haloTarget = tier >= 2 ? 0.16 + p * 0.46 : 0;
    haloOuter.material.color.copy(curCol);
    haloOuter.material.opacity += (haloTarget - haloOuter.material.opacity) * kc;
    haloOuter.rotation.z += dt * (0.14 + p * 0.12);
    haloOuter.rotation.x = rotX * 0.45 + 0.1;
    haloOuter.rotation.y = rotY * 0.45;

    haloInner.material.color.copy(curCol);
    haloInner.material.opacity += ((tier >= 3 ? 0.22 + (tier === 4 ? 0.28 : 0) : 0) - haloInner.material.opacity) * kc;
    haloInner.rotation.z -= dt * 0.24;
    haloInner.rotation.x = rotX * 0.45 - 0.12;
    haloInner.rotation.y = rotY * 0.45;

    backLight.color.copy(curCol);
    backLight.intensity = 0.45 + p * 2.1 + upgradeBoost * 1.8;
    burstLight.color.copy(curCol);
    burstLight.intensity = upgradeBoost * 3.2;

    motes.rotation.y = elapsed * 0.03;
    moteMat.color.copy(curCol);
    moteMat.opacity = 0.28 + p * 0.35;

    // Dual shockwave rings
    if (pulseT < 1) {
      pulseT += dt / 0.95;
      const e = ease(Math.min(pulseT, 1));
      pulseMesh.scale.setScalar(1.05 + e * 2.55);
      pulseMesh.material.color.copy(curCol);
      pulseMesh.material.opacity = (1 - e) * 0.72;
      pulseMesh.lookAt(cam.position);

      const e2 = ease(Math.max(0, Math.min((pulseT - 0.12) / 0.88, 1)));
      pulseMesh2.scale.setScalar(0.95 + e2 * 2.1);
      pulseMesh2.material.color.setHex(0xffffff);
      pulseMesh2.material.opacity = (1 - e2) * 0.45;
      pulseMesh2.lookAt(cam.position);
    } else {
      pulseMesh.material.opacity = 0;
      pulseMesh2.material.opacity = 0;
    }

    // Radial spark burst on correct answer
    if (sparkT < 1) {
      sparkT += dt / 0.75;
      const e = 1 - Math.pow(1 - Math.min(sparkT, 1), 2);
      const arr = sparkGeo.getAttribute("position").array;
      for (let i = 0; i < sparkCount; i++) {
        arr[i * 3] = sparkVel[i].x * e;
        arr[i * 3 + 1] = sparkVel[i].y * e;
        arr[i * 3 + 2] = sparkVel[i].z * e;
      }
      sparkGeo.getAttribute("position").needsUpdate = true;
      sparkMat.color.copy(curCol);
      sparkMat.opacity = (1 - sparkT) * 0.9;
    } else {
      sparkMat.opacity = 0;
    }

    // 15 CD4 Immune cells
    cells.forEach((c, i) => {
      const on = i < score;
      c.k += ((on ? 1 : 0) - c.k) * (1 - Math.exp(-dt * 5.5));
      c.group.visible = c.k > 0.01;
      if (!c.group.visible) return;
      const a = c.ph + elapsed * c.sp;
      const r = Math.min(c.rad, defR - 0.14);
      c.group.position.set(
        Math.cos(a) * r,
        Math.sin(a) * Math.sin(c.tilt) * r,
        Math.sin(a) * Math.cos(c.tilt) * r
      );
      c.group.rotation.y += dt * 0.9;
      c.group.scale.setScalar(c.k * (1 + upgradeBoost * 0.25));
      c.coreMat.emissive.copy(curCol);
      c.memMat.color.copy(curCol);
      c.sprite.material.color.copy(curCol);
    });

    // Attacking HIV virions
    atkTimer -= dt;
    if (atkTimer <= 0) {
      atkTimer = 1.15 + p * 1.85 + Math.random() * 0.8;
      const free = viruses.filter((v) => v.phase === 0);
      if (free.length) launchVirus(free[Math.floor(Math.random() * free.length)], false);
    }

    viruses.forEach((v) => {
      v.g.rotation.x += v.spin.x * dt;
      v.g.rotation.y += v.spin.y * dt;
      v.g.rotation.z += v.spin.z * dt;
      if (v.phase === 0) {
        orbitPt(v, elapsed, v.g.position);
      } else if (v.phase === 1) {
        v.t += dt / (v.forced ? 0.68 : 1.15);
        const e = ease(Math.min(v.t, 1));
        v.g.position.lerpVectors(v.start, v.tgt, e);
        if (v.t >= 1) {
          if (v.forced) {
            shake = 1;
            redFlash = 1;
            fieldFlash = 0.35;
          } else if (defR < 1.7) {
            shake = Math.max(shake, 0.4);
            redFlash = Math.max(redFlash, 0.3);
          } else {
            fieldFlash = Math.max(fieldFlash, 0.7);
          }
          v.phase = 2;
          v.t = 0;
          v.from = v.g.position.clone();
        }
      } else {
        v.t += dt / 0.85;
        orbitPt(v, elapsed, tmp);
        v.g.position.lerpVectors(v.from, tmp, 1 - Math.pow(1 - Math.min(v.t, 1), 3));
        if (v.t >= 1) v.phase = 0;
      }
    });

    renderer.render(scene, cam);
  }
  requestAnimationFrame(frame);

  return { update, pulse, hit, celebrate };
})();
