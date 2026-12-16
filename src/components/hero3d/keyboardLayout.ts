import * as THREE from "three";

export const LIME_HEX = "#A8DD3A";
export const BASE_CHARCOAL_HEX = "#22262A";
export const PLATE_CHARCOAL_HEX = "#1B1E22";
export const KEYCAP_BODY_HEX = "#1A1D1B";
export const LEGEND_WARM_WHITE_HEX = "#F2F0E6";

export interface KeyCapSpec {
  id: string;
  label: string;
  row: number;
  col: number;
  widthU: number;
  x: number;
  z: number;
  isHeroPK: boolean;
  pkLetter?: "P" | "K";
}

export interface KeyboardLayoutData {
  keys: KeyCapSpec[];
  otherKeys: KeyCapSpec[];
  heroKeys: {
    P: KeyCapSpec;
    K: KeyCapSpec;
  };
  boardWidth: number;
  boardDepth: number;
}

const KEY_PITCH = 1.02;
const ROW_PITCH = 1.04;

interface RawKeyRowItem {
  label: string;
  width?: number;
  pkLetter?: "P" | "K";
}

const DESKTOP_ROWS: RawKeyRowItem[][] = [
  [
    { label: "~" },
    { label: "1" },
    { label: "2" },
    { label: "3" },
    { label: "4" },
    { label: "5" },
    { label: "6" },
    { label: "7" },
    { label: "8" },
    { label: "9" },
    { label: "0" },
    { label: "-" },
    { label: "=" },
    { label: "BKSP", width: 2.0 },
  ],
  [
    { label: "TAB", width: 1.5 },
    { label: "Q" },
    { label: "W" },
    { label: "E" },
    { label: "R" },
    { label: "T" },
    { label: "Y" },
    { label: "U" },
    { label: "I" },
    { label: "O" },
    { label: "P", pkLetter: "P" },
    { label: "[" },
    { label: "]" },
    { label: "\\", width: 1.5 },
  ],
  [
    { label: "CAPS", width: 1.75 },
    { label: "A" },
    { label: "S" },
    { label: "D" },
    { label: "F" },
    { label: "G" },
    { label: "H" },
    { label: "J" },
    { label: "K", pkLetter: "K" },
    { label: "L" },
    { label: ";" },
    { label: "'" },
    { label: "RET", width: 2.25 },
  ],
  [
    { label: "SHFT", width: 2.25 },
    { label: "Z" },
    { label: "X" },
    { label: "C" },
    { label: "V" },
    { label: "B" },
    { label: "N" },
    { label: "M" },
    { label: "," },
    { label: "." },
    { label: "/" },
    { label: "SHFT", width: 2.75 },
  ],
  [
    { label: "CTL", width: 1.25 },
    { label: "OPT", width: 1.25 },
    { label: "ALT", width: 1.25 },
    { label: "SPACE", width: 6.25 },
    { label: "ALT", width: 1.25 },
    { label: "FN", width: 1.25 },
    { label: "SYS", width: 1.25 },
    { label: "CTL", width: 1.25 },
  ],
];

const COMPACT_ROWS: RawKeyRowItem[][] = [
  [
    { label: "Q" },
    { label: "W" },
    { label: "E" },
    { label: "R" },
    { label: "T" },
    { label: "Y" },
    { label: "U" },
    { label: "I" },
    { label: "O" },
    { label: "P", pkLetter: "P" },
  ],
  [
    { label: "A" },
    { label: "S" },
    { label: "D" },
    { label: "F" },
    { label: "G" },
    { label: "H" },
    { label: "J" },
    { label: "K", pkLetter: "K" },
    { label: "L" },
    { label: "RET" },
  ],
  [
    { label: "Z" },
    { label: "X" },
    { label: "C" },
    { label: "V" },
    { label: "B" },
    { label: "N" },
    { label: "M" },
    { label: "," },
    { label: "." },
    { label: "SPC" },
  ],
];

export function buildKeyboardLayout(isCompact: boolean): KeyboardLayoutData {
  const rows = isCompact ? COMPACT_ROWS : DESKTOP_ROWS;
  const totalUnitsX = isCompact ? 10 : 15;
  const totalRowsZ = rows.length;

  const boardWidth = totalUnitsX * KEY_PITCH;
  const boardDepth = totalRowsZ * ROW_PITCH;
  const startX = -boardWidth / 2;
  const startZ = -boardDepth / 2 + ROW_PITCH / 2;

  const keys: KeyCapSpec[] = [];
  const otherKeys: KeyCapSpec[] = [];
  let keyP: KeyCapSpec | null = null;
  let keyK: KeyCapSpec | null = null;

  rows.forEach((rowItems, rowIndex) => {
    let cursorU = 0;
    const z = startZ + rowIndex * ROW_PITCH;

    rowItems.forEach((item, colIndex) => {
      const widthU = item.width ?? 1;
      const centerU = cursorU + widthU * 0.5;
      const x = startX + centerU * KEY_PITCH;
      cursorU += widthU;

      const spec: KeyCapSpec = {
        id: `${rowIndex}-${colIndex}-${item.label}`,
        label: item.label,
        row: rowIndex,
        col: colIndex,
        widthU,
        x,
        z,
        isHeroPK: Boolean(item.pkLetter),
        pkLetter: item.pkLetter,
      };

      keys.push(spec);
      if (item.pkLetter === "P") {
        keyP = spec;
      } else if (item.pkLetter === "K") {
        keyK = spec;
      } else {
        otherKeys.push(spec);
      }
    });
  });

  if (!keyP || !keyK) {
    throw new Error("Keyboard layout must include both P and K keys.");
  }

  return {
    keys,
    otherKeys,
    heroKeys: { P: keyP, K: keyK },
    boardWidth,
    boardDepth,
  };
}

export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffledIndices(count: number, seed: number): number[] {
  const rng = mulberry32(seed);
  const arr = Array.from({ length: count }, (_, idx) => idx);
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function createRoundedRectShape(width: number, depth: number, radius: number): THREE.Shape {
  const hw = width / 2;
  const hd = depth / 2;
  const r = Math.min(radius, hw * 0.45, hd * 0.45);

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  shape.closePath();
  return shape;
}

/**
 * Creates a sculpted, beveled, top-tapered keycap geometry (`y: 0 -> 0.50`)
 * with normalized UVs mapped cleanly to top face & chamfer edge zones.
 */
export function createSculptedKeycapGeometry(): THREE.BufferGeometry {
  const shape = createRoundedRectShape(0.79, 0.79, 0.085);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.078,
    bevelSize: 0.068,
    bevelSegments: 4,
    curveSegments: 6,
  });

  // Rotate so extrusion climbs along +Y
  geo.rotateX(-Math.PI / 2);

  // Align base cleanly at y = 0
  geo.computeBoundingBox();
  const minY = geo.boundingBox ? geo.boundingBox.min.y : 0;
  geo.translate(0, -minY, 0);

  geo.computeBoundingBox();
  const maxY = geo.boundingBox ? geo.boundingBox.max.y : 0.5;

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = THREE.MathUtils.clamp(y / Math.max(0.001, maxY), 0, 1);

    // Subtle mechanical keycap taper + slight concave finger scoop on crown
    const taper = THREE.MathUtils.lerp(1.0, 0.855, Math.pow(t, 1.15));
    const nx = x * taper;
    const nz = z * taper;
    let ny = y;
    if (t > 0.84) {
      const radial2 = Math.min(1, (nx * nx + nz * nz) / 0.19);
      ny -= (1 - radial2) * 0.022;
    }

    pos.setXYZ(i, nx, ny, nz);
  }
  pos.needsUpdate = true;

  geo.computeVertexNormals();

  // Remap UVs so top surface fits [0.08..0.92] legend plate,
  // and side skirts / bevel map cleanly into the soft lime perimeter edge band.
  const normAttr = geo.attributes.normal;
  const uvArr = new Float32Array(pos.count * 2);
  const span = 0.82;

  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ny = normAttr.getY(i);
    const t = THREE.MathUtils.clamp(y / Math.max(0.001, maxY), 0, 1);

    if (ny > 0.52 && t > 0.72) {
      const u = THREE.MathUtils.clamp(0.5 + x / span, 0.06, 0.94);
      const v = THREE.MathUtils.clamp(0.5 - z / span, 0.06, 0.94);
      uvArr[i * 2] = u;
      uvArr[i * 2 + 1] = v;
    } else {
      // Skirt & chamfer perimeter maps along outer glow strip in tile border
      const vEdge = THREE.MathUtils.clamp(0.015 + t * 0.032, 0.012, 0.052);
      const uEdge = THREE.MathUtils.clamp(0.5 + x / 1.0, 0.08, 0.92);
      uvArr[i * 2] = uEdge;
      uvArr[i * 2 + 1] = vEdge;
    }
  }

  geo.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));
  return geo;
}

export function createKeyStemGeometry(): THREE.BufferGeometry {
  const shape = createRoundedRectShape(0.28, 0.28, 0.04);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.018,
    bevelSegments: 2,
    curveSegments: 4,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -0.14, 0);
  geo.computeVertexNormals();
  return geo;
}

export function createSwitchSocketGeometry(): THREE.BufferGeometry {
  const shape = createRoundedRectShape(0.76, 0.76, 0.08);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
    curveSegments: 4,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();

  // Map top recessed plane cleanly to [0..1] for recessed inner-shadow texture
  const pos = geo.attributes.position;
  const uvArr = new Float32Array(pos.count * 2);
  const span = 0.78;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    uvArr[i * 2] = THREE.MathUtils.clamp(0.5 + x / span, 0, 1);
    uvArr[i * 2 + 1] = THREE.MathUtils.clamp(0.5 - z / span, 0, 1);
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));
  return geo;
}

export function createBoardBaseGeometry(
  width: number,
  depth: number,
  thickness: number,
  radius: number,
  bevelSize = 0.11,
): THREE.BufferGeometry {
  const shape = createRoundedRectShape(width, depth, radius);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: bevelSize * 0.78,
    bevelSize,
    bevelSegments: 5,
    curveSegments: 8,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

export interface KeyboardAtlasBundle {
  mapTexture: THREE.CanvasTexture;
  emissiveTexture: THREE.CanvasTexture;
  tileRects: Map<string, [number, number, number, number]>;
}

/**
 * Generates paired 8x8 CanvasTextures for:
 *  - Albedo: matte dark charcoal (#1A1D1B) keycaps + warm white (#F2F0E6) legends + thin #A8DD3A rim hairline
 *  - Emissive: thin #A8DD3A rim light around keycap edges (and subtle reveal highlight for PK), no hazy flood
 */
export function createKeyboardAtlasTextures(
  labels: string[],
  maxAnisotropy = 4,
): KeyboardAtlasBundle {
  const uniqueLabels = Array.from(new Set(labels));
  const cols = 8;
  const rows = 8;
  const cellPx = 128;
  const size = cols * cellPx;

  const mapCanvas = document.createElement("canvas");
  mapCanvas.width = size;
  mapCanvas.height = size;
  const mapCtx = mapCanvas.getContext("2d");

  const emissiveCanvas = document.createElement("canvas");
  emissiveCanvas.width = size;
  emissiveCanvas.height = size;
  const emCtx = emissiveCanvas.getContext("2d");

  const tileRects = new Map<string, [number, number, number, number]>();

  if (mapCtx && emCtx) {
    mapCtx.fillStyle = KEYCAP_BODY_HEX;
    mapCtx.fillRect(0, 0, size, size);

    emCtx.fillStyle = "#000000";
    emCtx.fillRect(0, 0, size, size);

    uniqueLabels.forEach((label, index) => {
      if (index >= cols * rows) return;
      const col = index % cols;
      const row = Math.floor(index / cols);
      const px = col * cellPx;
      const py = row * cellPx;

      const u0 = col / cols;
      const v0 = 1 - (row + 1) / rows;
      tileRects.set(label, [u0, v0, 1 / cols, 1 / rows]);

      // --- Albedo Tile (#1A1D1B matte dark charcoal body) ---
      const dishGrad = mapCtx.createRadialGradient(
        px + cellPx * 0.5,
        py + cellPx * 0.48,
        cellPx * 0.04,
        px + cellPx * 0.5,
        py + cellPx * 0.5,
        cellPx * 0.62,
      );
      dishGrad.addColorStop(0, "#1F2320");
      dishGrad.addColorStop(0.75, KEYCAP_BODY_HEX);
      dishGrad.addColorStop(1, "#141715");
      mapCtx.fillStyle = dishGrad;
      mapCtx.fillRect(px, py, cellPx, cellPx);

      // Thin lime (#A8DD3A) rim accent along lower chamfer edge (matches skirt UV band)
      const rimHeight = Math.round(cellPx * 0.055);
      const rimGrad = mapCtx.createLinearGradient(0, py + cellPx - rimHeight, 0, py + cellPx);
      rimGrad.addColorStop(0, "#1A1D1B");
      rimGrad.addColorStop(0.55, "rgba(168, 221, 58, 0.36)");
      rimGrad.addColorStop(1, "rgba(168, 221, 58, 0.82)");
      mapCtx.fillStyle = rimGrad;
      mapCtx.fillRect(px, py + cellPx - rimHeight, cellPx, rimHeight);

      // Hairline crown edge rim (#A8DD3A)
      mapCtx.strokeStyle = "rgba(168, 221, 58, 0.42)";
      mapCtx.lineWidth = 1.25;
      mapCtx.strokeRect(px + 10.5, py + 10.5, cellPx - 21, cellPx - 21);

      // Warm white (#F2F0E6) monospace legend
      const isSingle = label.length === 1;
      const isHero = label === "P" || label === "K";
      const fontSize = isHero ? 56 : isSingle ? 45 : label.length <= 3 ? 24 : 18;
      mapCtx.font = `600 ${fontSize}px "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace`;
      mapCtx.textAlign = "center";
      mapCtx.textBaseline = "middle";
      mapCtx.fillStyle = LEGEND_WARM_WHITE_HEX;
      if (label !== "SPACE") {
        mapCtx.fillText(label, px + cellPx * 0.5, py + cellPx * 0.51);
      } else {
        mapCtx.fillRect(px + cellPx * 0.31, py + cellPx * 0.52, cellPx * 0.38, 3.5);
      }

      // --- Emissive Mask Tile (Lime #A8DD3A thin rim edge only, keeping body deep charcoal) ---
      emCtx.fillStyle = "#000000";
      emCtx.fillRect(px, py, cellPx, cellPx);

      // Thin lime emissive rim along keycap edge skirt
      const emRimGrad = emCtx.createLinearGradient(0, py + cellPx - rimHeight, 0, py + cellPx);
      emRimGrad.addColorStop(0, "rgba(0, 0, 0, 0)");
      emRimGrad.addColorStop(0.5, "rgba(168, 221, 58, 0.38)");
      emRimGrad.addColorStop(1, "rgba(168, 221, 58, 0.85)");
      emCtx.fillStyle = emRimGrad;
      emCtx.fillRect(px, py + cellPx - rimHeight, cellPx, rimHeight);

      // Thin crisp #A8DD3A rim hairline on crown edge
      emCtx.strokeStyle = isHero ? "rgba(168, 221, 58, 0.88)" : "rgba(168, 221, 58, 0.45)";
      emCtx.lineWidth = isHero ? 2.0 : 1.15;
      emCtx.strokeRect(px + 10.5, py + 10.5, cellPx - 21, cellPx - 21);

      // Subtle warm-white readability lift on legends (well below high bloom threshold)
      emCtx.font = `600 ${fontSize}px "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace`;
      emCtx.textAlign = "center";
      emCtx.textBaseline = "middle";
      emCtx.fillStyle = isHero ? "rgba(242, 240, 230, 0.28)" : "rgba(242, 240, 230, 0.14)";
      if (label !== "SPACE") {
        emCtx.fillText(label, px + cellPx * 0.5, py + cellPx * 0.51);
      } else {
        emCtx.fillRect(px + cellPx * 0.31, py + cellPx * 0.52, cellPx * 0.38, 3.5);
      }
    });
  }

  const mapTexture = new THREE.CanvasTexture(mapCanvas);
  mapTexture.colorSpace = THREE.SRGBColorSpace;
  mapTexture.anisotropy = maxAnisotropy;
  mapTexture.generateMipmaps = true;
  mapTexture.minFilter = THREE.LinearMipmapLinearFilter;
  mapTexture.magFilter = THREE.LinearFilter;
  mapTexture.needsUpdate = true;

  const emissiveTexture = new THREE.CanvasTexture(emissiveCanvas);
  emissiveTexture.colorSpace = THREE.SRGBColorSpace;
  emissiveTexture.anisotropy = maxAnisotropy;
  emissiveTexture.generateMipmaps = true;
  emissiveTexture.minFilter = THREE.LinearMipmapLinearFilter;
  emissiveTexture.magFilter = THREE.LinearFilter;
  emissiveTexture.needsUpdate = true;

  return { mapTexture, emissiveTexture, tileRects };
}

/**
 * Recessed mechanical switch slot texture: slightly darker than #22262A base
 * with soft inner shadow depth so unplugged key positions read as recessed wells.
 */
export function createRecessedSlotTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Darker recessed cavity floor
    ctx.fillStyle = "#15181B";
    ctx.fillRect(0, 0, size, size);

    // Outer chamfer bezel rim
    ctx.strokeStyle = "#1D2125";
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, size - 8, size - 8);

    // Soft top-down & 4-wall inner shadow gradients
    const topShadow = ctx.createLinearGradient(0, 6, 0, 38);
    topShadow.addColorStop(0, "rgba(0, 0, 0, 0.82)");
    topShadow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = topShadow;
    ctx.fillRect(6, 6, size - 12, 32);

    const leftShadow = ctx.createLinearGradient(6, 0, 32, 0);
    leftShadow.addColorStop(0, "rgba(0, 0, 0, 0.65)");
    leftShadow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = leftShadow;
    ctx.fillRect(6, 6, 26, size - 12);

    const rightShadow = ctx.createLinearGradient(size - 6, 0, size - 28, 0);
    rightShadow.addColorStop(0, "rgba(0, 0, 0, 0.55)");
    rightShadow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = rightShadow;
    ctx.fillRect(size - 28, 6, 22, size - 12);

    const bottomShadow = ctx.createLinearGradient(0, size - 6, 0, size - 24);
    bottomShadow.addColorStop(0, "rgba(0, 0, 0, 0.45)");
    bottomShadow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = bottomShadow;
    ctx.fillRect(6, size - 24, size - 12, 18);

    // Subtle recessed center stem socket & pin recess
    const wellGrad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      4,
      size / 2,
      size / 2,
      28,
    );
    wellGrad.addColorStop(0, "#0A0C0D");
    wellGrad.addColorStop(0.55, "#111417");
    wellGrad.addColorStop(1, "rgba(21, 24, 27, 0)");
    ctx.fillStyle = wellGrad;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 28, 0, Math.PI * 2);
    ctx.fill();

    // Subtle bottom inner-lip bounce highlight
    ctx.strokeStyle = "rgba(242, 240, 230, 0.05)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(10, 10, size - 20, size - 20);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Soft blurred rounded contact shadow texture for Light theme ground contact
 * under both the keyboard base and the settled P / K keys.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.08,
      size / 2,
      size / 2,
      size * 0.48,
    );
    grad.addColorStop(0, "rgba(18, 22, 19, 0.92)");
    grad.addColorStop(0.45, "rgba(18, 22, 19, 0.55)");
    grad.addColorStop(0.78, "rgba(18, 22, 19, 0.16)");
    grad.addColorStop(1, "rgba(18, 22, 19, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createUnderglowTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.04, size / 2, size / 2, size * 0.48);
    grad.addColorStop(0, "rgba(168, 221, 58, 0.28)");
    grad.addColorStop(0.42, "rgba(168, 221, 58, 0.11)");
    grad.addColorStop(0.75, "rgba(168, 221, 58, 0.03)");
    grad.addColorStop(1, "rgba(168, 221, 58, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function detectSoftwareWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2") || probe.getContext("webgl");
    if (!gl) return { supported: false, isSoftwareGl: true };

    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();

    const isSoftware = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl: isSoftware };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}
