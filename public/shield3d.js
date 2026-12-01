/* ==========================================================================
   Bilim Qalqoni — 3D Immunitet Qalqoni, Qizil Lenta va Virus Hujumi (Three.js)
   Public API: Shield3D.update(lit[], score), Shield3D.pulse(), Shield3D.hit()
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
    return { update() {}, pulse() {}, hit() {} };
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  host.prepend(renderer.domElement);

  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(36, 1, 0.1, 60);

  // Studio environment map for crisp metallic reflections
  try {
    const envCanvas = document.createElement("canvas");
    envCanvas.width = 512;
    envCanvas.height = 256;
    const ctx = envCanvas.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#291e22");
    grad.addColorStop(0.55, "#111116");
    grad.addColorStop(1, "#070709");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    // Warm & cool softboxes
    ctx.fillStyle = "#fff4e6";
    ctx.fillRect(48, 36, 130, 68);
    ctx.fillStyle = "#ffd6bd";
    ctx.fillRect(320, 52, 110, 48);
    ctx.fillStyle = "#ffe4e6";
    ctx.fillRect(195, 10, 120, 24);
    const envTex = new T.CanvasTexture(envCanvas);
    envTex.mapping = T.EquirectangularReflectionMapping;
    envTex.encoding = T.sRGBEncoding;
    const pmrem = new T.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(envTex).texture;
    envTex.dispose();
    pmrem.dispose();
  } catch (e) {}

  // Studio 3-point lighting
  const keyLight = new T.DirectionalLight(0xfff0dd, 2.2);
  keyLight.position.set(3.2, 4.2, 5.2);
  const rimLight = new T.DirectionalLight(0xfb7185, 1.65);
  rimLight.position.set(-4.2, 2.0, -3.2);
  const fillLight = new T.DirectionalLight(0xe4e4e7, 0.5);
  fillLight.position.set(-3.0, -1.5, 4.0);
  const backLight = new T.PointLight(0xe11d48, 0.6, 12);
  backLight.position.set(0, 0, -2.5);
  scene.add(keyLight, rimLight, fillLight, backLight, new T.AmbientLight(0xffffff, 0.16));

  const TIERS = [0x52525b, 0xe11d48, 0xf59e0b, 0x10b981, 0xeab308];
  const FIELD_OP = [0.02, 0.08, 0.19, 0.36, 0.52];
  const tierOf = (s) => (s === 15 ? 4 : s >= 10 ? 3 : s >= 5 ? 2 : s >= 1 ? 1 : 0);

  /* ---------- 1. 3D Shield Geometry & 15 Contoured Armor Plates ---------- */
  const shieldGroup = new T.Group();
  scene.add(shieldGroup);

  function shieldHalfWidth(y) {
    if (y >= 0.2) return 1.05;
    const t = Math.max(0, Math.min(1, (0.2 - y) / 1.9));
    // Matches the curved bottom taper of the heraldic outline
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

  const rimMat = new T.MeshStandardMaterial({
    color: 0x71717a,
    metalness: 0.94,
    roughness: 0.26
  });
  const rimMesh = new T.Mesh(
    new T.ExtrudeGeometry(outline, {
      depth: 0.15,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.14,
      bevelSegments: 4,
      curveSegments: 32
    }),
    rimMat
  );
  rimMesh.position.z = -0.11;
  shieldGroup.add(rimMesh);

  const bodyMat = new T.MeshStandardMaterial({
    color: 0x18181b,
    metalness: 0.78,
    roughness: 0.38,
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
      curveSegments: 32
    }),
    bodyMat
  );
  bodyMesh.position.z = -0.11;
  shieldGroup.add(bodyMesh);

  // Subtle metallic crest backing behind the ribbon
  const crestMat = new T.MeshStandardMaterial({
    color: 0x27272a,
    metalness: 0.9,
    roughness: 0.3,
    emissive: 0x000000,
    emissiveIntensity: 0
  });
  const crestRing = new T.Mesh(new T.TorusGeometry(0.46, 0.022, 12, 64), crestMat);
  crestRing.position.set(0, 0.08, 0.275);
  shieldGroup.add(crestRing);

  // Build 15 custom-contoured plates (5 rows x 3 columns) that cleanly hug the shield taper
  function buildPolyGeo(pts2d, depth = 0.055) {
    const shape = new T.Shape();
    shape.moveTo(pts2d[0][0], pts2d[0][1]);
    for (let i = 1; i < pts2d.length; i++) shape.lineTo(pts2d[i][0], pts2d[i][1]);
    shape.closePath();
    return new T.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.015,
      bevelSegments: 2
    });
  }

  const DARK_PLATE = new T.Color(0x18181b);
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
        // 3 columns across [ -w, +w ]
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
        // Bottom pointed row: center is a clean diamond tip, left/right hug the lower taper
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
        metalness: 0.65,
        roughness: 0.48,
        emissive: 0x000000,
        emissiveIntensity: 0
      });
      const mesh = new T.Mesh(buildPolyGeo(pts), mat);
      platesGroup.add(mesh);
      plates.push({ mesh, mat, k: 0 });
    }
  }

  /* ---------- 2. 3D Satin AIDS Red Ribbon ("Qizil lenta") ---------- */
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

    // Flat beveled ribbon profile (8 points around perimeter)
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
        const vx = pos.x + side.x * px + norm.x * py;
        const vy = pos.y + side.y * px + norm.y * py;
        const vz = pos.z + side.z * px + norm.z * py;
        positions.push(vx, vy, vz);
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

    // End caps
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
    color: 0xc8143c,
    roughness: 0.26,
    metalness: 0.08,
    clearcoat: 0.85,
    clearcoatRoughness: 0.18,
    emissive: 0x9f1239,
    emissiveIntensity: 0.12
  });

  const ribbonGroup = new T.Group();
  ribbonGroup.position.set(0, 0.02, 0.335);
  ribbonGroup.scale.setScalar(0.76);
  shieldGroup.add(ribbonGroup);

  const ribbonMesh = new T.Mesh(createSatinRibbonGeometry(ribbonCurve, 220, 0.18, 0.034), ribbonMat);
  ribbonGroup.add(ribbonMesh);

  /* ---------- 3. Immunity Protective Barrier & Halo ---------- */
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
    new T.TorusGeometry(1.78, 0.014, 8, 160),
    new T.MeshBasicMaterial({ color: 0xeab308, transparent: true, opacity: 0 })
  );
  haloOuter.position.z = -0.35;
  const haloInner = new T.Mesh(
    new T.TorusGeometry(1.56, 0.008, 8, 140),
    new T.MeshBasicMaterial({ color: 0xeab308, transparent: true, opacity: 0 })
  );
  haloInner.position.z = -0.3;
  scene.add(haloOuter, haloInner);

  // Expanding shockwave ring on correct answer
  const pulseMesh = new T.Mesh(
    new T.RingGeometry(0.95, 1.0, 96),
    new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })
  );
  pulseMesh.position.z = 0.35;
  scene.add(pulseMesh);
  let pulseT = 1;

  /* ---------- 4. 15 CD4 Immune Cells (Core + Membrane + Glow) ---------- */
  const glowCanvas = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const x = c.getContext("2d");
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,0.95)");
    g.addColorStop(0.4, "rgba(255,255,255,0.35)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    return new T.CanvasTexture(c);
  })();

  const cells = [];
  for (let i = 0; i < 15; i++) {
    const cellGroup = new T.Group();
    const coreMat = new T.MeshStandardMaterial({
      color: 0xfafafa,
      roughness: 0.25,
      metalness: 0.1,
      emissive: 0x52525b,
      emissiveIntensity: 0.75
    });
    const core = new T.Mesh(new T.SphereGeometry(0.052, 16, 12), coreMat);
    const memMat = new T.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.15,
      metalness: 0,
      transparent: true,
      opacity: 0.32,
      clearcoat: 0.9
    });
    const membrane = new T.Mesh(new T.IcosahedronGeometry(0.088, 1), memMat);
    const sprite = new T.Sprite(
      new T.SpriteMaterial({
        map: glowCanvas,
        color: 0x52525b,
        transparent: true,
        opacity: 0.5,
        blending: T.AdditiveBlending,
        depthWrite: false
      })
    );
    sprite.scale.setScalar(0.54);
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
      sp: 0.45 + (i % 4) * 0.08,
      rad: 1.56 + (i % 3) * 0.12,
      k: 0
    });
  }

  /* ---------- 5. Ambient Depth Motes ---------- */
  const moteCount = 60;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 6.5;
    motePos[i * 3 + 1] = (Math.random() - 0.5) * 5.0;
    motePos[i * 3 + 2] = -1.5 - Math.random() * 2.5;
  }
  const moteGeo = new T.BufferGeometry();
  moteGeo.setAttribute("position", new T.BufferAttribute(motePos, 3));
  const moteMat = new T.PointsMaterial({
    color: 0xa1a1aa,
    size: 0.045,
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

  /* ---------- 7. State & Interactions ---------- */
  let lit = Array(15).fill(false);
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
    lit = nextLit.slice();
    score = nextScore;
    tier = tierOf(score);
    tgtCol.setHex(TIERS[tier]);
    defR = 1.28 + 1.12 * (score / 15);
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
    const kc = 1 - Math.exp(-dt * 4);
    curCol.lerp(tgtCol, kc);
    document.documentElement.style.setProperty("--tier", "#" + curCol.getHexString());

    if (!isDown) {
      dragX *= Math.exp(-dt * 2.2);
      dragY *= Math.exp(-dt * 2.2);
    }

    let spin = 0;
    if (cT >= 0) {
      cT += dt;
      spin = ease(Math.min(cT / 3.2, 1)) * Math.PI * 2;
      if (cT > 3.2) cT = -2;
    }

    const ty = pointX * 0.42 + dragX + Math.sin(elapsed * 0.55) * 0.14;
    const tx = pointY * 0.25 + dragY + Math.sin(elapsed * 0.4) * 0.05;
    rotY += (ty - rotY) * (1 - Math.exp(-dt * 4));
    rotX += (tx - rotX) * (1 - Math.exp(-dt * 4));

    shieldGroup.rotation.set(rotX, rotY + spin, 0);
    shieldGroup.scale.setScalar(1 + Math.sin(elapsed * 1.3) * 0.012 + (tier === 4 ? 0.025 : 0));

    shake *= Math.exp(-dt * 6);
    redFlash *= Math.exp(-dt * 4);
    fieldFlash *= Math.exp(-dt * 3);
    shieldGroup.position.set(
      Math.sin(elapsed * 70) * 0.045 * shake,
      Math.cos(elapsed * 63) * 0.03 * shake,
      0
    );
    bodyMat.emissiveIntensity = redFlash * 0.85;

    // 15 armor plates
    plates.forEach((pl, i) => {
      pl.k += ((lit[i] ? 1 : 0) - pl.k) * (1 - Math.exp(-dt * 6));
      pl.mesh.position.z = pl.k * 0.055;
      pl.mat.color.copy(DARK_PLATE).lerp(curCol, pl.k);
      pl.mat.emissive.copy(curCol);
      pl.mat.emissiveIntensity =
        pl.k * (0.35 + 0.3 * p) + (tier === 4 ? Math.sin(elapsed * 1.8 + i * 0.3) * 0.07 * pl.k : 0);
      pl.mat.metalness = 0.65 + 0.25 * pl.k;
      pl.mat.roughness = 0.48 - 0.22 * pl.k;
    });

    // Rim, crest & satin ribbon
    rimMat.color.setHex(0x71717a).lerp(curCol, Math.min(1, p * 1.4) * 0.6);
    crestMat.color.setHex(0x27272a).lerp(curCol, Math.min(1, p * 1.2) * 0.55);
    crestMat.emissive.copy(curCol);
    crestMat.emissiveIntensity = p * 0.25;

    const rk = tier === 0 ? 0.25 : 0.6 + 0.1 * tier;
    ribbonMat.color.setHex(0x9f1239).lerp(new T.Color(0xf43f5e), rk);
    ribbonMat.emissiveIntensity +=
      ((tier === 0 ? 0.06 : 0.14 + 0.08 * tier) - ribbonMat.emissiveIntensity) * kc;

    // Protective dome & halos
    const fo = FIELD_OP[tier] + fieldFlash * 0.35;
    fieldWire.material.opacity += (fo - fieldWire.material.opacity) * kc;
    fieldShell.material.opacity = fieldWire.material.opacity * 0.14;
    fieldWire.material.color.copy(curCol);
    fieldShell.material.color.copy(curCol);
    const fs = defR + 0.08;
    fieldWire.scale.setScalar(fs);
    fieldShell.scale.setScalar(fs);
    fieldWire.rotation.y += dt * 0.08;
    fieldWire.rotation.x += dt * 0.03;

    const haloTarget = tier >= 3 ? (tier === 4 ? 0.58 : 0.28) : 0;
    haloOuter.material.color.copy(curCol);
    haloOuter.material.opacity += (haloTarget - haloOuter.material.opacity) * kc;
    haloOuter.rotation.z += dt * 0.15;
    haloOuter.rotation.x = rotX * 0.45 + 0.1;
    haloOuter.rotation.y = rotY * 0.45;

    haloInner.material.color.copy(curCol);
    haloInner.material.opacity += ((tier === 4 ? 0.38 : 0) - haloInner.material.opacity) * kc;
    haloInner.rotation.z -= dt * 0.22;
    haloInner.rotation.x = rotX * 0.45 - 0.12;
    haloInner.rotation.y = rotY * 0.45;

    backLight.color.copy(curCol);
    backLight.intensity = 0.35 + p * 1.4;
    motes.rotation.y = elapsed * 0.025;
    moteMat.color.copy(curCol);

    // Shockwave pulse
    if (pulseT < 1) {
      pulseT += dt / 1.05;
      const e = ease(Math.min(pulseT, 1));
      pulseMesh.scale.setScalar(1.15 + e * 2.35);
      pulseMesh.material.color.copy(curCol);
      pulseMesh.material.opacity = (1 - e) * 0.55;
      pulseMesh.lookAt(cam.position);
    } else {
      pulseMesh.material.opacity = 0;
    }
    if (cT > 0.35 && cT < 0.45 && pulseT >= 1) pulseT = 0;

    // 15 CD4 Immune cells
    cells.forEach((c, i) => {
      const on = i < score;
      c.k += ((on ? 1 : 0) - c.k) * (1 - Math.exp(-dt * 5));
      c.group.visible = c.k > 0.01;
      if (!c.group.visible) return;
      const a = c.ph + elapsed * c.sp;
      const r = Math.min(c.rad, defR - 0.18);
      c.group.position.set(
        Math.cos(a) * r,
        Math.sin(a) * Math.sin(c.tilt) * r,
        Math.sin(a) * Math.cos(c.tilt) * r
      );
      c.group.rotation.y += dt * 0.8;
      c.group.scale.setScalar(c.k);
      c.coreMat.emissive.copy(curCol);
      c.memMat.color.copy(curCol);
      c.sprite.material.color.copy(curCol);
    });

    // HIV viruses
    atkTimer -= dt;
    if (atkTimer <= 0) {
      atkTimer = 1.2 + p * 1.8 + Math.random() * 0.8;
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
        v.t += dt / (v.forced ? 0.7 : 1.15);
        const e = ease(Math.min(v.t, 1));
        v.g.position.lerpVectors(v.start, v.tgt, e);
        if (v.t >= 1) {
          if (v.forced) {
            shake = 1;
            redFlash = 1;
            fieldFlash = 0.3;
          } else if (defR < 1.7) {
            shake = Math.max(shake, 0.4);
            redFlash = Math.max(redFlash, 0.3);
          } else {
            fieldFlash = Math.max(fieldFlash, 0.65);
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

  return { update, pulse, hit };
})();
