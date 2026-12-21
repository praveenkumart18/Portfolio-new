import { useCallback, useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import {
  ACCENT_BLUE_HEX,
  BASE_NAVY_HEX,
  PLATE_NAVY_HEX,
  buildKeyboardLayout,
  createBoardBaseGeometry,
  createContactShadowTexture,
  createKeyStemGeometry,
  createKeyboardAtlasTextures,
  createRecessedSlotTexture,
  createSculptedKeycapGeometry,
  createSwitchSocketGeometry,
  createUnderglowTexture,
  mulberry32,
  shuffledIndices,
} from "./keyboardLayout";

interface KeyAnimState {
  liftY: number;
  driftX: number;
  driftY: number;
  driftZ: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
  alpha: number;
  glow: number;
}

interface PKAnimState {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  scale: number;
  glow: number;
  stemAlpha: number;
}

export interface KeyboardSceneProps {
  theme: "light" | "dark";
  reducedMotion: boolean;
  introGateOpen: boolean;
  isCompactViewport: boolean;
  isSoftwareGl: boolean;
  skipSignal: number;
  replaySignal: number;
  skipInitialIntro: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  onHeroReveal: () => void;
  onIntroComplete: () => void;
  onAnimationStateChange: (isPlaying: boolean) => void;
}

const _dummy = new THREE.Object3D();
const _vec = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _boardQuat = new THREE.Quaternion();
const _boardScaleVec = new THREE.Vector3();
const _boardPosVec = new THREE.Vector3();

const BOARD_ROTATION = new THREE.Euler(0.46, -0.24, 0.03);
const PK_CAMERA_ROTATION = new THREE.Euler(1.26, -0.14, 0.0);

const THEME_TRANSITION_MS = 500;

const LIGHT_THEME_COLORS = {
  hemiSky: new THREE.Color("#FAF9F2"),
  hemiGround: new THREE.Color("#C8CBE0"),
  ambient: new THREE.Color("#FFFDF8"),
  keyLight: new THREE.Color("#FFFCF5"),
  fillLight: new THREE.Color("#DCE5FA"),
  rimLight: new THREE.Color(ACCENT_BLUE_HEX),
  shadowTint: new THREE.Color("#FFFFFF"),
};

const DARK_THEME_COLORS = {
  hemiSky: new THREE.Color("#F4F5FA"),
  hemiGround: new THREE.Color("#131F4A"),
  ambient: new THREE.Color("#F2F4FC"),
  keyLight: new THREE.Color("#FAFBFD"),
  fillLight: new THREE.Color("#CFD8F0"),
  rimLight: new THREE.Color("#5B8CFF"),
  shadowTint: new THREE.Color("#020510"),
};

function solveCubicBezierY(x: number, x1 = 0.4, y1 = 0, x2 = 0.2, y2 = 1): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  let t = x;
  for (let i = 0; i < 6; i += 1) {
    const xt = ((ax * t + bx) * t + cx) * t - x;
    const dx = (3 * ax * t + 2 * bx) * t + cx;
    if (Math.abs(dx) < 1e-6) break;
    t = THREE.MathUtils.clamp(t - xt / dx, 0, 1);
  }
  return ((ay * t + by) * t + cy) * t;
}

export default function KeyboardScene({
  theme,
  reducedMotion,
  introGateOpen,
  isCompactViewport,
  isSoftwareGl,
  skipSignal,
  replaySignal,
  skipInitialIntro,
  pointerRef,
  onHeroReveal,
  onIntroComplete,
  onAnimationStateChange,
}: KeyboardSceneProps) {
  const { gl, scene, camera, size, viewport } = useThree();

  const layout = useMemo(
    () => buildKeyboardLayout(isCompactViewport),
    [isCompactViewport],
  );

  // Geometries (built once per layout mode, disposed cleanly on unmount)
  const geometries = useMemo(() => {
    const keycap = createSculptedKeycapGeometry();
    const instancedKeycap = keycap.clone();
    const stem = createKeyStemGeometry();
    const switchSocket = createSwitchSocketGeometry();
    const baseTray = createBoardBaseGeometry(
      layout.boardWidth + 0.72,
      layout.boardDepth + 0.72,
      0.34,
      0.28,
      0.1,
    );
    const switchPlate = createBoardBaseGeometry(
      layout.boardWidth + 0.24,
      layout.boardDepth + 0.24,
      0.06,
      0.18,
      0.03,
    );
    const underglowRim = createBoardBaseGeometry(
      layout.boardWidth + 0.84,
      layout.boardDepth + 0.84,
      0.055,
      0.32,
      0.04,
    );
    return { keycap, instancedKeycap, stem, switchSocket, baseTray, switchPlate, underglowRim };
  }, [layout.boardWidth, layout.boardDepth]);

  useEffect(() => {
    return () => {
      geometries.keycap.dispose();
      geometries.instancedKeycap.dispose();
      geometries.stem.dispose();
      geometries.switchSocket.dispose();
      geometries.baseTray.dispose();
      geometries.switchPlate.dispose();
      geometries.underglowRim.dispose();
    };
  }, [geometries]);

  // Paired Light & Dark Atlas Textures built once per layout so theme switching never rebuilds or flickers
  const atlases = useMemo(() => {
    const labels = layout.keys.map((k) => k.label);
    const maxAniso = Math.min(4, gl.capabilities.getMaxAnisotropy() || 2);
    return {
      light: createKeyboardAtlasTextures(labels, maxAniso, "light"),
      dark: createKeyboardAtlasTextures(labels, maxAniso, "dark"),
    };
  }, [layout.keys, gl]);
  const atlas = atlases.light;

  const slotTexture = useMemo(() => createRecessedSlotTexture(), []);
  const contactShadowTexture = useMemo(() => createContactShadowTexture(), []);
  const underglowTexture = useMemo(() => createUnderglowTexture(), []);

  useEffect(() => {
    return () => {
      atlases.light.mapTexture.dispose();
      atlases.light.emissiveTexture.dispose();
      atlases.dark.mapTexture.dispose();
      atlases.dark.emissiveTexture.dispose();
      slotTexture.dispose();
      contactShadowTexture.dispose();
      underglowTexture.dispose();
    };
  }, [atlases, slotTexture, contactShadowTexture, underglowTexture]);

  // RoomEnvironment PMREM built once per WebGL renderer so theme toggle never stalls or flickers
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;

    return () => {
      if (scene.environment === envTarget.texture) {
        scene.environment = null;
      }
      envTarget.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  // Smooth theme blend state (0 = light, 1 = dark) animated over 500ms in useFrame
  const initialThemeMix = theme === "dark" ? 1 : 0;
  const themeMixRef = useRef(initialThemeMix);
  const themeAnimRef = useRef<{ from: number; to: number; start: number } | null>(null);
  const prevThemeRef = useRef(theme);
  const instancedThemeUniformRef = useRef<{ value: number }>({ value: initialThemeMix });
  const heroPThemeUniformRef = useRef<{ value: number }>({ value: initialThemeMix });
  const heroKThemeUniformRef = useRef<{ value: number }>({ value: initialThemeMix });

  // Transparent canvas background so hero radial gradient shows through during theme transitions
  useEffect(() => {
    scene.background = null;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
  }, [gl, scene]);

  // Custom instanced MeshStandardMaterial with per-instance UV tile, alpha fade, and GPU-lerped theme textures
  const instancedKeyMaterial = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      map: atlases.light.mapTexture,
      emissiveMap: atlases.light.emissiveTexture,
      emissive: new THREE.Color("#FFFFFF"),
      emissiveIntensity: THREE.MathUtils.lerp(0.06, 0.25, themeMixRef.current),
      roughness: 0.62,
      metalness: 0.06,
      transparent: true,
      opacity: 1,
      depthWrite: true,
    });

    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uMapDark = { value: atlases.dark.mapTexture };
      shader.uniforms.uEmissiveDark = { value: atlases.dark.emissiveTexture };
      shader.uniforms.uThemeMix = instancedThemeUniformRef.current;

      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
          attribute vec4 aTileRect;
          attribute float aKeyAlpha;
          attribute float aKeyGlow;
          varying float vKeyAlpha;
          varying float vKeyGlow;`,
        )
        .replace(
          "#include <uv_vertex>",
          `#include <uv_vertex>
          #ifdef USE_MAP
            vMapUv = aTileRect.xy + vMapUv * aTileRect.zw;
          #endif
          #ifdef USE_EMISSIVEMAP
            vEmissiveMapUv = aTileRect.xy + vEmissiveMapUv * aTileRect.zw;
          #endif
          vKeyAlpha = aKeyAlpha;
          vKeyGlow = aKeyGlow;`,
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
          uniform sampler2D uMapDark;
          uniform sampler2D uEmissiveDark;
          uniform float uThemeMix;
          varying float vKeyAlpha;
          varying float vKeyGlow;`,
        )
        .replace(
          "#include <map_fragment>",
          `#ifdef USE_MAP
            vec4 sampledLight = texture2D( map, vMapUv );
            vec4 sampledDark = texture2D( uMapDark, vMapUv );
            vec4 sampledDiffuseColor = mix( sampledLight, sampledDark, uThemeMix );
            diffuseColor *= sampledDiffuseColor;
          #endif`,
        )
        .replace(
          "#include <alphamap_fragment>",
          `#include <alphamap_fragment>
          diffuseColor.a *= vKeyAlpha;
          if (diffuseColor.a < 0.015) discard;`,
        )
        .replace(
          "#include <emissivemap_fragment>",
          `#ifdef USE_EMISSIVEMAP
            vec4 emLight = texture2D( emissiveMap, vEmissiveMapUv );
            vec4 emDark = texture2D( uEmissiveDark, vEmissiveMapUv );
            vec4 emissiveColor = mix( emLight, emDark, uThemeMix );
            totalEmissiveRadiance *= emissiveColor.rgb;
          #endif
          totalEmissiveRadiance *= vKeyGlow * vKeyAlpha;`,
        );
    };

    mat.customProgramCacheKey = () => "keyboard-instanced-keycap-v2";
    return mat;
  }, [atlases]);

  // Dedicated P and K materials with GPU-blended light/dark atlas textures for seamless theme lerping
  const createHeroPKMaterial = useCallback(
    (letter: "P" | "K", themeUniform: { value: number }) => {
      const rect = atlases.light.tileRects.get(letter) ?? [0, 0, 1 / 8, 1 / 8];

      const mapClone = atlases.light.mapTexture.clone();
      mapClone.repeat.set(rect[2], rect[3]);
      mapClone.offset.set(rect[0], rect[1]);
      mapClone.needsUpdate = true;

      const emClone = atlases.light.emissiveTexture.clone();
      emClone.repeat.set(rect[2], rect[3]);
      emClone.offset.set(rect[0], rect[1]);
      emClone.needsUpdate = true;

      const mapDarkClone = atlases.dark.mapTexture.clone();
      mapDarkClone.repeat.set(rect[2], rect[3]);
      mapDarkClone.offset.set(rect[0], rect[1]);
      mapDarkClone.needsUpdate = true;

      const emDarkClone = atlases.dark.emissiveTexture.clone();
      emDarkClone.repeat.set(rect[2], rect[3]);
      emDarkClone.offset.set(rect[0], rect[1]);
      emDarkClone.needsUpdate = true;

      const material = new THREE.MeshStandardMaterial({
        map: mapClone,
        emissiveMap: emClone,
        emissive: new THREE.Color("#FFFFFF"),
        emissiveIntensity: THREE.MathUtils.lerp(0.06, 0.45, themeUniform.value),
        roughness: 0.6,
        metalness: 0.06,
      });

      material.onBeforeCompile = (shader) => {
        shader.uniforms.uMapDark = { value: mapDarkClone };
        shader.uniforms.uEmissiveDark = { value: emDarkClone };
        shader.uniforms.uThemeMix = themeUniform;

        shader.fragmentShader = shader.fragmentShader
          .replace(
            "#include <common>",
            `#include <common>
            uniform sampler2D uMapDark;
            uniform sampler2D uEmissiveDark;
            uniform float uThemeMix;`,
          )
          .replace(
            "#include <map_fragment>",
            `#ifdef USE_MAP
              vec4 sampledLight = texture2D( map, vMapUv );
              vec4 sampledDark = texture2D( uMapDark, vMapUv );
              vec4 sampledDiffuseColor = mix( sampledLight, sampledDark, uThemeMix );
              diffuseColor *= sampledDiffuseColor;
            #endif`,
          )
          .replace(
            "#include <emissivemap_fragment>",
            `#ifdef USE_EMISSIVEMAP
              vec4 emLight = texture2D( emissiveMap, vEmissiveMapUv );
              vec4 emDark = texture2D( uEmissiveDark, vEmissiveMapUv );
              vec4 emissiveColor = mix( emLight, emDark, uThemeMix );
              totalEmissiveRadiance *= emissiveColor.rgb;
            #endif`,
          );
      };

      material.customProgramCacheKey = () => `keyboard-hero-pk-v2-${letter}`;

      return {
        material,
        textures: [mapClone, emClone, mapDarkClone, emDarkClone],
      };
    },
    [atlases],
  );

  const heroPMaterialBundle = useMemo(
    () => createHeroPKMaterial("P", heroPThemeUniformRef.current),
    [createHeroPKMaterial],
  );
  const heroKMaterialBundle = useMemo(
    () => createHeroPKMaterial("K", heroKThemeUniformRef.current),
    [createHeroPKMaterial],
  );

  // Matte navy keyboard base, dark switch plate, recessed slots, blue underglow (dark) & contact shadows (light)
  const baseMaterials = useMemo(() => {
    const tray = new THREE.MeshStandardMaterial({
      color: new THREE.Color(BASE_NAVY_HEX),
      roughness: 0.72,
      metalness: 0.16,
      transparent: true,
      opacity: 1,
    });
    const plate = new THREE.MeshStandardMaterial({
      color: new THREE.Color(PLATE_NAVY_HEX),
      roughness: 0.78,
      metalness: 0.12,
      transparent: true,
      opacity: 1,
    });
    const socket = new THREE.MeshStandardMaterial({
      map: slotTexture,
      color: new THREE.Color("#FFFFFF"),
      roughness: 0.86,
      metalness: 0.04,
      transparent: true,
      opacity: 1,
    });
    const underglow = new THREE.MeshStandardMaterial({
      color: new THREE.Color(ACCENT_BLUE_HEX),
      emissive: new THREE.Color(ACCENT_BLUE_HEX),
      emissiveIntensity: 0.95,
      roughness: 0.45,
      metalness: 0.05,
      transparent: true,
      opacity: 0.28,
    });
    const floorGlow = new THREE.MeshBasicMaterial({
      map: underglowTexture,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const contactShadowBase = new THREE.MeshBasicMaterial({
      map: contactShadowTexture,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
    });
    const contactShadowP = new THREE.MeshBasicMaterial({
      map: contactShadowTexture,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const contactShadowK = new THREE.MeshBasicMaterial({
      map: contactShadowTexture,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const glowP = new THREE.MeshBasicMaterial({
      map: underglowTexture,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const glowK = new THREE.MeshBasicMaterial({
      map: underglowTexture,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const stem = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#1E3A8A"),
      roughness: 0.65,
      metalness: 0.12,
      transparent: true,
      opacity: 1,
    });
    return {
      tray,
      plate,
      socket,
      underglow,
      floorGlow,
      contactShadowBase,
      contactShadowP,
      contactShadowK,
      glowP,
      glowK,
      stem,
    };
  }, [slotTexture, contactShadowTexture, underglowTexture]);

  useEffect(() => {
    return () => {
      instancedKeyMaterial.dispose();
      heroPMaterialBundle.material.dispose();
      heroPMaterialBundle.textures.forEach((t) => t.dispose());
      heroKMaterialBundle.material.dispose();
      heroKMaterialBundle.textures.forEach((t) => t.dispose());
      baseMaterials.tray.dispose();
      baseMaterials.plate.dispose();
      baseMaterials.socket.dispose();
      baseMaterials.underglow.dispose();
      baseMaterials.floorGlow.dispose();
      baseMaterials.contactShadowBase.dispose();
      baseMaterials.contactShadowP.dispose();
      baseMaterials.contactShadowK.dispose();
      baseMaterials.glowP.dispose();
      baseMaterials.glowK.dispose();
      baseMaterials.stem.dispose();
    };
  }, [instancedKeyMaterial, heroPMaterialBundle, heroKMaterialBundle, baseMaterials]);

  // Compute responsive keyboard & final PK transforms across PC, mobile desktop-site (~980px), and mobile viewports
  const framing = useMemo(() => {
    const aspect = viewport.width / Math.max(0.1, viewport.height);
    if (isCompactViewport || aspect < 0.78) {
      const boardScale = THREE.MathUtils.clamp((viewport.width * 0.82) / (layout.boardWidth + 1.0), 0.2, 0.5);
      const boardX = 0;
      const boardY = viewport.height * 0.22;
      const targetX = 0;
      const targetY = viewport.height * 0.235;
      const pkScale = THREE.MathUtils.clamp(viewport.width * 0.145, 0.7, 1.12);
      return { boardScale, boardX, boardY, targetX, targetY, pkScale };
    }

    const isNarrowDesktop = viewport.width < 10.6;
    const boardScale = THREE.MathUtils.clamp(
      (viewport.width * (isNarrowDesktop ? 0.44 : 0.47)) / (layout.boardWidth + 1.1),
      0.2,
      0.5,
    );
    const boardX = viewport.width * (isNarrowDesktop ? 0.225 : 0.21);
    const boardY = -0.18;
    const targetX = boardX;
    const targetY = 0.08;
    const pkScale = THREE.MathUtils.clamp(viewport.width * 0.095, 0.78, 1.52);
    return { boardScale, boardX, boardY, targetX, targetY, pkScale };
  }, [isCompactViewport, viewport.width, viewport.height, layout.boardWidth]);

  // Refs for scene objects & GSAP state
  const boardGroupRef = useRef<THREE.Group | null>(null);
  const keysInstancedRef = useRef<THREE.InstancedMesh | null>(null);
  const socketsInstancedRef = useRef<THREE.InstancedMesh | null>(null);
  const keyPRef = useRef<THREE.Group | null>(null);
  const keyKRef = useRef<THREE.Group | null>(null);
  const keyPInnerRef = useRef<THREE.Group | null>(null);
  const keyKInnerRef = useRef<THREE.Group | null>(null);
  const stemPRef = useRef<THREE.Mesh | null>(null);
  const stemKRef = useRef<THREE.Mesh | null>(null);
  const pkInteractiveGroupRef = useRef<THREE.Group | null>(null);
  const underglowLightRef = useRef<THREE.PointLight | null>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight | null>(null);
  const ambientLightRef = useRef<THREE.AmbientLight | null>(null);
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);
  const fillLightRef = useRef<THREE.DirectionalLight | null>(null);
  const rimLightRef = useRef<THREE.DirectionalLight | null>(null);
  const floorGlowMeshRef = useRef<THREE.Mesh | null>(null);
  const pkShadowGroupRef = useRef<THREE.Group | null>(null);

  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const hasStartedIntroRef = useRef(false);
  const keyHoverRef = useRef<{ P: boolean; K: boolean }>({ P: false, K: false });
  const keyHoverValRef = useRef<{ P: number; K: number }>({ P: 0, K: 0 });
  const keyPressStartRef = useRef<{ P: number | null; K: number | null }>({ P: null, K: null });
  const modeRef = useRef<"playing" | "settled">(
    reducedMotion || skipInitialIntro ? "settled" : "playing",
  );
  const idleDriftRef = useRef(0);
  const parallaxRef = useRef({ x: 0, y: 0 });
  const baseOpacityRef = useRef({ tray: 1, underglow: 1, yOffset: 0, pkShadow: 0 });

  // Per-instance key animation state & buffers
  const instAnimStatesRef = useRef<KeyAnimState[]>([]);
  const pkAnimRef = useRef<{ P: PKAnimState; K: PKAnimState }>({
    P: { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, scale: 1, glow: 1, stemAlpha: 1 },
    K: { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, scale: 1, glow: 1, stemAlpha: 1 },
  });

  // Ensure instanced attribute buffers match current otherKeys count
  const instBuffers = useMemo(() => {
    const count = layout.otherKeys.length;
    const tileArray = new Float32Array(count * 4);
    const alphaArray = new Float32Array(count);
    const glowArray = new Float32Array(count);

    layout.otherKeys.forEach((key, idx) => {
      const rect = atlas.tileRects.get(key.label) ?? [0, 0, 1 / 8, 1 / 8];
      tileArray[idx * 4] = rect[0];
      tileArray[idx * 4 + 1] = rect[1];
      tileArray[idx * 4 + 2] = rect[2];
      tileArray[idx * 4 + 3] = rect[3];
      alphaArray[idx] = 1;
      glowArray[idx] = 1;
    });

    return {
      tileAttr: new THREE.InstancedBufferAttribute(tileArray, 4),
      alphaAttr: new THREE.InstancedBufferAttribute(alphaArray, 1),
      glowAttr: new THREE.InstancedBufferAttribute(glowArray, 1),
    };
  }, [layout.otherKeys, atlas.tileRects]);

  // Attach instanced attributes & set static socket matrices
  useEffect(() => {
    const mesh = keysInstancedRef.current;
    if (mesh) {
      mesh.geometry.setAttribute("aTileRect", instBuffers.tileAttr);
      mesh.geometry.setAttribute("aKeyAlpha", instBuffers.alphaAttr);
      mesh.geometry.setAttribute("aKeyGlow", instBuffers.glowAttr);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    }

    const sockets = socketsInstancedRef.current;
    if (sockets) {
      layout.keys.forEach((key, idx) => {
        _dummy.position.set(key.x, -0.02, key.z);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.set(Math.min(key.widthU, 1.6), 1, 1);
        _dummy.updateMatrix();
        sockets.setMatrixAt(idx, _dummy.matrix);
      });
      sockets.instanceMatrix.needsUpdate = true;
    }
  }, [instBuffers, layout.keys]);

  // Helper computing exact world transforms of P and K when seated in keyboard
  const getPKBoardStartTransform = useCallback(
    (spec: { x: number; z: number }) => {
      _boardPosVec.set(framing.boardX, framing.boardY, 0);
      _boardQuat.setFromEuler(BOARD_ROTATION);
      _boardScaleVec.setScalar(framing.boardScale);
      _mat4.compose(_boardPosVec, _boardQuat, _boardScaleVec);

      _vec.set(spec.x, 0, spec.z).applyMatrix4(_mat4);
      const liftDir = new THREE.Vector3(0, 1, 0).applyQuaternion(_boardQuat).normalize();
      return {
        x: _vec.x,
        y: _vec.y,
        z: _vec.z,
        rx: BOARD_ROTATION.x,
        ry: BOARD_ROTATION.y,
        rz: BOARD_ROTATION.z,
        scale: framing.boardScale,
        liftDir,
      };
    },
    [framing.boardX, framing.boardY, framing.boardScale],
  );

  const getPKSettledTransform = useCallback(
    (letter: "P" | "K") => {
      const gap = framing.pkScale * 0.62;
      return {
        x: framing.targetX + (letter === "P" ? -gap : gap),
        y: framing.targetY,
        z: 1.55,
        rx: PK_CAMERA_ROTATION.x,
        ry: PK_CAMERA_ROTATION.y + (letter === "P" ? 0.06 : -0.06),
        rz: PK_CAMERA_ROTATION.z,
        scale: framing.pkScale,
      };
    },
    [framing.targetX, framing.targetY, framing.pkScale],
  );

  const syncVisualBuffers = useCallback(() => {
    const keysMesh = keysInstancedRef.current;
    const states = instAnimStatesRef.current;

    if (keysMesh && states.length === layout.otherKeys.length) {
      for (let i = 0; i < layout.otherKeys.length; i += 1) {
        const key = layout.otherKeys[i];
        const st = states[i];

        _dummy.position.set(
          key.x + st.driftX,
          st.liftY + st.driftY,
          key.z + st.driftZ,
        );
        _dummy.rotation.set(st.rotX, st.rotY, st.rotZ);
        _dummy.scale.set(
          key.widthU * st.scale,
          st.scale,
          st.scale,
        );
        _dummy.updateMatrix();
        keysMesh.setMatrixAt(i, _dummy.matrix);

        instBuffers.alphaAttr.setX(i, st.alpha);
        instBuffers.glowAttr.setX(i, st.glow);
      }
      keysMesh.instanceMatrix.needsUpdate = true;
      instBuffers.alphaAttr.needsUpdate = true;
      instBuffers.glowAttr.needsUpdate = true;
    }

    // Apply smooth theme lerp (0 = light, 1 = dark) to lights, materials, shadows & glow
    const t = themeMixRef.current;
    instancedThemeUniformRef.current.value = t;
    heroPThemeUniformRef.current.value = t;
    heroKThemeUniformRef.current.value = t;

    scene.environmentIntensity = THREE.MathUtils.lerp(0.18, 0.22, t);
    gl.toneMappingExposure = THREE.MathUtils.lerp(1.06, 1.04, t);

    if (hemiLightRef.current) {
      hemiLightRef.current.color.lerpColors(LIGHT_THEME_COLORS.hemiSky, DARK_THEME_COLORS.hemiSky, t);
      hemiLightRef.current.groundColor.lerpColors(
        LIGHT_THEME_COLORS.hemiGround,
        DARK_THEME_COLORS.hemiGround,
        t,
      );
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(0.96, 0.86, t);
    }
    if (ambientLightRef.current) {
      ambientLightRef.current.color.lerpColors(LIGHT_THEME_COLORS.ambient, DARK_THEME_COLORS.ambient, t);
      ambientLightRef.current.intensity = THREE.MathUtils.lerp(0.48, 0.42, t);
    }
    if (keyLightRef.current) {
      keyLightRef.current.color.lerpColors(LIGHT_THEME_COLORS.keyLight, DARK_THEME_COLORS.keyLight, t);
      keyLightRef.current.intensity = THREE.MathUtils.lerp(1.48, 1.46, t);
    }
    if (fillLightRef.current) {
      fillLightRef.current.color.lerpColors(LIGHT_THEME_COLORS.fillLight, DARK_THEME_COLORS.fillLight, t);
      fillLightRef.current.intensity = THREE.MathUtils.lerp(0.62, 0.54, t);
    }
    if (rimLightRef.current) {
      rimLightRef.current.color.lerpColors(LIGHT_THEME_COLORS.rimLight, DARK_THEME_COLORS.rimLight, t);
      rimLightRef.current.intensity = THREE.MathUtils.lerp(0.58, 0.72, t);
    }

    const baseOp = baseOpacityRef.current.tray;
    baseMaterials.tray.opacity = baseOp;
    baseMaterials.plate.opacity = baseOp;
    baseMaterials.socket.opacity = baseOp;

    // Soft dark drop shadow under keys in both themes; dark mode smoothly fades in subtle <= 0.12 blue glow
    baseMaterials.underglow.visible = false;
    baseMaterials.underglow.opacity = 0;

    const floorGlowOpacity = baseOpacityRef.current.underglow * 0.85 * t;
    baseMaterials.floorGlow.visible = floorGlowOpacity > 0.002;
    baseMaterials.floorGlow.opacity = floorGlowOpacity;

    baseMaterials.contactShadowBase.visible = true;
    baseMaterials.contactShadowBase.color.lerpColors(
      LIGHT_THEME_COLORS.shadowTint,
      DARK_THEME_COLORS.shadowTint,
      t,
    );
    baseMaterials.contactShadowBase.opacity = baseOp * THREE.MathUtils.lerp(0.25, 0.58, t);

    baseMaterials.contactShadowP.visible = true;
    baseMaterials.contactShadowK.visible = true;
    baseMaterials.contactShadowP.color.lerpColors(
      LIGHT_THEME_COLORS.shadowTint,
      DARK_THEME_COLORS.shadowTint,
      t,
    );
    baseMaterials.contactShadowK.color.lerpColors(
      LIGHT_THEME_COLORS.shadowTint,
      DARK_THEME_COLORS.shadowTint,
      t,
    );
    const pkShadowAlpha = baseOpacityRef.current.pkShadow * THREE.MathUtils.lerp(0.25, 0.72, t);
    baseMaterials.contactShadowP.opacity = pkShadowAlpha;
    baseMaterials.contactShadowK.opacity = pkShadowAlpha;

    const pkGlowFloorAlpha = baseOpacityRef.current.pkShadow * t;
    baseMaterials.glowP.visible = pkGlowFloorAlpha > 0.002;
    baseMaterials.glowK.visible = pkGlowFloorAlpha > 0.002;
    baseMaterials.glowP.opacity = pkGlowFloorAlpha;
    baseMaterials.glowK.opacity = pkGlowFloorAlpha;

    instancedKeyMaterial.emissiveIntensity = THREE.MathUtils.lerp(0.06, 0.25, t);

    if (boardGroupRef.current) {
      boardGroupRef.current.visible = baseOp > 0.004 || modeRef.current === "playing";
      boardGroupRef.current.position.set(
        framing.boardX,
        framing.boardY + baseOpacityRef.current.yOffset,
        0,
      );
    }

    if (underglowLightRef.current) {
      underglowLightRef.current.intensity = t * 0.18 * baseOpacityRef.current.underglow;
    }

    // Update Hero P & K transforms
    const pkP = pkAnimRef.current.P;
    const pkK = pkAnimRef.current.K;

    if (keyPRef.current) {
      keyPRef.current.position.set(pkP.x, pkP.y, pkP.z);
      keyPRef.current.rotation.set(pkP.rx, pkP.ry, pkP.rz);
      keyPRef.current.scale.setScalar(pkP.scale);
    }
    if (keyKRef.current) {
      keyKRef.current.position.set(pkK.x, pkK.y, pkK.z);
      keyKRef.current.rotation.set(pkK.rx, pkK.ry, pkK.rz);
      keyKRef.current.scale.setScalar(pkK.scale);
    }
    if (stemPRef.current) {
      stemPRef.current.visible = pkP.stemAlpha > 0.02;
    }
    if (stemKRef.current) {
      stemKRef.current.visible = pkK.stemAlpha > 0.02;
    }

    // Keep P & K key face and white pixel letters crisp with NO glow in both themes
    const pkGlowMultiplier = THREE.MathUtils.lerp(0.06, 0.45, t);
    heroPMaterialBundle.material.emissiveIntensity = pkP.glow * pkGlowMultiplier;
    heroKMaterialBundle.material.emissiveIntensity = pkK.glow * pkGlowMultiplier;
  }, [
    gl,
    scene,
    layout.otherKeys,
    instBuffers,
    instancedKeyMaterial,
    baseMaterials,
    framing.boardX,
    framing.boardY,
    heroPMaterialBundle.material,
    heroKMaterialBundle.material,
  ]);

  // Immediately snap to settled final "PK" hero state
  const snapToSettled = useCallback(
    (notifyComplete = true) => {
      timelineRef.current?.kill();
      timelineRef.current = null;

      instAnimStatesRef.current = layout.otherKeys.map(() => ({
        liftY: 0,
        driftX: 0,
        driftY: 3.4,
        driftZ: 0,
        rotX: 0,
        rotY: 0,
        rotZ: 0,
        scale: 0.82,
        alpha: 0,
        glow: 0,
      }));

      baseOpacityRef.current = { tray: 0, underglow: 0, yOffset: -0.22, pkShadow: 1 };

      const targetP = getPKSettledTransform("P");
      const targetK = getPKSettledTransform("K");
      pkAnimRef.current.P = {
        ...targetP,
        glow: 1.15,
        stemAlpha: 0,
      };
      pkAnimRef.current.K = {
        ...targetK,
        glow: 1.15,
        stemAlpha: 0,
      };

      modeRef.current = "settled";
      if (keysInstancedRef.current) {
        keysInstancedRef.current.visible = false;
      }
      if (boardGroupRef.current) {
        boardGroupRef.current.visible = false;
      }

      syncVisualBuffers();
      onAnimationStateChange(false);
      onHeroReveal();
      if (notifyComplete) {
        onIntroComplete();
      }
    },
    [
      layout.otherKeys,
      getPKSettledTransform,
      syncVisualBuffers,
      onAnimationStateChange,
      onHeroReveal,
      onIntroComplete,
    ],
  );

  // Seat full 60-key QWERTY board in Frame 0 pose so WebGL is ready before loader clears
  const prepareFullKeyboardPose = useCallback(() => {
    modeRef.current = "playing";
    if (keysInstancedRef.current) {
      keysInstancedRef.current.visible = true;
    }
    if (boardGroupRef.current) {
      boardGroupRef.current.visible = true;
    }

    instAnimStatesRef.current = layout.otherKeys.map(() => ({
      liftY: 0,
      driftX: 0,
      driftY: 0,
      driftZ: 0,
      rotX: 0,
      rotY: 0,
      rotZ: 0,
      scale: 1,
      alpha: 1,
      glow: 1,
    }));

    baseOpacityRef.current = { tray: 1, underglow: 1, yOffset: 0, pkShadow: 0 };

    const startP = getPKBoardStartTransform(layout.heroKeys.P);
    const startK = getPKBoardStartTransform(layout.heroKeys.K);

    pkAnimRef.current.P = {
      x: startP.x,
      y: startP.y,
      z: startP.z,
      rx: startP.rx,
      ry: startP.ry,
      rz: startP.rz,
      scale: startP.scale,
      glow: 1.05,
      stemAlpha: 1,
    };
    pkAnimRef.current.K = {
      x: startK.x,
      y: startK.y,
      z: startK.z,
      rx: startK.rx,
      ry: startK.ry,
      rz: startK.rz,
      scale: startK.scale,
      glow: 1.05,
      stemAlpha: 1,
    };

    if (pkInteractiveGroupRef.current) {
      pkInteractiveGroupRef.current.position.set(0, 0, 0);
      pkInteractiveGroupRef.current.rotation.set(0, 0, 0);
    }

    syncVisualBuffers();
  }, [
    layout.otherKeys,
    layout.heroKeys.P,
    layout.heroKeys.K,
    getPKBoardStartTransform,
    syncVisualBuffers,
  ]);

  // Build & play the ~5s GSAP Keyboard Unplug Timeline
  const startUnplugSequence = useCallback(
    (seedOffset = 1) => {
      timelineRef.current?.kill();
      timelineRef.current = null;

      if (reducedMotion) {
        snapToSettled(true);
        return;
      }

      onAnimationStateChange(true);
      prepareFullKeyboardPose();

      const startP = getPKBoardStartTransform(layout.heroKeys.P);
      const startK = getPKBoardStartTransform(layout.heroKeys.K);
      const endP = getPKSettledTransform("P");
      const endK = getPKSettledTransform("K");

      const order = shuffledIndices(layout.otherKeys.length, 4207 + seedOffset * 97);
      const rng = mulberry32(8191 + seedOffset * 31);
      const tl = gsap.timeline({
        onUpdate: syncVisualBuffers,
        onComplete: () => {
          modeRef.current = "settled";
          if (keysInstancedRef.current) {
            keysInstancedRef.current.visible = false;
          }
          if (boardGroupRef.current) {
            boardGroupRef.current.visible = false;
          }
          onAnimationStateChange(false);
          onIntroComplete();
        },
      });

      // Stage 1: Full keyboard visible briefly (0.00 -> 0.34s)
      // Stage 2: Unplug all non-PK keys in staggered accelerating random order (0.34 -> 2.95s)
      const count = order.length;
      order.forEach((keyIndex, seqIndex) => {
        const u = seqIndex / Math.max(1, count - 1);
        // Accelerating stagger: slightly wider gaps at start, tighter toward end
        const startAt = 0.34 + 2.02 * (1 - Math.pow(1 - u, 1.38));
        const st = instAnimStatesRef.current[keyIndex];

        const targetDriftY = 2.6 + rng() * 1.45;
        const targetDriftX = (rng() - 0.5) * 0.85;
        const targetDriftZ = (rng() - 0.5) * 0.65;
        const rx = (rng() - 0.5) * 0.72;
        const ry = (rng() - 0.5) * 0.68;
        const rz = (rng() - 0.5) * 0.64;

        // Small press-up unplug lift with tiny overshoot
        tl.to(
          st,
          {
            liftY: 0.36,
            glow: 1.55,
            duration: 0.14,
            ease: "back.out(2.35)",
          },
          startAt,
        );

        // Slow upward drift with gentle rotation & smooth fade out (never falling)
        tl.to(
          st,
          {
            driftY: targetDriftY,
            driftX: targetDriftX,
            driftZ: targetDriftZ,
            rotX: rx,
            rotY: ry,
            rotZ: rz,
            scale: 0.85,
            glow: 0.25,
            duration: 0.68,
            ease: "power1.out",
          },
          startAt + 0.1,
        );

        tl.to(
          st,
          {
            alpha: 0,
            duration: 0.42,
            ease: "power2.in",
          },
          startAt + 0.34,
        );
      });

      // Stage 3: Fade out keyboard base, switch plate & underglow (2.55 -> 3.25s)
      tl.to(
        baseOpacityRef.current,
        {
          tray: 0,
          underglow: 0,
          yOffset: -0.22,
          duration: 0.7,
          ease: "power2.inOut",
        },
        2.55,
      );

      // Stage 4: Lift P & K, glide to center-right side-by-side, rotate to face camera, pulse glow
      const pMidX = startP.x + startP.liftDir.x * 0.65;
      const pMidY = startP.y + startP.liftDir.y * 0.65;
      const pMidZ = startP.z + startP.liftDir.z * 0.65;

      const kMidX = startK.x + startK.liftDir.x * 0.65;
      const kMidY = startK.y + startK.liftDir.y * 0.65;
      const kMidZ = startK.z + startK.liftDir.z * 0.65;

      // Lift off sockets
      tl.to(
        pkAnimRef.current.P,
        {
          x: pMidX,
          y: pMidY,
          z: pMidZ,
          glow: 1.6,
          duration: 0.28,
          ease: "back.out(2.0)",
        },
        3.02,
      );
      tl.to(
        pkAnimRef.current.K,
        {
          x: kMidX,
          y: kMidY,
          z: kMidZ,
          glow: 1.6,
          duration: 0.28,
          ease: "back.out(2.0)",
        },
        3.08,
      );

      // Glide to hero showcase side-by-side & face camera
      tl.to(
        pkAnimRef.current.P,
        {
          x: endP.x,
          y: endP.y,
          z: endP.z,
          rx: endP.rx,
          ry: endP.ry,
          rz: endP.rz,
          scale: endP.scale,
          stemAlpha: 0,
          duration: 0.92,
          ease: "power3.inOut",
        },
        3.26,
      );
      tl.to(
        pkAnimRef.current.K,
        {
          x: endK.x,
          y: endK.y,
          z: endK.z,
          rx: endK.rx,
          ry: endK.ry,
          rz: endK.rz,
          scale: endK.scale,
          stemAlpha: 0,
          duration: 0.92,
          ease: "power3.inOut",
        },
        3.32,
      );

      // Fade in Light-theme blurred PK contact shadows as keys land
      tl.to(
        baseOpacityRef.current,
        {
          pkShadow: 1,
          duration: 0.65,
          ease: "power2.out",
        },
        3.55,
      );

      // Single lime emissive glow pulse once PK settles (kept subtle in dark theme, zero halo in light theme)
      tl.to(
        [pkAnimRef.current.P, pkAnimRef.current.K],
        {
          glow: 2.35,
          duration: 0.34,
          ease: "power2.out",
        },
        4.22,
      );
      tl.to(
        [pkAnimRef.current.P, pkAnimRef.current.K],
        {
          glow: 1.18,
          duration: 0.56,
          ease: "power2.inOut",
        },
        4.56,
      );

      // Stage 5: Trigger Hero copy reveal smoothly as PK lands
      tl.call(
        () => {
          onHeroReveal();
        },
        undefined,
        3.75,
      );

      timelineRef.current = tl;
    },
    [
      prepareFullKeyboardPose,
      reducedMotion,
      snapToSettled,
      layout.otherKeys.length,
      layout.heroKeys.P,
      layout.heroKeys.K,
      getPKBoardStartTransform,
      getPKSettledTransform,
      syncVisualBuffers,
      onAnimationStateChange,
      onHeroReveal,
      onIntroComplete,
    ],
  );

  // Clean up any active GSAP timeline only on unmount
  useEffect(() => {
    return () => {
      timelineRef.current?.kill();
      timelineRef.current = null;
    };
  }, []);

  // Pre-warm Frame 0 behind LoadingScreen, then start unplug sequence once loader clears
  useEffect(() => {
    if (reducedMotion || skipInitialIntro) {
      snapToSettled(false);
      return;
    }

    if (!introGateOpen) {
      prepareFullKeyboardPose();
      return;
    }

    if (!hasStartedIntroRef.current) {
      hasStartedIntroRef.current = true;
      startUnplugSequence(1);
    }
  }, [
    reducedMotion,
    skipInitialIntro,
    introGateOpen,
    prepareFullKeyboardPose,
    snapToSettled,
    startUnplugSequence,
  ]);

  // Keep settled PK centered on right side across responsive viewport resizes
  useEffect(() => {
    if (modeRef.current !== "settled") return;
    const targetP = getPKSettledTransform("P");
    const targetK = getPKSettledTransform("K");
    pkAnimRef.current.P = { ...pkAnimRef.current.P, ...targetP };
    pkAnimRef.current.K = { ...pkAnimRef.current.K, ...targetK };
    syncVisualBuffers();
  }, [getPKSettledTransform, syncVisualBuffers]);

  // Skip button signal
  const lastSkipRef = useRef(skipSignal);
  useEffect(() => {
    if (skipSignal !== lastSkipRef.current) {
      lastSkipRef.current = skipSignal;
      hasStartedIntroRef.current = true;
      snapToSettled(true);
    }
  }, [skipSignal, snapToSettled]);

  // Replay signal (clicking settled PK or replay trigger)
  const lastReplayRef = useRef(replaySignal);
  useEffect(() => {
    if (replaySignal !== lastReplayRef.current) {
      lastReplayRef.current = replaySignal;
      if (!reducedMotion) {
        startUnplugSequence(replaySignal + 2);
      }
    }
  }, [replaySignal, reducedMotion, startUnplugSequence]);

  // Smoothly lerp 3D materials, rim light, shadows & glow over 500ms on theme toggle
  useEffect(() => {
    const target = theme === "dark" ? 1 : 0;
    if (prevThemeRef.current === theme) {
      themeMixRef.current = target;
      themeAnimRef.current = null;
      syncVisualBuffers();
      return;
    }
    prevThemeRef.current = theme;

    if (reducedMotion) {
      themeMixRef.current = target;
      themeAnimRef.current = null;
      syncVisualBuffers();
      return;
    }

    themeAnimRef.current = {
      from: themeMixRef.current,
      to: target,
      start: performance.now(),
    };
  }, [theme, reducedMotion, syncVisualBuffers]);

  // Disable bloom in both themes so dark mode is a crisp mirror of light mode (no neon glow)
  const bloomEnabled = false;
  const composerBundleRef = useRef<{
    composer: EffectComposer;
    bloomPass: UnrealBloomPass;
    outputPass: OutputPass;
    renderTarget: THREE.WebGLRenderTarget;
  } | null>(null);

  useEffect(() => {
    if (!bloomEnabled) {
      return undefined;
    }

    const dpr = Math.min(2, gl.getPixelRatio() || 1);
    const renderTarget = new THREE.WebGLRenderTarget(
      Math.max(1, Math.floor(size.width * dpr)),
      Math.max(1, Math.floor(size.height * dpr)),
      {
        type: THREE.HalfFloatType,
        samples: 0,
      },
    );

    const composer = new EffectComposer(gl, renderTarget);
    composer.setPixelRatio(dpr);
    composer.setSize(size.width, size.height);

    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(size.width, size.height),
      0.3, // low bloom intensity (~0.3)
      0.28, // tight subtle radius
      0.88, // high threshold so only selective lime rim highlights bloom subtly
    );
    const outputPass = new OutputPass();

    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(outputPass);

    composerBundleRef.current = {
      composer,
      bloomPass,
      outputPass,
      renderTarget,
    };

    return () => {
      composer.dispose();
      bloomPass.dispose();
      outputPass.dispose();
      renderTarget.dispose();
      composerBundleRef.current = null;
    };
  }, [bloomEnabled, gl, scene, camera]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const bundle = composerBundleRef.current;
    if (!bundle) return;
    const dpr = Math.min(2, gl.getPixelRatio() || 1);
    bundle.composer.setPixelRatio(dpr);
    bundle.composer.setSize(size.width, size.height);
    bundle.bloomPass.resolution.set(size.width, size.height);
  }, [size.width, size.height, gl]);

  // Frame loop: smooth 500ms theme lerp + gentle idle float + mouse parallax on settled PK + composer render
  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);

    const themeAnim = themeAnimRef.current;
    if (themeAnim) {
      const elapsed = performance.now() - themeAnim.start;
      const linearT = THREE.MathUtils.clamp(elapsed / THEME_TRANSITION_MS, 0, 1);
      const easedT = solveCubicBezierY(linearT);
      themeMixRef.current = THREE.MathUtils.lerp(themeAnim.from, themeAnim.to, easedT);
      syncVisualBuffers();
      if (linearT >= 1) {
        themeMixRef.current = themeAnim.to;
        themeAnimRef.current = null;
        syncVisualBuffers();
      }
    }

    if (modeRef.current === "settled" && pkInteractiveGroupRef.current) {
      if (!reducedMotion) {
        idleDriftRef.current += dt;
        const floatY = Math.sin(idleDriftRef.current * 1.45) * 0.075;
        const idleRotY = Math.sin(idleDriftRef.current * 0.72) * 0.035;

        const targetPx = pointerRef.current.x * 0.16;
        const targetPy = pointerRef.current.y * 0.11;
        parallaxRef.current.x = THREE.MathUtils.lerp(parallaxRef.current.x, targetPx, 1 - Math.exp(-5 * dt));
        parallaxRef.current.y = THREE.MathUtils.lerp(parallaxRef.current.y, targetPy, 1 - Math.exp(-5 * dt));

        pkInteractiveGroupRef.current.position.set(
          parallaxRef.current.x * 0.22,
          floatY + parallaxRef.current.y * 0.18,
          0,
        );
        pkInteractiveGroupRef.current.rotation.set(
          -parallaxRef.current.y * 0.28,
          idleRotY + parallaxRef.current.x * 0.34,
          0,
        );

        if (pkShadowGroupRef.current) {
          const shadowDrift = 1 - themeMixRef.current;
          const shadowScale = 1 - Math.sin(idleDriftRef.current * 1.45) * 0.03 * shadowDrift;
          pkShadowGroupRef.current.position.set(parallaxRef.current.x * 0.16 * shadowDrift, 0, 0);
          pkShadowGroupRef.current.scale.set(shadowScale, 1, shadowScale);
        }

        // Independent per-key hover tilt/lift & click press-spring animation (0.34s total)
        const now = performance.now();
        const hoverBlend = 1 - Math.exp(-12 * dt);
        const keyEntries: Array<["P" | "K", THREE.Group | null]> = [
          ["P", keyPInnerRef.current],
          ["K", keyKInnerRef.current],
        ];
        for (const [letter, innerGroup] of keyEntries) {
          if (!innerGroup) continue;
          const targetHover = keyHoverRef.current[letter] ? 1 : 0;
          keyHoverValRef.current[letter] = THREE.MathUtils.lerp(
            keyHoverValRef.current[letter],
            targetHover,
            hoverBlend,
          );
          const hv = keyHoverValRef.current[letter];

          let press = 0;
          const pressStart = keyPressStartRef.current[letter];
          if (pressStart !== null) {
            const elapsed = (now - pressStart) / 1000;
            const downDur = 0.09;
            const upDur = 0.25;
            if (elapsed < downDur) {
              const u = elapsed / downDur;
              press = 1 - Math.pow(1 - u, 2);
            } else if (elapsed < downDur + upDur) {
              const u = (elapsed - downDur) / upDur;
              // Smooth ease-out spring back with a subtle mechanical rebound
              press = Math.pow(1 - u, 2) * Math.cos(u * Math.PI * 1.15);
            } else {
              keyPressStartRef.current[letter] = null;
              press = 0;
            }
          }

          const sign = letter === "P" ? 1 : -1;
          innerGroup.position.set(0, hv * 0.08 - press * 0.22, -press * 0.12);
          innerGroup.rotation.set(-hv * 0.08 + press * 0.06, 0, sign * hv * 0.07);
          innerGroup.scale.setScalar(1 + hv * 0.025 - press * 0.06);
        }
      } else {
        pkInteractiveGroupRef.current.position.set(0, 0, 0);
        pkInteractiveGroupRef.current.rotation.set(0, 0, 0);
        keyPInnerRef.current?.position.set(0, 0, 0);
        keyPInnerRef.current?.rotation.set(0, 0, 0);
        keyPInnerRef.current?.scale.setScalar(1);
        keyKInnerRef.current?.position.set(0, 0, 0);
        keyKInnerRef.current?.rotation.set(0, 0, 0);
        keyKInnerRef.current?.scale.setScalar(1);
        if (pkShadowGroupRef.current) {
          pkShadowGroupRef.current.position.set(0, 0, 0);
          pkShadowGroupRef.current.scale.set(1, 1, 1);
        }
      }
    } else if (modeRef.current !== "settled") {
      keyPInnerRef.current?.position.set(0, 0, 0);
      keyPInnerRef.current?.rotation.set(0, 0, 0);
      keyPInnerRef.current?.scale.setScalar(1);
      keyKInnerRef.current?.position.set(0, 0, 0);
      keyKInnerRef.current?.rotation.set(0, 0, 0);
      keyKInnerRef.current?.scale.setScalar(1);
    }

    if (composerBundleRef.current) {
      composerBundleRef.current.composer.render();
    }
  }, bloomEnabled ? 1 : 0);

  // Independent interactive P / K key press & hover handlers
  const handleKeyClick = useCallback(
    (letter: "P" | "K") => (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      if (modeRef.current === "settled" && !reducedMotion) {
        keyPressStartRef.current[letter] = performance.now();
      }
    },
    [reducedMotion],
  );

  const handleKeyPointerOver = useCallback(
    (letter: "P" | "K") => (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      if (modeRef.current === "settled" && !reducedMotion) {
        keyHoverRef.current[letter] = true;
        document.body.style.cursor = "pointer";
      }
    },
    [reducedMotion],
  );

  const handleKeyPointerOut = useCallback((letter: "P" | "K") => () => {
    keyHoverRef.current[letter] = false;
    if (!keyHoverRef.current.P && !keyHoverRef.current.K) {
      document.body.style.cursor = "";
    }
  }, []);

  useEffect(() => {
    return () => {
      document.body.style.cursor = "";
    };
  }, []);

  const settledP = getPKSettledTransform("P");
  const settledK = getPKSettledTransform("K");

  return (
    <>
      {/* Mirrored soft studio lighting driven by themeMixRef in useFrame so light & dark blend seamlessly */}
      <hemisphereLight ref={hemiLightRef} />
      <ambientLight ref={ambientLightRef} />
      <directionalLight
        ref={keyLightRef}
        position={[4.2, 8.4, 6.2]}
        castShadow={!isSoftwareGl}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      <directionalLight
        ref={fillLightRef}
        position={[-4.8, 2.4, 5.6]}
      />
      <directionalLight
        ref={rimLightRef}
        position={[-6.2, 3.8, -7.0]}
      />

      {/* Underglow light smoothly faded by themeMixRef */}
      <pointLight
        ref={underglowLightRef}
        position={[framing.boardX, framing.boardY - 0.55, 0.3]}
        intensity={0}
        distance={8.5}
        decay={2}
        color={ACCENT_BLUE_HEX}
      />

      {/* Keyboard Deck Group (tray, switch plate, switch sockets, underglow/contact shadow, instanced keycaps) */}
      <group
        ref={boardGroupRef}
        position={[framing.boardX, framing.boardY, 0]}
        rotation={BOARD_ROTATION}
        scale={framing.boardScale}
      >
        {/* Matte Dark Charcoal (#22262A) Slightly Rounded Outer Case */}
        <mesh
          geometry={geometries.baseTray}
          material={baseMaterials.tray}
          position={[0, -0.34, 0]}
          receiveShadow
          castShadow={!isSoftwareGl}
        />

        {/* Inset Charcoal Switch Plate (#1B1E22) */}
        <mesh
          geometry={geometries.switchPlate}
          material={baseMaterials.plate}
          position={[0, -0.04, 0]}
          receiveShadow
        />

        {/* Very Faint Lime Underglow Rim (visibility managed smoothly via material) */}
        <mesh
          geometry={geometries.underglowRim}
          material={baseMaterials.underglow}
          position={[0, -0.36, 0]}
        />

        {/* Very Faint Floor Underglow (visibility & opacity managed smoothly via material) */}
        <mesh
          ref={floorGlowMeshRef}
          position={[0, -0.46, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={baseMaterials.floorGlow}
        >
          <planeGeometry args={[layout.boardWidth + 5.2, layout.boardDepth + 4.8]} />
        </mesh>

        {/* Soft Blurred Contact Shadow beneath Keyboard Base (both themes; dark-tinted in dark mode) */}
        <mesh
          position={[0, -0.46, 0.08]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={baseMaterials.contactShadowBase}
        >
          <planeGeometry args={[layout.boardWidth + 2.8, layout.boardDepth + 2.6]} />
        </mesh>

        {/* Mechanical Switch Sockets Grid (revealed as keys unplug upward) */}
        <instancedMesh
          key={`sockets-${isCompactViewport ? "compact" : "desktop"}`}
          ref={socketsInstancedRef}
          args={[geometries.switchSocket, baseMaterials.socket, layout.keys.length]}
          frustumCulled={false}
        />

        {/* Instanced Rounded Beveled Keycaps (all keys except P and K) */}
        <instancedMesh
          key={`keys-${isCompactViewport ? "compact" : "desktop"}`}
          ref={keysInstancedRef}
          args={[geometries.instancedKeycap, instancedKeyMaterial, layout.otherKeys.length]}
          castShadow={!isSoftwareGl}
          receiveShadow
          frustumCulled={false}
        />
      </group>

      {/* Hero "P" and "K" Composite Keycaps (idle float + mouse parallax + independent hover & press) */}
      <group ref={pkInteractiveGroupRef}>
        <group
          ref={keyPRef}
          onClick={handleKeyClick("P")}
          onPointerOver={handleKeyPointerOver("P")}
          onPointerOut={handleKeyPointerOut("P")}
        >
          <group ref={keyPInnerRef}>
            <mesh
              geometry={geometries.keycap}
              material={heroPMaterialBundle.material}
              castShadow={!isSoftwareGl}
              receiveShadow
            />
            <mesh
              ref={stemPRef}
              geometry={geometries.stem}
              material={baseMaterials.stem}
            />
          </group>
        </group>

        <group
          ref={keyKRef}
          onClick={handleKeyClick("K")}
          onPointerOver={handleKeyPointerOver("K")}
          onPointerOut={handleKeyPointerOut("K")}
        >
          <group ref={keyKInnerRef}>
            <mesh
              geometry={geometries.keycap}
              material={heroKMaterialBundle.material}
              castShadow={!isSoftwareGl}
              receiveShadow
            />
            <mesh
              ref={stemKRef}
              geometry={geometries.stem}
              material={baseMaterials.stem}
            />
          </group>
        </group>
      </group>

      {/* Soft Dark Drop Shadows (both themes) & Subtle Blue Glow (Dark theme, max 0.12) beneath P and K keys */}
      <group ref={pkShadowGroupRef}>
        <mesh
          position={[settledP.x, settledP.y - framing.pkScale * 0.82, settledP.z - 0.25]}
          rotation={[-Math.PI / 2 + 0.16, 0, 0]}
          material={baseMaterials.contactShadowP}
        >
          <planeGeometry args={[framing.pkScale * 1.48, framing.pkScale * 1.24]} />
        </mesh>
        <mesh
          position={[settledK.x, settledK.y - framing.pkScale * 0.82, settledK.z - 0.25]}
          rotation={[-Math.PI / 2 + 0.16, 0, 0]}
          material={baseMaterials.contactShadowK}
        >
          <planeGeometry args={[framing.pkScale * 1.48, framing.pkScale * 1.24]} />
        </mesh>

        <mesh
          position={[settledP.x, settledP.y - framing.pkScale * 0.78, settledP.z - 0.2]}
          rotation={[-Math.PI / 2 + 0.18, 0, 0]}
          material={baseMaterials.glowP}
        >
          <planeGeometry args={[framing.pkScale * 2.05, framing.pkScale * 1.65]} />
        </mesh>
        <mesh
          position={[settledK.x, settledK.y - framing.pkScale * 0.78, settledK.z - 0.2]}
          rotation={[-Math.PI / 2 + 0.18, 0, 0]}
          material={baseMaterials.glowK}
        >
          <planeGeometry args={[framing.pkScale * 2.05, framing.pkScale * 1.65]} />
        </mesh>
      </group>
    </>
  );
}
