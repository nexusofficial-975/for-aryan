import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface Cake3DSceneProps {
  candlesLit: boolean;
  onBlowCandles: () => void;
}

interface CandleVisual {
  flameOuter: THREE.Mesh;
  flameInner: THREE.Mesh;
  smokeMesh: THREE.Mesh;
  baseY: number;
  phase: number;
}

function createFrostingTexture(baseHex: string, fleckHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = fleckHex;
  for (let i = 0; i < 420; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 19341.123) % 1;
    const px = Math.abs(x) * 256;
    const py = Math.abs(y) * 256;
    const r = 0.7 + (i % 3) * 0.45;
    ctx.globalAlpha = 0.08 + (i % 4) * 0.02;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createTwentyBadgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#D98DA3';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 110, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  ctx.translate(128, 128);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#172B4D';
  ctx.font = 'bold 116px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('20', 0, 6);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function Cake3DScene({ candlesLit, onBlowCandles }: Cake3DSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const candlesLitRef = useRef(candlesLit);
  const onBlowRef = useRef(onBlowCandles);
  const reducedMotion = useReducedMotion();
  const [webglFallback, setWebglFallback] = useState(false);

  candlesLitRef.current = candlesLit;
  onBlowRef.current = onBlowCandles;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Probe WebGL availability and detect software renderer (SwiftShader / llvmpipe)
    let isSoftwareGl = false;
    try {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!gl) {
        setWebglFallback(true);
        return;
      }
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) || '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      setWebglFallback(true);
      return;
    }

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 420;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFallback(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#132442');
    scene.fog = new THREE.FogExp2('#132442', 0.032);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 40);
    camera.position.set(0, 3.2, 6.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.target.set(0, 1.35, 0);
    controls.update();

    // Lighting rig: warm key, cool sky/ground fill, soft rim, candle point light
    const hemi = new THREE.HemisphereLight(0xdce8ff, 0x101c33, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.6);
    keyLight.position.set(4.5, 6.5, 4.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -3.2;
    keyLight.shadow.camera.right = 3.2;
    keyLight.shadow.camera.top = 3.2;
    keyLight.shadow.camera.bottom = -3.2;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd98da3, 0.9);
    rimLight.position.set(-4.2, 3.8, -3.8);
    scene.add(rimLight);

    const candleGlow = new THREE.PointLight(0xffb86b, 2.1, 7, 1.8);
    candleGlow.position.set(0, 2.95, 0);
    scene.add(candleGlow);

    // Cake Assembly Group
    const cakeGroup = new THREE.Group();
    scene.add(cakeGroup);

    // Procedural Textures
    const navyTex = createFrostingTexture('#172B4D', '#29487D');
    const whiteTex = createFrostingTexture('#FFFFFF', '#E8EEF5');
    const badgeTex = createTwentyBadgeTexture();
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    navyTex.anisotropy = maxAniso;
    whiteTex.anisotropy = maxAniso;
    badgeTex.anisotropy = maxAniso;

    // Materials
    const porcelainMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.2,
      metalness: 0.1,
    });
    const navyFrostingMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: navyTex,
      roughness: 0.72,
      metalness: 0.02,
    });
    const whiteFrostingMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: whiteTex,
      roughness: 0.65,
      metalness: 0.02,
    });
    const pinkPipingMat = new THREE.MeshStandardMaterial({
      color: 0xd98da3,
      roughness: 0.45,
      metalness: 0.05,
    });
    const goldAccentMat = new THREE.MeshStandardMaterial({
      color: 0xe9c98a,
      roughness: 0.25,
      metalness: 0.85,
    });
    const badgeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: badgeTex,
      roughness: 0.35,
      metalness: 0.1,
    });

    // Contact shadow disc
    const shadowDiscGeo = new THREE.CircleGeometry(2.3, 36);
    const shadowDiscMat = new THREE.MeshBasicMaterial({
      color: 0x070e1d,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const shadowDisc = new THREE.Mesh(shadowDiscGeo, shadowDiscMat);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.015;
    cakeGroup.add(shadowDisc);

    // 1. Porcelain Cake Pedestal Stand (LatheGeometry)
    const standProfile = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(1.05, 0),
      new THREE.Vector2(1.02, 0.08),
      new THREE.Vector2(0.45, 0.18),
      new THREE.Vector2(0.28, 0.42),
      new THREE.Vector2(0.32, 0.54),
      new THREE.Vector2(1.85, 0.62),
      new THREE.Vector2(1.92, 0.7),
      new THREE.Vector2(1.82, 0.72),
      new THREE.Vector2(0, 0.72),
    ];
    const standGeo = new THREE.LatheGeometry(standProfile, 48);
    const standMesh = new THREE.Mesh(standGeo, porcelainMat);
    standMesh.castShadow = true;
    standMesh.receiveShadow = true;
    cakeGroup.add(standMesh);

    // 2. Tier 1 (Bottom Midnight Navy Tier)
    const tier1Geo = new THREE.CylinderGeometry(1.42, 1.46, 0.88, 48);
    const tier1Mesh = new THREE.Mesh(tier1Geo, navyFrostingMat);
    tier1Mesh.position.y = 0.72 + 0.44;
    tier1Mesh.castShadow = true;
    tier1Mesh.receiveShadow = true;
    cakeGroup.add(tier1Mesh);

    // Gold base ribbon around Tier 1
    const ribbon1Geo = new THREE.TorusGeometry(1.45, 0.03, 12, 48);
    const ribbon1Mesh = new THREE.Mesh(ribbon1Geo, goldAccentMat);
    ribbon1Mesh.rotation.x = Math.PI / 2;
    ribbon1Mesh.position.y = 0.75;
    cakeGroup.add(ribbon1Mesh);

    // Piped Dusty Pink pearls around Tier 1 top edge (InstancedMesh)
    const pearlGeo = new THREE.SphereGeometry(0.065, 14, 14);
    const pearlCount1 = 24;
    const pearls1 = new THREE.InstancedMesh(pearlGeo, pinkPipingMat, pearlCount1);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < pearlCount1; i++) {
      const a = (i / pearlCount1) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 1.41, 1.6, Math.sin(a) * 1.41);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      pearls1.setMatrixAt(i, dummy.matrix);
    }
    pearls1.instanceMatrix.needsUpdate = true;
    pearls1.computeBoundingSphere();
    cakeGroup.add(pearls1);

    // 3. Tier 2 (Top White Tier)
    const tier2Geo = new THREE.CylinderGeometry(0.98, 1.01, 0.76, 48);
    const tier2Mesh = new THREE.Mesh(tier2Geo, whiteFrostingMat);
    tier2Mesh.position.y = 1.6 + 0.38;
    tier2Mesh.castShadow = true;
    tier2Mesh.receiveShadow = true;
    cakeGroup.add(tier2Mesh);

    // Dusty Pink ribbon band around Tier 2
    const band2Geo = new THREE.CylinderGeometry(1.015, 1.02, 0.14, 48);
    const band2Mesh = new THREE.Mesh(band2Geo, pinkPipingMat);
    band2Mesh.position.y = 1.68;
    cakeGroup.add(band2Mesh);

    // Piped pearls on top edge of Tier 2
    const pearlCount2 = 18;
    const pearls2 = new THREE.InstancedMesh(pearlGeo, pinkPipingMat, pearlCount2);
    for (let i = 0; i < pearlCount2; i++) {
      const a = (i / pearlCount2) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 0.96, 2.36, Math.sin(a) * 0.96);
      dummy.scale.setScalar(0.85);
      dummy.updateMatrix();
      pearls2.setMatrixAt(i, dummy.matrix);
    }
    pearls2.instanceMatrix.needsUpdate = true;
    pearls2.computeBoundingSphere();
    cakeGroup.add(pearls2);

    // Front "20" medallion crest
    const medallionGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.06, 32);
    const medallion = new THREE.Mesh(medallionGeo, badgeMat);
    medallion.rotation.x = Math.PI / 2;
    medallion.position.set(0, 1.16, 1.45);
    cakeGroup.add(medallion);

    const medallionRimGeo = new THREE.TorusGeometry(0.325, 0.025, 12, 32);
    const medallionRim = new THREE.Mesh(medallionRimGeo, goldAccentMat);
    medallionRim.position.set(0, 1.16, 1.47);
    cakeGroup.add(medallionRim);

    // 4. Five Candles with interactive raycast hitboxes + animated flames + smoke wisps
    const candleGroup = new THREE.Group();
    cakeGroup.add(candleGroup);

    const candleBodyGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.55, 18);
    const wickGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.07, 8);
    const flameOuterGeo = new THREE.ConeGeometry(0.058, 0.18, 14);
    const flameInnerGeo = new THREE.ConeGeometry(0.03, 0.11, 12);
    const smokeGeo = new THREE.SphereGeometry(0.05, 10, 10);
    const hitboxGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.9, 10);

    const wickMat = new THREE.MeshBasicMaterial({ color: 0x222222 });
    const flameOuterMat = new THREE.MeshBasicMaterial({ color: 0xff9f3f });
    const flameInnerMat = new THREE.MeshBasicMaterial({ color: 0xfff5c0 });
    const hitboxMat = new THREE.MeshBasicMaterial({ visible: false });

    const candleVisuals: CandleVisual[] = [];
    const hitboxes: THREE.Mesh[] = [];
    const candleColors = [0xd98da3, 0xffffff, 0xd98da3, 0xffffff, 0xd98da3];

    for (let i = 0; i < 5; i++) {
      const angle = ((i - 2) / 2) * 0.58;
      const radius = 0.48;
      const cx = Math.sin(angle) * radius;
      const cz = Math.cos(angle) * radius * 0.65 - 0.1;
      const topY = 2.36;

      const candleMat = new THREE.MeshStandardMaterial({
        color: candleColors[i],
        roughness: 0.42,
        metalness: 0.05,
      });

      const body = new THREE.Mesh(candleBodyGeo, candleMat);
      body.position.set(cx, topY + 0.275, cz);
      body.castShadow = true;
      candleGroup.add(body);

      const wick = new THREE.Mesh(wickGeo, wickMat);
      wick.position.set(cx, topY + 0.58, cz);
      candleGroup.add(wick);

      const flameOuter = new THREE.Mesh(flameOuterGeo, flameOuterMat);
      flameOuter.position.set(cx, topY + 0.71, cz);
      candleGroup.add(flameOuter);

      const flameInner = new THREE.Mesh(flameInnerGeo, flameInnerMat);
      flameInner.position.set(cx, topY + 0.68, cz);
      candleGroup.add(flameInner);

      const smokeMat = new THREE.MeshBasicMaterial({
        color: 0xdbe3f0,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const smokeMesh = new THREE.Mesh(smokeGeo, smokeMat);
      smokeMesh.position.set(cx, topY + 0.65, cz);
      candleGroup.add(smokeMesh);

      const hitbox = new THREE.Mesh(hitboxGeo, hitboxMat);
      hitbox.position.set(cx, topY + 0.45, cz);
      hitbox.layers.set(1);
      candleGroup.add(hitbox);
      hitboxes.push(hitbox);

      candleVisuals.push({
        flameOuter,
        flameInner,
        smokeMesh,
        baseY: topY + 0.71,
        phase: i * 1.3,
      });
    }

    // Raycasting for clicking/tapping candles directly on the 3D cake
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 8 || !candlesLitRef.current) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitboxes, false);
      if (hits.length > 0) {
        onBlowRef.current();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!candlesLitRef.current) {
        renderer.domElement.style.cursor = 'grab';
        return;
      }
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitboxes, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    // Animation & software-WebGL-friendly render pacing
    let frameId = 0;
    let disposed = false;
    let smokeProgress = 0;
    let prevLit = candlesLitRef.current;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || !gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    let needsOrbitRender = false;
    const onControlChange = () => {
      needsOrbitRender = true;
    };
    controls.addEventListener('change', onControlChange);

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      const lit = candlesLitRef.current;
      if (prevLit && !lit) {
        smokeProgress = 0.01;
      }
      prevLit = lit;

      if (smokeProgress > 0 && smokeProgress < 1.2) {
        smokeProgress += dt * 0.8;
      } else if (smokeProgress >= 1.2) {
        smokeProgress = 0;
      }

      // Smooth candle glow & flame updates
      const targetGlow = lit ? 2.1 + Math.sin(elapsed * 7) * 0.25 : 0;
      candleGlow.intensity = THREE.MathUtils.damp(candleGlow.intensity, targetGlow, 8, dt);

      for (const c of candleVisuals) {
        c.flameOuter.visible = lit;
        c.flameInner.visible = lit;
        if (lit && !reducedMotion) {
          const flick = Math.sin(elapsed * 9 + c.phase) * 0.08 + Math.cos(elapsed * 14 + c.phase) * 0.05;
          c.flameOuter.scale.set(1 - flick * 0.4, 1 + flick, 1 - flick * 0.4);
          c.flameOuter.rotation.z = flick * 0.8;
          c.flameInner.scale.set(1, 1 + flick * 0.8, 1);
        }
        const smokeMat = c.smokeMesh.material as THREE.MeshBasicMaterial;
        if (!lit && smokeProgress > 0) {
          c.smokeMesh.visible = true;
          c.smokeMesh.position.y = c.baseY + smokeProgress * 0.55;
          c.smokeMesh.scale.setScalar(0.8 + smokeProgress * 1.4);
          smokeMat.opacity = Math.max(0, 0.45 * (1 - smokeProgress / 1.2));
        } else {
          c.smokeMesh.visible = false;
          smokeMat.opacity = 0;
        }
      }

      if (!reducedMotion && lit) {
        cakeGroup.rotation.y = Math.sin(elapsed * 0.35) * 0.08;
      }

      controls.update();
      renderer.render(scene, camera);
      needsOrbitRender = false;

      // Avoid continuous 3D rendering when scene is completely static (blown out & smoke settled)
      const isActive = lit || smokeProgress > 0 || needsOrbitRender;
      if (isActive || !isSoftwareGl) {
        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = window.requestAnimationFrame(tick);
        }
      } else {
        // Check again softly if user interacts with OrbitControls
        frameId = window.setTimeout(() => {
          if (!disposed) tick();
        }, 120);
      }
    };

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 520;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      needsOrbitRender = true;
    };
    window.addEventListener('resize', handleResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material.dispose();
          }
        }
      });
      navyTex.dispose();
      whiteTex.dispose();
      badgeTex.dispose();
      envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  if (webglFallback) {
    return (
      <div
        data-testid="cake-fallback-2d"
        className="relative mx-auto flex h-[360px] w-full max-w-[540px] flex-col items-center justify-center rounded-2xl border border-white/15 bg-[#132442] p-6"
      >
        <svg viewBox="0 0 360 300" className="h-full w-full max-w-[340px]" aria-label="20th Birthday Cake">
          {/* Pedestal */}
          <ellipse cx="180" cy="264" rx="70" ry="12" fill="#E5E9F0" />
          <rect x="164" y="222" width="32" height="40" rx="6" fill="#FFFFFF" />
          <ellipse cx="180" cy="222" rx="116" ry="18" fill="#FFFFFF" />
          {/* Bottom Tier */}
          <rect x="92" y="156" width="176" height="62" rx="10" fill="#172B4D" stroke="#29487D" strokeWidth="2" />
          <rect x="92" y="208" width="176" height="6" fill="#E9C98A" />
          <circle cx="180" cy="187" r="20" fill="#FFFFFF" stroke="#D98DA3" strokeWidth="3" />
          <text x="180" y="193" textAnchor="middle" fill="#172B4D" fontSize="18" fontWeight="700" fontFamily="Georgia, serif">
            20
          </text>
          {/* Top Tier */}
          <rect x="118" y="102" width="124" height="54" rx="10" fill="#FFFFFF" />
          <rect x="118" y="138" width="124" height="10" fill="#D98DA3" />
          {/* 5 Candles */}
          {[136, 158, 180, 202, 224].map((cx, idx) => (
            <g
              key={cx}
              onClick={() => candlesLit && onBlowCandles()}
              className={candlesLit ? 'cursor-pointer' : ''}
            >
              <rect
                x={cx - 4}
                y="64"
                width="8"
                height="38"
                rx="3"
                fill={idx % 2 === 0 ? '#D98DA3' : '#F2F5FA'}
                stroke="#172B4D"
                strokeWidth="1"
              />
              <line x1={cx} y1="58" x2={cx} y2="64" stroke="#1F3863" strokeWidth="2" />
              {candlesLit ? (
                <g className="animate-flame-flicker">
                  <path
                    d={`M ${cx} 36 Q ${cx + 7} 48 ${cx} 58 Q ${cx - 7} 48 ${cx} 36 Z`}
                    fill="#FF9F3F"
                  />
                  <path
                    d={`M ${cx} 43 Q ${cx + 4} 50 ${cx} 57 Q ${cx - 4} 50 ${cx} 43 Z`}
                    fill="#FFF5C0"
                  />
                </g>
              ) : (
                <circle cx={cx} cy="48" r="5" fill="#DBE3F0" className="animate-smoke-rise" />
              )}
            </g>
          ))}
        </svg>
      </div>
    );
  }

  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      <div
        ref={mountRef}
        data-testid="cake-3d-viewport"
        className="h-[340px] w-full overflow-hidden rounded-2xl border border-white/15 bg-[#132442] sm:h-[400px]"
        aria-label="Interactive 3D birthday cake for Aryan's 20th birthday"
      />
      <p className="mt-2 text-center text-xs text-white/60">
        Drag to rotate the cake{candlesLit ? ' · Tap any candle flame to blow it out' : ''}
      </p>
    </div>
  );
}
