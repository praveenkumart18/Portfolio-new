import * as THREE from "three";

export const ACCENT_BLUE_HEX = "#2F6BFF";
export const ACCENT_BLUE_DARK_HEX = "#1E3A8A";
export const BASE_NAVY_HEX = "#0B1F5C";
export const PLATE_NAVY_HEX = "#07143D";
export const KEYCAP_FACE_LIGHT_HEX = "#0B1F5C";
export const KEYCAP_FACE_DARK_HEX = "#0A1230";
export const LEGEND_WHITE_HEX = "#F4F3EC";

const PIXEL_GLYPHS: Record<"P" | "K", string[]> = {
  P: [
    "111110",
    "111111",
    "110011",
    "111111",
    "111110",
    "110000",
    "110000",
  ],
  K: [
    "110011",
    "110110",
    "111100",
    "111100",
    "110110",
    "110011",
    "110011",
  ],
};

function drawPixelGlyph(
  ctx: CanvasRenderingContext2D,
  letter: "P" | "K",
  cx: number,
  cy: number,
  pixelSize: number,
  color: string,
) {
  const rows = PIXEL_GLYPHS[letter];
  const rowCount = rows.length;
  const colCount = rows[0].length;
  const startX = cx - (colCount * pixelSize) / 2;
  const startY = cy - (rowCount * pixelSize) / 2;
  ctx.fillStyle = color;
  for (let r = 0; r < rowCount; r += 1) {
    const line = rows[r];
    for (let c = 0; c < colCount; c += 1) {
      if (line[c] === "1") {
        ctx.fillRect(
          Math.round(startX + c * pixelSize),
          Math.round(startY + r * pixelSize),
          Math.ceil(pixelSize),
          Math.ceil(pixelSize),
        );
      }
    }
  }
}

function drawRoundedStrokeRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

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
 *  - Albedo: electric blue (#2F6BFF / #1E3A8A) keycap body/sides, navy face (#0B1F5C light / #0A1230 dark),
 *    thin blue inner outline, crisp pixel-style P and K glyphs & Pixelify Sans legends
 *  - Emissive: thin electric blue rim highlight around face outline & subtle glow on dark theme
 */
export function createKeyboardAtlasTextures(
  labels: string[],
  maxAnisotropy = 4,
  theme: "light" | "dark" = "light",
): KeyboardAtlasBundle {
  const uniqueLabels = Array.from(new Set(labels));
  const cols = 8;
  const rows = 8;
  const cellPx = 128;
  const size = cols * cellPx;
  const faceHex = theme === "dark" ? KEYCAP_FACE_DARK_HEX : KEYCAP_FACE_LIGHT_HEX;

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
    mapCtx.fillStyle = ACCENT_BLUE_HEX;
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

      // --- Albedo Tile: blue (#2F6BFF) outer body / skirt with darker #1E3A8A chamfer ---
      mapCtx.fillStyle = ACCENT_BLUE_HEX;
      mapCtx.fillRect(px, py, cellPx, cellPx);

      // Subtle vertical bevel darkening toward keycap bottom skirt (matches skirt UV band)
      const rimHeight = Math.round(cellPx * 0.085);
      const skirtGrad = mapCtx.createLinearGradient(0, py + cellPx - rimHeight, 0, py + cellPx);
      skirtGrad.addColorStop(0, ACCENT_BLUE_HEX);
      skirtGrad.addColorStop(0.55, "#2557D6");
      skirtGrad.addColorStop(1, ACCENT_BLUE_DARK_HEX);
      mapCtx.fillStyle = skirtGrad;
      mapCtx.fillRect(px, py + cellPx - rimHeight, cellPx, rimHeight);

      // Inset rounded dark navy keycap face (#0B1F5C light / #0A1230 dark)
      const pad = 12;
      drawRoundedStrokeRect(mapCtx, px + pad, py + pad, cellPx - pad * 2, cellPx - pad * 2, 10);
      mapCtx.fillStyle = faceHex;
      mapCtx.fill();

      // Thin darker edge frame outside face
      drawRoundedStrokeRect(mapCtx, px + pad - 1.5, py + pad - 1.5, cellPx - (pad - 1.5) * 2, cellPx - (pad - 1.5) * 2, 11);
      mapCtx.strokeStyle = ACCENT_BLUE_DARK_HEX;
      mapCtx.lineWidth = 3;
      mapCtx.stroke();

      // Crisp thin electric blue inner outline on key face
      drawRoundedStrokeRect(mapCtx, px + pad + 4, py + pad + 4, cellPx - (pad + 4) * 2, cellPx - (pad + 4) * 2, 7);
      mapCtx.strokeStyle = theme === "dark" ? "#5B8CFF" : ACCENT_BLUE_HEX;
      mapCtx.lineWidth = 2.5;
      mapCtx.stroke();

      // Bold pixel-style P and K glyphs; crisp monospace/pixel legends for other keys
      const isSingle = label.length === 1;
      const isHero = label === "P" || label === "K";
      if (isHero) {
        drawPixelGlyph(mapCtx, label, px + cellPx * 0.5, py + cellPx * 0.5, 8.5, "#FFFFFF");
      } else {
        const fontSize = isSingle ? 40 : label.length <= 3 ? 22 : 16;
        mapCtx.font = `700 ${fontSize}px "Pixelify Sans", ui-monospace, Menlo, Consolas, monospace`;
        mapCtx.textAlign = "center";
        mapCtx.textBaseline = "middle";
        mapCtx.fillStyle = LEGEND_WHITE_HEX;
        if (label !== "SPACE") {
          mapCtx.fillText(label, px + cellPx * 0.5, py + cellPx * 0.51);
        } else {
          mapCtx.fillRect(px + cellPx * 0.31, py + cellPx * 0.52, cellPx * 0.38, 4);
        }
      }

      // --- Emissive Mask Tile (NO glow on white pixel letters; thin #5B8CFF edge rim in dark mode) ---
      emCtx.fillStyle = "#000000";
      emCtx.fillRect(px, py, cellPx, cellPx);

      if (theme === "dark") {
        emCtx.strokeStyle = isHero ? "rgba(91, 140, 255, 0.34)" : "rgba(91, 140, 255, 0.2)";
        emCtx.lineWidth = isHero ? 3 : 2;
        emCtx.strokeRect(px + 2, py + 2, cellPx - 4, cellPx - 4);
      }

      drawRoundedStrokeRect(emCtx, px + pad + 4, py + pad + 4, cellPx - (pad + 4) * 2, cellPx - (pad + 4) * 2, 7);
      emCtx.strokeStyle =
        theme === "dark"
          ? (isHero ? "rgba(91, 140, 255, 0.36)" : "rgba(91, 140, 255, 0.18)")
          : (isHero ? "rgba(61, 120, 255, 0.16)" : "rgba(61, 120, 255, 0.08)");
      emCtx.lineWidth = isHero ? 1.8 : 1.0;
      emCtx.stroke();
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
    // Darker recessed navy cavity floor
    ctx.fillStyle = "#061134";
    ctx.fillRect(0, 0, size, size);

    // Outer chamfer bezel rim
    ctx.strokeStyle = "#0B1F5C";
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, size - 8, size - 8);

    // Soft top-down & 4-wall inner shadow gradients
    const topShadow = ctx.createLinearGradient(0, 6, 0, 38);
    topShadow.addColorStop(0, "rgba(2, 6, 22, 0.86)");
    topShadow.addColorStop(1, "rgba(2, 6, 22, 0)");
    ctx.fillStyle = topShadow;
    ctx.fillRect(6, 6, size - 12, 32);

    const leftShadow = ctx.createLinearGradient(6, 0, 32, 0);
    leftShadow.addColorStop(0, "rgba(2, 6, 22, 0.68)");
    leftShadow.addColorStop(1, "rgba(2, 6, 22, 0)");
    ctx.fillStyle = leftShadow;
    ctx.fillRect(6, 6, 26, size - 12);

    const rightShadow = ctx.createLinearGradient(size - 6, 0, size - 28, 0);
    rightShadow.addColorStop(0, "rgba(2, 6, 22, 0.58)");
    rightShadow.addColorStop(1, "rgba(2, 6, 22, 0)");
    ctx.fillStyle = rightShadow;
    ctx.fillRect(size - 28, 6, 22, size - 12);

    const bottomShadow = ctx.createLinearGradient(0, size - 6, 0, size - 24);
    bottomShadow.addColorStop(0, "rgba(2, 6, 22, 0.48)");
    bottomShadow.addColorStop(1, "rgba(2, 6, 22, 0)");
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
    wellGrad.addColorStop(0, "#02071A");
    wellGrad.addColorStop(0.55, "#050E2A");
    wellGrad.addColorStop(1, "rgba(6, 17, 52, 0)");
    ctx.fillStyle = wellGrad;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 28, 0, Math.PI * 2);
    ctx.fill();

    // Subtle bottom inner-lip bounce highlight
    ctx.strokeStyle = "rgba(91, 140, 255, 0.14)";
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
    grad.addColorStop(0, "rgba(11, 31, 92, 0.9)");
    grad.addColorStop(0.45, "rgba(11, 31, 92, 0.52)");
    grad.addColorStop(0.78, "rgba(11, 31, 92, 0.14)");
    grad.addColorStop(1, "rgba(11, 31, 92, 0)");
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
    grad.addColorStop(0, "rgba(61, 120, 255, 0.12)");
    grad.addColorStop(0.45, "rgba(61, 120, 255, 0.05)");
    grad.addColorStop(0.78, "rgba(61, 120, 255, 0.01)");
    grad.addColorStop(1, "rgba(61, 120, 255, 0)");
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
