/* ==========================================================================
   Bilim Qalqoni — Multi-Layer 3D Immunity Shield, Satin Ribbon & Defense System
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
    grad.addColorStop(0, "#38242c");
    grad.addColorStop(0.5, "#14141a");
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

  // Studio 3-point + progressive tier upgrade lighting
  const keyLight = new T.DirectionalLight(0xfff1df, 2.4);
  keyLight.position.set(3.2, 4.4, 5.4);
  const rimLight = new T.DirectionalLight(0xfb7185, 1.35);
  rimLight.position.set(-4.2, 2.2, -3.2);
  const fillLight = new T.DirectionalLight(0xe4e4e7, 0.6);
  fillLight.position.set(-3.0, -1.5, 4.0);
  const backLight = new T.PointLight(0xe11d48, 0.3, 15);
  backLight.position.set(0, 0.1, -2.2);
  const burstLight = new T.PointLight(0xffffff, 0, 9);
  burstLight.position.set(0, 0.1, 1.9);
  scene.add(keyLight, rimLight, fillLight, backLight, burstLight, new T.AmbientLight(0xffffff, 0.18));

  const TIERS = [0x52525b, 0xe11d48, 0xf59e0b, 0x10b981, 0xeab308];
  const FIELD_OP = [0.02, 0.14, 0.28, 0.45, 0.64];
  const tierOf = (s) => (s === 15 ? 4 : s >= 10 ? 3 : s >= 5 ? 2 : s >= 1 ? 1 : 0);

  /* ---------- 1. Detailed Multi-Layer 3D Shield Architecture ---------- */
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
    roughness: 0.21,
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
    metalness: 0.82,
    roughness: 0.34,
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

  // Sculpted Armored Top Crown Finial at (0, 1.54, 0)
  const finialMat = new T.MeshStandardMaterial({
    color: 0x84848f,
    metalness: 0.96,
    roughness: 0.18,
    emissive: 0x000000,
    emissiveIntensity: 0
  });
  const finialAccentMat = new T.MeshStandardMaterial({
    color: 0x27272a,
    metalness: 0.75,
    roughness: 0.2,
    emissive: 0x52525b,
    emissiveIntensity: 0.25
  });

  const crownGroup = new T.Group();
  crownGroup.position.set(0, 1.54, 0);
  const crownShape = new T.Shape();
  crownShape.moveTo(-0.42, -0.12);
  crownShape.lineTo(-0.26, -0.02);
  crownShape.lineTo(-0.16, 0.12);
  crownShape.lineTo(0, 0.26);
  crownShape.lineTo(0.16, 0.12);
  crownShape.lineTo(0.26, -0.02);
  crownShape.lineTo(0.42, -0.12);
  crownShape.lineTo(0.24, -0.16);
  crownShape.lineTo(0, -0.08);
  crownShape.lineTo(-0.24, -0.16);
  crownShape.closePath();
  const crownGeo = new T.ExtrudeGeometry(crownShape, {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.032,
    bevelSegments: 3
  });
  const crownMesh = new T.Mesh(crownGeo, finialMat);
  crownMesh.position.z = -0.09;
  const crownRidge = new T.Mesh(new T.OctahedronGeometry(0.11, 0), finialMat);
  crownRidge.scale.set(0.55, 1.65, 0.9);
  crownRidge.position.set(0, 0.07, 0.105);
  const crownGem = new T.Mesh(new T.OctahedronGeometry(0.055, 0), finialAccentMat);
  crownGem.scale.set(0.75, 1.45, 0.55);
  crownGem.position.set(0, 0.06, 0.16);
  crownGroup.add(crownMesh, crownRidge, crownGem);
  shieldGroup.add(crownGroup);

  // Sculpted Bottom Spear-Tip Guard at (0, -1.72, 0)
  const tipGroup = new T.Group();
  tipGroup.position.set(0, -1.72, 0);
  const tipShape = new T.Shape();
  tipShape.moveTo(0, -0.32);
  tipShape.lineTo(0.28, 0.04);
  tipShape.lineTo(0.18, 0.22);
  tipShape.lineTo(0, 0.12);
  tipShape.lineTo(-0.18, 0.22);
  tipShape.lineTo(-0.28, 0.04);
  tipShape.closePath();
  const tipGeo = new T.ExtrudeGeometry(tipShape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.025,
    bevelSegments: 3
  });
  const tipMesh = new T.Mesh(tipGeo, finialMat);
  tipMesh.position.z = -0.08;
  const tipSpine = new T.Mesh(new T.OctahedronGeometry(0.115, 0), finialMat);
  tipSpine.scale.set(0.45, 1.9, 0.85);
  tipSpine.position.set(0, -0.03, 0.105);
  const tipGem = new T.Mesh(new T.OctahedronGeometry(0.045, 0), finialAccentMat);
  tipGem.scale.set(0.6, 1.4, 0.5);
  tipGem.position.set(0, 0.02, 0.158);
  tipGroup.add(tipMesh, tipSpine, tipGem);
  shieldGroup.add(tipGroup);

  // 14 Crisp Hexagonal Bevel Bolts around the outer bezel
  const rivetMat = new T.MeshStandardMaterial({
    color: 0xd4d4d8,
    metalness: 0.96,
    roughness: 0.17,
    flatShading: true
  });
  const rivetGeo = new T.CylinderGeometry(0.031, 0.041, 0.032, 6);
  rivetGeo.rotateX(Math.PI * 0.5);
  const rivetPositions = [
    [0, 1.50, 0.145], [-0.55, 1.44, 0.105], [0.55, 1.44, 0.105],
    [-1.11, 1.28, 0.105], [1.11, 1.28, 0.105],
    [-1.12, 0.72, 0.105], [1.12, 0.72, 0.105],
    [-1.12, 0.18, 0.105], [1.12, 0.18, 0.105],
    [-0.98, -0.42, 0.105], [0.98, -0.42, 0.105],
    [-0.66, -1.04, 0.105], [0.66, -1.04, 0.105],
    [0, -1.68, 0.145]
  ];
  const rivets = rivetPositions.map(([rx, ry, rz], idx) => {
    const m = new T.Mesh(rivetGeo, rivetMat);
    m.position.set(rx, ry, rz);
    m.rotation.z = idx * 0.25;
    shieldGroup.add(m);
    return m;
  });

  // 15 custom-contoured beveled armor plates + recessed structural titanium ribs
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

  function makeChannelBarGeo(curve, width, depth, segments) {
    const hw = width * 0.5;
    const hd = depth * 0.5;
    const prof = [
      [-hw, -hd],
      [hw, -hd],
      [hw * 0.78, hd],
      [-hw * 0.78, hd]
    ];
    const positions = [];
    const indices = [];
    const worldZ = new T.Vector3(0, 0, 1);
    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      const p = curve.getPointAt(u);
      const t = curve.getTangentAt(u).normalize();
      const s = new T.Vector3().crossVectors(worldZ, t);
      if (s.lengthSq() < 1e-6) s.set(1, 0, 0);
      s.normalize();
      for (let j = 0; j < 4; j++) {
        positions.push(
          p.x + s.x * prof[j][0],
          p.y + s.y * prof[j][0],
          p.z + prof[j][1]
        );
      }
    }
    for (let i = 0; i < segments; i++) {
      const a = i * 4;
      const b = (i + 1) * 4;
      for (let j = 0; j < 4; j++) {
        const jn = (j + 1) % 4;
        indices.push(a + j, b + j, b + jn, a + j, b + jn, a + jn);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // Dark brushed-titanium structural divider ribs
  const ribMat = new T.MeshStandardMaterial({
    color: 0x222229,
    metalness: 0.91,
    roughness: 0.28
  });
  const ribsGroup = new T.Group();
  ribsGroup.position.z = 0.178;
  shieldGroup.add(ribsGroup);

  const rowBounds = [
    [1.24, 0.72],
    [0.68, 0.18],
    [0.14, -0.36],
    [-0.40, -0.88],
    [-0.92, -1.46]
  ];
  const GAP = 0.036;

  // 4 horizontal divider ribs between rows 0..4
  [0.70, 0.16, -0.38, -0.90].forEach((ry) => {
    const hw = shieldHalfWidth(ry) * 0.915;
    const hCurve = new T.CatmullRomCurve3([
      new T.Vector3(-hw, ry, 0),
      new T.Vector3(0, ry, 0),
      new T.Vector3(hw, ry, 0)
    ]);
    ribsGroup.add(new T.Mesh(makeChannelBarGeo(hCurve, 0.028, 0.044, 16), ribMat));
  });

  // 2 curved vertical column divider ribs
  [-1, 1].forEach((side) => {
    const vPts = [];
    const ys = [1.35, 1.0, 0.70, 0.20, -0.15, -0.50, -0.90, -1.14];
    ys.forEach((vy) => {
      const w = shieldHalfWidth(vy) * 0.89;
      const yPos = vy > 1.25 ? topArchY(side * w * 0.33) * 0.935 : vy;
      vPts.push(new T.Vector3(side * w * 0.33, yPos, 0));
    });
    vPts.push(new T.Vector3(side * 0.055, -1.40, 0));
    const vCurve = new T.CatmullRomCurve3(vPts);
    ribsGroup.add(new T.Mesh(makeChannelBarGeo(vCurve, 0.026, 0.044, 28), ribMat));
  });

  // Inner perimeter socket frame rib framing the outer edges of the 15 plates
  const framePts = [];
  for (let i = -8; i <= 8; i++) {
    const x = (i / 8) * 0.955;
    framePts.push(new T.Vector3(x, topArchY(x) * 0.935, 0));
  }
  [0.9, 0.5, 0.2, -0.15, -0.55, -0.95, -1.28].forEach((y) => {
    framePts.push(new T.Vector3(shieldHalfWidth(y) * 0.915, y, 0));
  });
  framePts.push(new T.Vector3(0, -1.50, 0));
  [-1.28, -0.95, -0.55, -0.15, 0.2, 0.5, 0.9].forEach((y) => {
    framePts.push(new T.Vector3(-shieldHalfWidth(y) * 0.915, y, 0));
  });
  framePts.push(framePts[0].clone());
  const frameCurve = new T.CatmullRomCurve3(framePts);
  ribsGroup.add(new T.Mesh(makeChannelBarGeo(frameCurve, 0.032, 0.046, 72), ribMat));

  const DARK_PLATE = new T.Color(0x18181c);
  const plates = [];
  const plateCenters = [];
  const platesGroup = new T.Group();
  platesGroup.position.z = 0.16;
  shieldGroup.add(platesGroup);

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

      let cx = 0;
      let cy = 0;
      pts.forEach(([px, py]) => {
        cx += px;
        cy += py;
      });
      cx /= pts.length;
      cy /= pts.length;
      plateCenters.push([cx, cy]);

      const mat = new T.MeshStandardMaterial({
        color: DARK_PLATE.clone(),
        metalness: 0.68,
        roughness: 0.46,
        emissive: 0x000000,
        emissiveIntensity: 0
      });
      const mesh = new T.Mesh(buildPolyGeo(pts), mat);
      platesGroup.add(mesh);
      plates.push({ mesh, mat, k: 0, flash: 0, popT: 10 });
    }
  }

  // 15 Glowing Energy Circuit Veins routed through armor channels from central core to each plate
  const veins = [];
  const veinsGroup = new T.Group();
  veinsGroup.position.z = 0.204;
  shieldGroup.add(veinsGroup);

  const coreOriginY = 0.07;
  const rowChannelY = [0.70, 0.16, 0.16, -0.38, -0.90];
  const nodeGeo = new T.CylinderGeometry(0.017, 0.02, 0.016, 12);
  nodeGeo.rotateX(Math.PI * 0.5);
  const pulseOrbGeo = new T.SphereGeometry(0.024, 10, 8);

  for (let i = 0; i < 15; i++) {
    const r = Math.floor(i / 3);
    const c = i % 3;
    const [cx, cy] = plateCenters[i];
    const targetX = c === 0 ? cx + 0.16 : c === 2 ? cx - 0.16 : cx;
    const targetY = r === 0 ? 0.72 : r === 4 ? -0.92 : cy;

    let waypoints;
    if (r === 1 && c === 1) {
      // Top-center plate: short vertical conduit from top of medallion along center channel
      waypoints = [
        [0, coreOriginY + 0.46],
        [0, 0.56],
        [0, 0.70],
        [0, 0.68]
      ];
    } else if (r === 2 && c === 1) {
      // Mid-center plate: conduit emerges at bottom edge of medallion to -0.38 groove
      waypoints = [
        [0, coreOriginY - 0.46],
        [0, -0.38],
        [0.06, -0.38],
        [0.08, -0.36]
      ];
    } else if (c === 1) {
      // Top-center (r=0) or lower-center (r=3,4)
      const dirY = r === 0 ? 1 : -1;
      const startY = coreOriginY + dirY * 0.46;
      const colSign = r === 0 ? -1 : 1;
      const midX = colSign * shieldHalfWidth(r === 0 ? 0.70 : -0.38) * 0.89 * 0.33;
      const chY = rowChannelY[r];
      waypoints = [
        [colSign * 0.16, coreOriginY + dirY * 0.43],
        [midX, startY + dirY * 0.12],
        [midX, chY],
        [c === 1 ? colSign * 0.08 : targetX, targetY]
      ];
    } else {
      // Left (c=0) or Right (c=2) plates: branch cleanly through horizontal/vertical channel grid
      const side = c === 0 ? -1 : 1;
      const chY = rowChannelY[r];
      const colX = side * shieldHalfWidth(chY) * 0.89 * 0.33;
      const portAngle = Math.atan2(chY - coreOriginY, colX);
      const sx = Math.cos(portAngle) * 0.46;
      const sy = coreOriginY + Math.sin(portAngle) * 0.46;
      waypoints = [
        [sx, sy],
        [colX, sy * 0.55 + chY * 0.45],
        [colX, chY],
        [side * shieldHalfWidth(chY) * 0.62, chY],
        [targetX, targetY]
      ];
    }

    const curve = new T.CatmullRomCurve3(
      waypoints.map(([wx, wy], wi) => new T.Vector3(wx, wy, wi === waypoints.length - 1 ? 0.008 : 0)),
      false,
      "catmullrom",
      0.22
    );
    const veinMat = new T.MeshStandardMaterial({
      color: 0x2a2a32,
      metalness: 0.6,
      roughness: 0.32,
      emissive: 0x52525b,
      emissiveIntensity: 0.05
    });
    const veinMesh = new T.Mesh(new T.TubeGeometry(curve, 24, 0.0085, 6, false), veinMat);

    const endPt = curve.getPointAt(1);
    const nodeMat = new T.MeshStandardMaterial({
      color: 0x303038,
      metalness: 0.85,
      roughness: 0.25,
      emissive: 0x52525b,
      emissiveIntensity: 0.05
    });
    const nodeMesh = new T.Mesh(nodeGeo, nodeMat);
    nodeMesh.position.copy(endPt);

    const orbMat = new T.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      blending: T.AdditiveBlending,
      depthWrite: false
    });
    const pulseOrb = new T.Mesh(pulseOrbGeo, orbMat);
    pulseOrb.visible = false;

    veinsGroup.add(veinMesh, nodeMesh, pulseOrb);
    veins.push({ curve, mat: veinMat, nodeMat, pulseOrb, orbMat, k: 0, pulseT: 1 });
  }

  // Layered Central Immunity Core (behind the Red Ribbon, centered at (0, 0.07))
  const coreGroup = new T.Group();
  coreGroup.position.set(0, 0.07, 0.295);
  shieldGroup.add(coreGroup);

  const coreBackingMat = new T.MeshStandardMaterial({
    color: 0x121216,
    metalness: 0.88,
    roughness: 0.32
  });
  const coreBacking = new T.Mesh(new T.CylinderGeometry(0.47, 0.49, 0.032, 48), coreBackingMat);
  coreBacking.rotation.x = Math.PI * 0.5;
  coreBacking.position.z = -0.025;
  coreGroup.add(coreBacking);

  const crestMat = new T.MeshStandardMaterial({
    color: 0x303038,
    metalness: 0.94,
    roughness: 0.2,
    emissive: 0x000000,
    emissiveIntensity: 0
  });
  const crestRing = new T.Mesh(new T.TorusGeometry(0.485, 0.024, 14, 72), crestMat);
  crestRing.position.z = 0.015;
  coreGroup.add(crestRing);

  // 15 precision radial tick notches around the outer medallion bezel
  const notchGeo = new T.BoxGeometry(0.018, 0.05, 0.024);
  for (let i = 0; i < 15; i++) {
    const ang = (i / 15) * Math.PI * 2;
    const notch = new T.Mesh(notchGeo, crestMat);
    notch.position.set(Math.cos(ang) * 0.485, Math.sin(ang) * 0.485, 0.022);
    notch.rotation.z = ang - Math.PI * 0.5;
    coreGroup.add(notch);
  }

  // Dual counter-rotating gyroscope rings with tick notches
  const gyroMat = new T.MeshStandardMaterial({
    color: 0x62626e,
    metalness: 0.94,
    roughness: 0.2,
    emissive: 0x52525b,
    emissiveIntensity: 0.1
  });

  const gyroOuter = new T.Group();
  gyroOuter.position.z = 0.01;
  gyroOuter.add(new T.Mesh(new T.TorusGeometry(0.375, 0.014, 10, 64), gyroMat));
  const outerTickGeo = new T.BoxGeometry(0.02, 0.056, 0.022);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const tk = new T.Mesh(outerTickGeo, gyroMat);
    tk.position.set(Math.cos(a) * 0.375, Math.sin(a) * 0.375, 0);
    tk.rotation.z = a - Math.PI * 0.5;
    gyroOuter.add(tk);
  }
  coreGroup.add(gyroOuter);

  const gyroInner = new T.Group();
  gyroInner.position.z = 0.016;
  gyroInner.add(new T.Mesh(new T.TorusGeometry(0.265, 0.012, 10, 48), gyroMat));
  const innerTickGeo = new T.BoxGeometry(0.016, 0.046, 0.02);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const tk = new T.Mesh(innerTickGeo, gyroMat);
    tk.position.set(Math.cos(a) * 0.265, Math.sin(a) * 0.265, 0);
    tk.rotation.z = a - Math.PI * 0.5;
    gyroInner.add(tk);
  }
  coreGroup.add(gyroInner);

  // Faceted octahedral + icosahedral crystal energy core
  const coreCrystalMat = new T.MeshStandardMaterial({
    color: 0xe4e4e7,
    metalness: 0.25,
    roughness: 0.14,
    flatShading: true,
    emissive: 0x52525b,
    emissiveIntensity: 0.35
  });
  const coreOcta = new T.Mesh(new T.OctahedronGeometry(0.15, 0), coreCrystalMat);
  coreOcta.scale.set(1, 1, 0.42);
  coreOcta.position.z = 0.008;

  const coreCageMat = new T.MeshBasicMaterial({
    color: 0xa1a1aa,
    wireframe: true,
    transparent: true,
    opacity: 0.45
  });
  const coreIcoCage = new T.Mesh(new T.IcosahedronGeometry(0.19, 0), coreCageMat);
  coreIcoCage.scale.set(1, 1, 0.36);
  coreIcoCage.position.z = 0.008;
  coreGroup.add(coreOcta, coreIcoCage);

  /* ---------- 2. Refined Satin 3D AIDS Red Ribbon & Clasp Pin ---------- */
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
    color: 0xd9133e,
    roughness: 0.18,
    metalness: 0.10,
    clearcoat: 1.0,
    clearcoatRoughness: 0.10,
    reflectivity: 1.0,
    emissive: 0x881337,
    emissiveIntensity: 0.20
  });

  const ribbonGroup = new T.Group();
  ribbonGroup.position.set(0, 0.02, 0.365);
  ribbonGroup.scale.setScalar(0.76);
  shieldGroup.add(ribbonGroup);

  // Subtle dark velvet-crimson backing shadow strip so the ribbon stays distinct even on Tier 1 crimson
  const ribbonBackMat = new T.MeshStandardMaterial({
    color: 0x26050e,
    roughness: 0.55,
    metalness: 0.2
  });
  const ribbonBackMesh = new T.Mesh(createSatinRibbonGeometry(ribbonCurve, 140, 0.208, 0.016), ribbonBackMat);
  ribbonBackMesh.position.z = -0.016;
  ribbonGroup.add(ribbonBackMesh);

  ribbonGroup.add(new T.Mesh(createSatinRibbonGeometry(ribbonCurve, 220, 0.185, 0.034), ribbonMat));

  // Brushed Gold/Titanium Clasp Pin at (0, -0.08, 0.08) where ribbon bands cross
  const claspGroup = new T.Group();
  claspGroup.position.set(0, -0.08, 0.08);
  const claspMat = new T.MeshStandardMaterial({
    color: 0xe6c88a,
    metalness: 0.94,
    roughness: 0.22
  });
  const claspCollar = new T.Mesh(new T.BoxGeometry(0.24, 0.068, 0.115), claspMat);
  const claspStud = new T.Mesh(new T.CylinderGeometry(0.044, 0.052, 0.026, 16), claspMat);
  claspStud.rotation.x = Math.PI * 0.5;
  claspStud.position.z = 0.06;
  const claspPinCore = new T.Mesh(new T.OctahedronGeometry(0.024, 0), finialAccentMat);
  claspPinCore.scale.set(1, 1, 0.45);
  claspPinCore.position.z = 0.075;
  claspGroup.add(claspCollar, claspStud, claspPinCore);
  ribbonGroup.add(claspGroup);

  /* ---------- 3. Custom GLSL Energy Barrier, Halos & Upgrade Sparks ---------- */
  const fieldWire = new T.LineSegments(
    new T.WireframeGeometry(new T.IcosahedronGeometry(1, 2)),
    new T.LineBasicMaterial({ color: 0x52525b, transparent: true, opacity: 0.01, depthWrite: false })
  );

  const domeUniforms = {
    uColor: { value: new T.Color(TIERS[0]) },
    uTime: { value: 0 },
    uOpacity: { value: FIELD_OP[0] },
    uRipple: { value: 0 },
    uRippleStrength: { value: 0 },
    uRippleOrigin: { value: new T.Vector3(0, 0, 1) },
    uHitTint: { value: 0 }
  };

  const fieldDomeMat = new T.ShaderMaterial({
    uniforms: domeUniforms,
    vertexShader: `
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = normalize(position);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uTime;
      uniform float uOpacity;
      uniform float uRipple;
      uniform float uRippleStrength;
      uniform vec3 uRippleOrigin;
      uniform float uHitTint;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;

      float hexEdge(vec2 uv) {
        uv *= 5.6;
        vec2 r = vec2(1.0, 1.7320508);
        vec2 h = r * 0.5;
        vec2 a = mod(uv, r) - h;
        vec2 b = mod(uv - h, r) - h;
        vec2 gv = dot(a, a) < dot(b, b) ? a : b;
        float d = max(abs(gv.x), dot(abs(gv), vec2(0.5, 0.8660254)));
        return smoothstep(0.41, 0.485, d);
      }

      void main() {
        vec3 p = normalize(vLocalPos);
        vec3 n = normalize(vNormalView);
        vec3 v = normalize(vViewDir);
        float ndotv = abs(dot(n, v));
        float fresnel = pow(1.0 - clamp(ndotv, 0.0, 1.0), 2.35);

        vec3 w = pow(abs(p), vec3(4.0));
        w /= (w.x + w.y + w.z + 0.0001);
        float hex = hexEdge(p.yz) * w.x + hexEdge(p.xz) * w.y + hexEdge(p.xy) * w.z;

        float scan = 0.85 + 0.15 * sin(p.y * 8.0 - uTime * 2.2);
        float ang = acos(clamp(dot(p, normalize(uRippleOrigin)), -1.0, 1.0));
        float wavePos = uRipple * 3.14159;
        float wave = exp(-pow((ang - wavePos) * 5.0, 2.0)) * uRippleStrength;

        vec3 hitColor = vec3(0.95, 0.18, 0.30);
        vec3 baseCol = mix(uColor, hitColor, clamp(uHitTint * 0.72, 0.0, 1.0));
        vec3 finalCol = mix(baseCol, vec3(1.0), clamp(fresnel * 0.28 + wave * 0.65, 0.0, 0.88));

        float alpha = uOpacity * (0.12 + 0.36 * hex * scan + 0.92 * fresnel) + wave * (0.42 + 0.45 * hex);
        alpha = clamp(alpha, 0.0, 0.86);
        gl_FragColor = vec4(finalCol, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: T.FrontSide,
    blending: T.AdditiveBlending
  });

  const fieldShell = new T.Mesh(new T.IcosahedronGeometry(1, 3), fieldDomeMat);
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
  pulseMesh.position.z = 0.42;
  const pulseMesh2 = new T.Mesh(
    new T.RingGeometry(0.84, 0.9, 96),
    new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })
  );
  pulseMesh2.position.z = 0.38;
  scene.add(pulseMesh, pulseMesh2);
  let pulseT = 1;

  // Radial upgrade spark burst pool (48 directional sparks)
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

  const sparkCount = 48;
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkVel = [];
  for (let i = 0; i < sparkCount; i++) {
    const a = (i / sparkCount) * Math.PI * 2 + (i % 2 ? 0.06 : -0.06);
    const sp = 1.65 + (i % 5) * 0.34 + Math.random() * 0.45;
    sparkVel.push(new T.Vector3(Math.cos(a) * sp, Math.sin(a) * sp, (Math.random() - 0.15) * 1.2));
  }
  const sparkGeo = new T.BufferGeometry();
  sparkGeo.setAttribute("position", new T.BufferAttribute(sparkPos, 3));
  const sparkMat = new T.PointsMaterial({
    color: 0xffffff,
    size: 0.15,
    map: glowCanvas,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: T.AdditiveBlending
  });
  const sparks = new T.Points(sparkGeo, sparkMat);
  sparks.position.z = 0.40;
  scene.add(sparks);
  let sparkT = 1;

  // Celebratory Golden/Tier Spark Fountain
  const fountainCount = 56;
  const fountainPos = new Float32Array(fountainCount * 3);
  const fountainVel = [];
  for (let i = 0; i < fountainCount; i++) {
    const a = ((i / fountainCount) * Math.PI * 2) + Math.random() * 0.25;
    const radSp = 0.7 + Math.random() * 1.45;
    fountainVel.push(new T.Vector3(
      Math.cos(a) * radSp,
      1.7 + Math.random() * 1.9,
      Math.sin(a) * radSp * 0.7 + 0.35
    ));
  }
  const fountainGeo = new T.BufferGeometry();
  fountainGeo.setAttribute("position", new T.BufferAttribute(fountainPos, 3));
  const fountainMat = new T.PointsMaterial({
    color: 0xfacc15,
    size: 0.16,
    map: glowCanvas,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: T.AdditiveBlending
  });
  const fountain = new T.Points(fountainGeo, fountainMat);
  fountain.position.set(0, -0.25, 0.35);
  scene.add(fountain);
  let fountainT = 1;

  /* ---------- 4. 15 CD4 Immune Cells with Trailing Energy Arcs ---------- */
  const cells = [];
  const TRAIL_PTS = 9;
  const cellRingGeo = new T.TorusGeometry(0.125, 0.007, 6, 28);

  for (let i = 0; i < 15; i++) {
    const cellGroup = new T.Group();
    const coreMat = new T.MeshStandardMaterial({
      color: 0xfafafa,
      roughness: 0.2,
      metalness: 0.12,
      emissive: 0x52525b,
      emissiveIntensity: 0.95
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
    const ringMat = new T.MeshBasicMaterial({
      color: 0x52525b,
      transparent: true,
      opacity: 0.65,
      blending: T.AdditiveBlending,
      depthWrite: false
    });
    const energyRing = new T.Mesh(cellRingGeo, ringMat);
    energyRing.rotation.x = Math.PI * 0.35;
    const sprite = new T.Sprite(
      new T.SpriteMaterial({
        map: glowCanvas,
        color: 0x52525b,
        transparent: true,
        opacity: 0.6,
        blending: T.AdditiveBlending,
        depthWrite: false
      })
    );
    sprite.scale.setScalar(0.62);
    cellGroup.add(core, membrane, energyRing, sprite);
    cellGroup.visible = false;
    scene.add(cellGroup);

    const trailPos = new Float32Array(TRAIL_PTS * 3);
    const trailGeo = new T.BufferGeometry();
    trailGeo.setAttribute("position", new T.BufferAttribute(trailPos, 3));
    const trailMat = new T.LineBasicMaterial({
      color: 0x52525b,
      transparent: true,
      opacity: 0.55,
      blending: T.AdditiveBlending,
      depthWrite: false
    });
    const trail = new T.Line(trailGeo, trailMat);
    trail.visible = false;
    scene.add(trail);

    cells.push({
      group: cellGroup,
      coreMat,
      memMat,
      ringMat,
      energyRing,
      sprite,
      trail,
      trailGeo,
      trailMat,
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
  let breathWave = 0;

  const curCol = new T.Color(TIERS[0]);
  const tgtCol = new T.Color(TIERS[0]);
  let shake = 0;
  let redFlash = 0;
  let fieldFlash = 0;
  let upgradeBoost = 0;
  let rippleT = 1;
  let rippleStrength = 0;
  let hitTint = 0;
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

  function triggerDomeRipple(originVec, strength, isHit) {
    domeUniforms.uRippleOrigin.value.copy(originVec).normalize();
    rippleT = 0;
    rippleStrength = strength;
    if (isHit) hitTint = 1.0;
  }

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
      if (nextLit[i] && !prevLit[i]) {
        if (plates[i]) {
          plates[i].flash = 1.0;
          plates[i].popT = 0;
        }
        if (veins[i]) {
          veins[i].pulseT = 0;
        }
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
    fieldFlash = 0.92;
    triggerDomeRipple(tmp.set(0, 0, 1), 1.0, false);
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
    fountainT = 0;
    breathWave = 1.0;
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

    upgradeBoost *= Math.exp(-dt * 3.0);
    breathWave = Math.max(0, breathWave - dt * 0.18);
    shieldGroup.rotation.set(rotX, rotY + spin, 0);
    const breath = 1 + Math.sin(elapsed * 1.4) * 0.012 + (tier === 4 ? 0.03 : 0) + upgradeBoost * 0.05;
    shieldGroup.scale.setScalar(breath);

    shake *= Math.exp(-dt * 6);
    redFlash *= Math.exp(-dt * 4);
    fieldFlash *= Math.exp(-dt * 2.6);
    hitTint *= Math.exp(-dt * 3.4);
    shieldGroup.position.set(
      Math.sin(elapsed * 70) * 0.045 * shake,
      Math.cos(elapsed * 63) * 0.03 * shake,
      0
    );
    bodyMat.emissiveIntensity = redFlash * 0.85;

    // 15 armor plates with spring overshoot bounce, specular flash & celebratory breathing wave
    plates.forEach((pl, i) => {
      pl.k += ((lit[i] ? 1 : 0) - pl.k) * (1 - Math.exp(-dt * 7.5));
      pl.flash *= Math.exp(-dt * 3.2);
      if (pl.popT < 1.5) pl.popT += dt;
      const overshoot = pl.popT < 1.5 ? Math.exp(-pl.popT * 5.2) * Math.sin(pl.popT * 19.0) * 0.092 : 0;
      const centerClear = (i === 4 || i === 7) ? 0.038 : 0.062;
      pl.mesh.position.z = pl.k * centerClear + Math.max(-0.015, overshoot);

      const celebBreath = breathWave > 0 ? Math.sin(elapsed * 4.5 - i * 0.45) * 0.32 * breathWave * pl.k : 0;
      pl.mat.color.copy(DARK_PLATE).lerp(curCol, pl.k);
      pl.mat.emissive.copy(curCol);
      pl.mat.emissiveIntensity =
        pl.k * (0.38 + 0.44 * p) +
        pl.flash * 1.45 +
        celebBreath +
        (tier >= 3 ? Math.sin(elapsed * 2.1 + i * 0.35) * 0.09 * pl.k : 0);
      pl.mat.metalness = 0.68 + 0.27 * pl.k;
      pl.mat.roughness = 0.46 - 0.27 * pl.k;
    });

    // 15 Energy circuit veins & traveling light pulses
    veins.forEach((v, i) => {
      v.k += ((lit[i] ? 1 : 0) - v.k) * (1 - Math.exp(-dt * 7));
      let surge = 0;
      if (v.pulseT < 1) {
        v.pulseT = Math.min(1, v.pulseT + dt / 0.62);
        const u = ease(v.pulseT);
        v.curve.getPointAt(u, v.pulseOrb.position);
        v.pulseOrb.visible = true;
        const flare = Math.sin(v.pulseT * Math.PI);
        v.pulseOrb.scale.setScalar(0.65 + flare * 1.15);
        v.orbMat.color.copy(curCol).lerp(new T.Color(0xffffff), 0.55);
        v.orbMat.opacity = flare * 0.95;
        surge = flare * 2.1;
      } else {
        v.pulseOrb.visible = false;
      }
      v.mat.color.setHex(0x2a2a32).lerp(curCol, v.k * 0.78);
      v.mat.emissive.copy(curCol);
      const pulseWave = v.k * (0.45 + 0.3 * Math.sin(elapsed * 3.0 - i * 0.42));
      v.mat.emissiveIntensity = 0.04 + pulseWave + surge + breathWave * 0.55 * v.k;
      v.nodeMat.emissive.copy(curCol);
      v.nodeMat.emissiveIntensity = 0.05 + v.k * 0.85 + surge;
    });

    // Rim, finials, hex bolts, central mechanical/crystalline core & satin ribbon
    rimMat.color.setHex(0x71717a).lerp(curCol, Math.min(1, p * 1.3) * 0.68);
    rimMat.emissive.copy(curCol);
    rimMat.emissiveIntensity = upgradeBoost * 0.5 + (tier === 4 ? 0.18 : 0);

    finialMat.color.setHex(0x84848f).lerp(curCol, Math.min(1, p * 1.2) * 0.55);
    finialMat.emissive.copy(curCol);
    finialMat.emissiveIntensity = p * 0.18 + upgradeBoost * 0.45;
    finialAccentMat.emissive.copy(curCol);
    finialAccentMat.emissiveIntensity = 0.25 + p * 0.95 + upgradeBoost * 1.1;

    rivets.forEach((rv) => {
      rv.scale.setScalar(1 + upgradeBoost * 0.16);
    });

    crestMat.color.setHex(0x303038).lerp(curCol, Math.min(1, p * 1.2) * 0.72);
    crestMat.emissive.copy(curCol);
    crestMat.emissiveIntensity = p * 0.42 + upgradeBoost * 0.55;

    const coreSpinSpeed = 0.45 + p * 2.4 + upgradeBoost * 2.8;
    gyroOuter.rotation.z += dt * coreSpinSpeed;
    gyroInner.rotation.z -= dt * coreSpinSpeed * 1.45;
    coreOcta.rotation.z += dt * coreSpinSpeed * 0.7;
    coreIcoCage.rotation.z -= dt * coreSpinSpeed * 0.5;
    const coreScale = 1 + Math.sin(elapsed * 3.2) * 0.04 * (0.3 + p) + upgradeBoost * 0.14;
    coreOcta.scale.set(coreScale, coreScale, 0.42 * coreScale);
    gyroMat.color.setHex(0x62626e).lerp(curCol, Math.min(1, p * 1.1) * 0.65);
    gyroMat.emissive.copy(curCol);
    gyroMat.emissiveIntensity = 0.08 + p * 0.85 + upgradeBoost * 1.1;
    coreCrystalMat.emissive.copy(curCol);
    coreCrystalMat.emissiveIntensity = 0.28 + p * 1.25 + upgradeBoost * 1.5;
    coreCageMat.color.copy(curCol).lerp(new T.Color(0xffffff), 0.3);
    coreCageMat.opacity = 0.28 + p * 0.52;

    const rk = tier === 0 ? 0.3 : 0.68 + 0.08 * tier;
    ribbonMat.color.setHex(0x9f1239).lerp(new T.Color(0xf43f5e), rk);
    ribbonMat.emissiveIntensity +=
      ((tier === 0 ? 0.12 : 0.20 + 0.08 * tier) - ribbonMat.emissiveIntensity) * kc + upgradeBoost * 0.18;
    claspMat.emissive.copy(curCol);
    claspMat.emissiveIntensity = upgradeBoost * 0.3;

    // Custom GLSL Fresnel/Hex energy dome & double halos
    if (rippleT < 1) {
      rippleT = Math.min(1, rippleT + dt / 0.82);
    } else {
      rippleStrength = 0;
    }
    const fo = FIELD_OP[tier] + fieldFlash * 0.44;
    domeUniforms.uTime.value = elapsed;
    domeUniforms.uColor.value.copy(curCol);
    domeUniforms.uOpacity.value += (fo - domeUniforms.uOpacity.value) * kc;
    domeUniforms.uRipple.value = ease(rippleT);
    domeUniforms.uRippleStrength.value = rippleStrength * (1 - rippleT);
    domeUniforms.uHitTint.value = hitTint;

    fieldWire.material.opacity += (fo * 0.14 - fieldWire.material.opacity) * kc;
    fieldWire.material.color.copy(curCol);

    const fs = defR + 0.08 + upgradeBoost * 0.09;
    fieldWire.scale.setScalar(fs);
    fieldShell.scale.setScalar(fs);
    fieldWire.rotation.y += dt * (0.08 + p * 0.08);
    fieldWire.rotation.x += dt * 0.03;
    fieldShell.rotation.y -= dt * (0.05 + p * 0.06);

    const haloTarget = tier >= 2 ? 0.18 + p * 0.48 : 0;
    haloOuter.material.color.copy(curCol);
    haloOuter.material.opacity += (haloTarget - haloOuter.material.opacity) * kc;
    haloOuter.rotation.z += dt * (0.14 + p * 0.12);
    haloOuter.rotation.x = rotX * 0.45 + 0.1;
    haloOuter.rotation.y = rotY * 0.45;

    haloInner.material.color.copy(curCol);
    haloInner.material.opacity += ((tier >= 3 ? 0.24 + (tier === 4 ? 0.3 : 0) : 0) - haloInner.material.opacity) * kc;
    haloInner.rotation.z -= dt * 0.24;
    haloInner.rotation.x = rotX * 0.45 - 0.12;
    haloInner.rotation.y = rotY * 0.45;

    // Progressive back-glow & rim-light scaling with score / 15
    backLight.color.copy(curCol);
    backLight.intensity = 0.25 + p * 3.25 + upgradeBoost * 2.1;
    rimLight.color.setHex(0xfb7185).lerp(curCol, p * 0.78);
    rimLight.intensity = 1.2 + p * 1.9 + upgradeBoost * 0.95;
    burstLight.color.copy(curCol);
    burstLight.intensity = upgradeBoost * 3.5;

    motes.rotation.y = elapsed * 0.03;
    moteMat.color.copy(curCol);
    moteMat.opacity = 0.28 + p * 0.35;

    // Dual shockwave rings
    if (pulseT < 1) {
      pulseT += dt / 0.95;
      const e = ease(Math.min(pulseT, 1));
      pulseMesh.scale.setScalar(1.05 + e * 2.65);
      pulseMesh.material.color.copy(curCol);
      pulseMesh.material.opacity = (1 - e) * 0.78;
      pulseMesh.lookAt(cam.position);

      const e2 = ease(Math.max(0, Math.min((pulseT - 0.12) / 0.88, 1)));
      pulseMesh2.scale.setScalar(0.95 + e2 * 2.15);
      pulseMesh2.material.color.setHex(0xffffff);
      pulseMesh2.material.opacity = (1 - e2) * 0.48;
      pulseMesh2.lookAt(cam.position);
    } else {
      pulseMesh.material.opacity = 0;
      pulseMesh2.material.opacity = 0;
    }

    // 48-spark radial burst on correct answer
    if (sparkT < 1) {
      sparkT += dt / 0.78;
      const e = 1 - Math.pow(1 - Math.min(sparkT, 1), 2);
      const arr = sparkGeo.getAttribute("position").array;
      for (let i = 0; i < sparkCount; i++) {
        arr[i * 3] = sparkVel[i].x * e;
        arr[i * 3 + 1] = sparkVel[i].y * e;
        arr[i * 3 + 2] = sparkVel[i].z * e;
      }
      sparkGeo.getAttribute("position").needsUpdate = true;
      sparkMat.color.copy(curCol);
      sparkMat.opacity = (1 - sparkT) * 0.94;
    } else {
      sparkMat.opacity = 0;
    }

    // Celebratory golden/tier spark fountain
    if (fountainT < 1) {
      fountainT += dt / 2.2;
      const tSec = fountainT * 2.2;
      const arr = fountainGeo.getAttribute("position").array;
      for (let i = 0; i < fountainCount; i++) {
        arr[i * 3] = fountainVel[i].x * tSec;
        arr[i * 3 + 1] = fountainVel[i].y * tSec - 0.5 * 2.6 * tSec * tSec;
        arr[i * 3 + 2] = fountainVel[i].z * tSec;
      }
      fountainGeo.getAttribute("position").needsUpdate = true;
      fountainMat.color.copy(curCol).lerp(new T.Color(0xfacc15), 0.55);
      fountainMat.opacity = Math.sin(Math.min(fountainT, 1) * Math.PI) * 0.95;
    } else {
      fountainMat.opacity = 0;
    }

    // 15 CD4 Immune cells + orbital energy rings + trailing energy arcs
    cells.forEach((c, i) => {
      const on = i < score;
      c.k += ((on ? 1 : 0) - c.k) * (1 - Math.exp(-dt * 5.5));
      const vis = c.k > 0.01;
      c.group.visible = vis;
      c.trail.visible = vis;
      if (!vis) return;

      const r = Math.min(c.rad, defR - 0.14);
      const sinTilt = Math.sin(c.tilt);
      const cosTilt = Math.cos(c.tilt);
      const a0 = c.ph + elapsed * c.sp;
      c.group.position.set(
        Math.cos(a0) * r,
        Math.sin(a0) * sinTilt * r,
        Math.sin(a0) * cosTilt * r
      );
      c.group.rotation.y += dt * 0.9;
      c.energyRing.rotation.z += dt * 2.2;
      c.group.scale.setScalar(c.k * (1 + upgradeBoost * 0.25));
      c.coreMat.emissive.copy(curCol);
      c.memMat.color.copy(curCol);
      c.ringMat.color.copy(curCol);
      c.ringMat.opacity = c.k * (0.55 + upgradeBoost * 0.35);
      c.sprite.material.color.copy(curCol);

      const trailArr = c.trailGeo.getAttribute("position").array;
      for (let tIdx = 0; tIdx < TRAIL_PTS; tIdx++) {
        const at = a0 - tIdx * 0.075 * c.sp * c.k;
        trailArr[tIdx * 3] = Math.cos(at) * r;
        trailArr[tIdx * 3 + 1] = Math.sin(at) * sinTilt * r;
        trailArr[tIdx * 3 + 2] = Math.sin(at) * cosTilt * r;
      }
      c.trailGeo.getAttribute("position").needsUpdate = true;
      c.trailMat.color.copy(curCol);
      c.trailMat.opacity = c.k * (0.48 + upgradeBoost * 0.35);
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
            fieldFlash = 0.45;
            triggerDomeRipple(v.g.position, 0.95, true);
          } else if (defR < 1.7) {
            shake = Math.max(shake, 0.4);
            redFlash = Math.max(redFlash, 0.3);
            triggerDomeRipple(v.g.position, 0.65, true);
          } else {
            fieldFlash = Math.max(fieldFlash, 0.75);
            triggerDomeRipple(v.g.position, 0.85, false);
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
