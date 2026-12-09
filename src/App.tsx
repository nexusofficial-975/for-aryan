import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { SITE_CONTENT } from './data/content';
import type { GameId } from './data/games';
import { ALL_GAME_IDS, isArcadeUnlocked, markGameCompleted } from './utils/stageLogic';
import { soundEngine } from './utils/soundEngine';
import { AudioBar, type AppStage } from './components/common/AudioBar';
import { ConfettiCanvas } from './components/common/ConfettiCanvas';
import { DevPanel } from './components/common/DevPanel';
import { FloatingParticles } from './components/common/FloatingParticles';
import { PageTransition } from './components/common/PageTransition';
import { useReducedMotion } from './hooks/useReducedMotion';
import { LockScreen } from './pages/LockScreen';
import { BirthdayPage } from './pages/BirthdayPage';
import { ArcadePage } from './pages/ArcadePage';
import { MemoriesPage } from './pages/MemoriesPage';
import { FinalMessagePage } from './pages/FinalMessagePage';

// Three.js galaxy background
const STAR_COUNT = 3000;
const STAR_LAYERS = 3;

const STAGE_KEY = 'aryan20_stage';

export default function App() {
  const [stage, setStage] = useState<AppStage>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return 'birthday';
      }
      const saved = sessionStorage.getItem(STAGE_KEY);
      if (saved && ['lock', 'birthday', 'arcade', 'memories', 'message', 'arcade-playing'].includes(saved)) {
        return saved as AppStage;
      }
    }
    return 'lock';
  });

  const [isTransitioning, setIsTransitioning] = useState(false);
  const [completedGames, setCompletedGames] = useState<Set<GameId>>(() => new Set());
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [confettiBurstKey, setConfettiBurstKey] = useState(0);
  const [displayStage, setDisplayStage] = useState<AppStage>('lock');
  const [contentVisible, setContentVisible] = useState(true);
  const [devMode, setDevMode] = useState(false);
  const reducedMotion = useReducedMotion();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const transitionTimeoutsRef = useRef<number[]>([]);

  useEffect(() => {
    soundEngine.initBgm(SITE_CONTENT.audio.bgmSrc);
    soundEngine.setArcadeBgm(SITE_CONTENT.audio.arcadeBgmSrc);
    soundEngine.setMemoriesBgm(SITE_CONTENT.audio.memoriesBgmSrc);
  }, []);

  // Settle game state first: leaving a game must resume music before any
  // stage-driven crossfade decides whether the next track should play.
  // Only suspend music for Quiz Time; Whack and Memory keep the arcade banger playing.
  useEffect(() => {
    soundEngine.setBgmSuspended(activeGame === 'quiz');
  }, [activeGame]);

  useEffect(() => {
    const scene = stage === 'memories' || stage === 'message'
      ? 'memories'
      : stage === 'arcade'
        ? 'arcade'
        : 'main';
    soundEngine.setBgmScene(scene);
  }, [stage]);

  // Persist stage across refreshes (but not lock - that should reset if user explicitly goes back)
  useEffect(() => {
    if (stage !== 'lock') {
      sessionStorage.setItem(STAGE_KEY, stage);
    }
  }, [stage]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0e1b33, 0.0015);

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 2000);
    camera.position.set(0, 10, 600);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.setClearColor(0x0e1b33, 1);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.2, 0.4, 0.85);
    composer.addPass(bloomPass);

    const stars: THREE.Points[] = [];
    for (let layer = 0; layer < STAR_LAYERS; layer++) {
      const geometry = new THREE.BufferGeometry();
      const positions = new Float32Array(STAR_COUNT * 3);
      const colors = new Float32Array(STAR_COUNT * 3);
      const sizes = new Float32Array(STAR_COUNT);

      for (let j = 0; j < STAR_COUNT; j++) {
        const radius = 400 + Math.random() * 1200;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 2 - 1);
        positions[j * 3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[j * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        positions[j * 3 + 2] = radius * Math.cos(phi);

        const color = new THREE.Color();
        const c = Math.random();
        if (c < 0.4) color.setHex(0xffb24d);
        else if (c < 0.7) color.setHex(0xf3d299);
        else color.setHex(0xffffff);
        colors[j * 3] = color.r;
        colors[j * 3 + 1] = color.g;
        colors[j * 3 + 2] = color.b;
        sizes[j] = Math.random() * 2.5 + 0.5;
      }

      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 3));

      const material = new THREE.ShaderMaterial({
        uniforms: { time: { value: 0 }, depth: { value: layer } },
        vertexShader: `
          attribute float size;
          attribute vec3 color;
          varying vec3 vColor;
          uniform float time;
          uniform float depth;
          void main() {
            vColor = color;
            vec3 pos = position;
            float angle = time * 0.03 * (1.0 - depth * 0.25);
            mat2 rot = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
            pos.xy = rot * pos.xy;
            vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
            gl_PointSize = size * (400.0 / -mvPosition.z);
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: `
          varying vec3 vColor;
          void main() {
            float dist = length(gl_PointCoord - vec2(0.5));
            if (dist > 0.5) discard;
            float opacity = 0.6 + 0.4 * sin(dist * 3.14159);
            gl_FragColor = vec4(vColor, opacity);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const starsObj = new THREE.Points(geometry, material);
      scene.add(starsObj);
      stars.push(starsObj);
    }

    const nebulaGeo = new THREE.PlaneGeometry(9000, 5000, 80, 80);
    const nebulaMat = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        color1: { value: new THREE.Color(0x0e1b33) },
        color2: { value: new THREE.Color(0xf3d299) },
        opacity: { value: 0.25 },
      },
      vertexShader: `
        varying vec2 vUv;
        varying float vElev;
        uniform float time;
        void main() {
          vUv = uv;
          vec3 pos = position;
          float elev = sin(pos.x * 0.008 + time * 0.5) * cos(pos.y * 0.008 + time * 0.5) * 15.0;
          pos.z += elev;
          vElev = elev;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 color1;
        uniform vec3 color2;
        uniform float opacity;
        uniform float time;
        varying vec2 vUv;
        varying float vElev;
        void main() {
          float mixF = sin(vUv.x * 8.0 + time) * cos(vUv.y * 8.0 + time);
          vec3 color = mix(color1, color2, mixF * 0.4 + 0.6);
          float alpha = opacity * (1.0 - length(vUv - 0.5) * 1.8);
          alpha *= 1.0 + vElev * 0.005;
          gl_FragColor = vec4(color, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const nebulaObj = new THREE.Mesh(nebulaGeo, nebulaMat);
    nebulaObj.position.z = -900;
    scene.add(nebulaObj);

    let lastTime = performance.now();
    let animationId: number | null = null;
    const tick = () => {
      if (!scene || !camera || !composer || !renderer) return;
      const now = performance.now();
      const time = now * 0.001;
      lastTime = now;
      stars.forEach((sf: THREE.Points) => {
        if ((sf.material as THREE.ShaderMaterial).uniforms) {
          (sf.material as THREE.ShaderMaterial).uniforms.time.value = time;
        }
        sf.rotation.y += 0.0005;
        sf.rotation.x += 0.0003;
      });
      if (nebulaObj && (nebulaObj.material as THREE.ShaderMaterial).uniforms) {
        (nebulaObj.material as THREE.ShaderMaterial).uniforms.time.value = time * 0.3;
        nebulaObj.rotation.y += 0.0002;
      }
      const floatY = Math.sin(time * 0.2) * 8;
      const floatX = Math.cos(time * 0.15) * 6;
      if (camera) {
        camera.position.x = floatX;
        camera.position.y = 10 + floatY;
        camera.lookAt(0, 0, -100);
      }
      composer.render();
      animationId = requestAnimationFrame(tick);
    };

    animationId = requestAnimationFrame(tick);

    const handleResize = () => {
      if (!camera || !renderer || !composer) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      composer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      if (animationId) cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
      stars.forEach((s: THREE.Points) => {
        s.geometry.dispose();
        (s.material as THREE.ShaderMaterial).dispose();
      });
      if (nebulaObj) {
        nebulaObj.geometry.dispose();
        (nebulaObj.material as THREE.ShaderMaterial).dispose();
      }
      if (renderer) renderer.dispose();
    };
  }, []);

  const clearTransitionTimers = useCallback(() => {
    transitionTimeoutsRef.current.forEach((id) => window.clearTimeout(id));
    transitionTimeoutsRef.current = [];
  }, []);

  useEffect(() => () => clearTransitionTimers(), [clearTransitionTimers]);

  const navigateToStage = (nextStage: AppStage) => {
    if (activeGame !== null) return;
    if (isTransitioning) return;
    clearTransitionTimers();
    setIsTransitioning(true);
    setDisplayStage(nextStage);
    setContentVisible(false);
    soundEngine.playSfx('click');
    setConfettiBurstKey(0);
    transitionTimeoutsRef.current = [
      window.setTimeout(() => {
        setStage(nextStage);
        setContentVisible(true);
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      }, 1500),
      window.setTimeout(() => {
        setIsTransitioning(false);
      }, 3000),
    ];
  };

  const enableDevMode = () => {
    setDevMode(true);
    setCompletedGames(new Set(ALL_GAME_IDS));
  };

  const disableDevMode = () => setDevMode(false);

  const devGoTo = (nextStage: AppStage) => {
    clearTransitionTimers();
    setActiveGame(null);
    setCompletedGames(new Set(ALL_GAME_IDS));
    setIsTransitioning(false);
    setContentVisible(true);
    setDisplayStage(nextStage);
    setStage(nextStage);
    setConfettiBurstKey(0);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleCompleteGame = (gameId: GameId) => {
    setCompletedGames((prev) => markGameCompleted(prev, gameId));
  };

  const arcadeUnlocked = isArcadeUnlocked(completedGames);

  const getBackConfig = (): { onBack?: () => void; backLabel?: string } => {
    if (activeGame !== null) return {};
    if (isTransitioning) return {};
    if (stage === 'arcade') {
      return { onBack: () => navigateToStage('birthday'), backLabel: 'Celebration' };
    }
    if (stage === 'memories') {
      return { onBack: () => navigateToStage('arcade'), backLabel: 'Arcade' };
    }
    if (stage === 'message') {
      return { onBack: () => navigateToStage('memories'), backLabel: 'Memories' };
    }
    return {};
  };

  return (
    <div className="min-h-screen bg-[#0e1b33] text-white">
      {/* Galaxy background canvas */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 z-0 w-full h-full pointer-events-none mix-blend-overlay"
        style={{ opacity: 1 }}
      />

      <FloatingParticles />
      <ConfettiCanvas burstKey={confettiBurstKey} />

      {/* All page content fades in/out during transition */}
      <div
        className={`${contentVisible ? 'opacity-100' : 'opacity-0'} relative min-h-screen z-10`}
        style={{
          transitionProperty: 'opacity',
          transitionDuration: reducedMotion ? '0ms' : '1500ms',
          transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)',
        }}
      >
        <AudioBar
          currentStage={stage}
          arcadeUnlocked={arcadeUnlocked}
          isPlayingGame={activeGame !== null}
          onNavigate={navigateToStage}
          onBack={getBackConfig().onBack}
          backLabel={getBackConfig().backLabel}
        />

        {stage === 'lock' ? (
          <LockScreen onUnlock={() => navigateToStage('birthday')} />
        ) : null}

        {stage === 'birthday' ? (
          <BirthdayPage
            onTriggerConfetti={() => setConfettiBurstKey((k) => k + 1)}
            onContinueToArcade={() => navigateToStage('arcade')}
          />
        ) : null}

        {stage === 'arcade' ? (
          <ArcadePage
            completedGames={completedGames}
            activeGame={activeGame}
            onSelectGame={setActiveGame}
            onCompleteGame={handleCompleteGame}
            onContinueToMemories={() => navigateToStage('memories')}
          />
        ) : null}

        {stage === 'memories' ? (
          <MemoriesPage onContinueToFinalMessage={() => navigateToStage('message')} />
        ) : null}

        {stage === 'message' ? (
          <FinalMessagePage
            onRestartJourney={() => navigateToStage('birthday')}
            onLockExperience={() => navigateToStage('lock')}
          />
        ) : null}
      </div>

      <DevPanel
        enabled={devMode}
        onEnable={enableDevMode}
        onDisable={disableDevMode}
        onGoTo={devGoTo}
      />

      <PageTransition isTransitioning={isTransitioning} pageName={displayStage} onTransitionEnd={() => {}} />
    </div>
  );
}