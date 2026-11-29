/* ============================================================
   Mukesh K Designs Tools — Color Utilities & JSON Database Loader
   Loads 1000+ named colors from /data/color-names.json
   ============================================================ */

/* ---- Color Database (loaded from JSON) ---- */
let COLOR_NAMES_DB = [];
let dbLoaded = false;

async function loadColorDatabase() {
  if (dbLoaded) return;
  try {
    // Try relative path first (most robust for subfolder installs)
    const response = await fetch('data/color-names.json');
    if (!response.ok) throw new Error('Relative fetch failed');
    COLOR_NAMES_DB = await response.json();
    dbLoaded = true;
    console.log(`✅ Loaded ${COLOR_NAMES_DB.length} color names`);
  } catch (e) {
    try {
      // Fallback to absolute tools path
      const response = await fetch('/tools/data/color-names.json');
      if (!response.ok) throw new Error('Absolute fetch failed');
      COLOR_NAMES_DB = await response.json();
      dbLoaded = true;
      console.log(`✅ Loaded ${COLOR_NAMES_DB.length} color names (fallback)`);
    } catch (e2) {
      console.error('❌ Could not load color names database:', e2);
    }
  }
}

/* ---- Color Conversion Utilities ---- */
function hexToRgb(hex) {
  hex = hex.replace('#', '');
  if (hex.length === 3) {
    hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
  }
  return {
    r: parseInt(hex.substring(0, 2), 16),
    g: parseInt(hex.substring(2, 4), 16),
    b: parseInt(hex.substring(4, 6), 16)
  };
}

function rgbToHex(r, g, b) {
  return ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

function hslToRgb(h, s, l) {
  h /= 360; s /= 100; l /= 100;
  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255)
  };
}

function hue2rgb(p, q, t) {
  if (t < 0) t += 1;
  if (t > 1) t -= 1;
  if (t < 1/6) return p + (q - p) * 6 * t;
  if (t < 1/2) return q;
  if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
  return p;
}

function rgbToCmyk(r, g, b) {
  if (r === 0 && g === 0 && b === 0) {
    return { c: 0, m: 0, y: 0, k: 100 };
  }
  let c = 1 - (r / 255);
  let m = 1 - (g / 255);
  let y = 1 - (b / 255);
  let k = Math.min(c, m, y);
  c = Math.round(((c - k) / (1 - k)) * 100);
  m = Math.round(((m - k) / (1 - k)) * 100);
  y = Math.round(((y - k) / (1 - k)) * 100);
  k = Math.round(k * 100);
  return { c, m, y, k };
}

function cmykToRgb(c, m, y, k) {
  c /= 100; m /= 100; y /= 100; k /= 100;
  const r = Math.round(255 * (1 - c) * (1 - k));
  const g = Math.round(255 * (1 - m) * (1 - k));
  const b = Math.round(255 * (1 - y) * (1 - k));
  return { r, g, b };
}

/* ---- Nearest Color Finder (perceptual distance) ---- */
function colorDistance(r1, g1, b1, r2, g2, b2) {
  // Weighted Euclidean distance (accounts for human perception)
  const rMean = (r1 + r2) / 2;
  const dR = r1 - r2;
  const dG = g1 - g2;
  const dB = b1 - b2;
  return Math.sqrt(
    (2 + rMean / 256) * dR * dR +
    4 * dG * dG +
    (2 + (255 - rMean) / 256) * dB * dB
  );
}

function findNearestColor(r, g, b) {
  let minDistance = Infinity;
  let bestMatch = null;
  let bestHex = '';

  for (const [hex, name] of COLOR_NAMES_DB) {
    const c = hexToRgb(hex);
    const dist = colorDistance(r, g, b, c.r, c.g, c.b);
    if (dist < minDistance) {
      minDistance = dist;
      bestMatch = name;
      bestHex = hex;
    }
  }

  const inputHex = rgbToHex(r, g, b);
  const isExact = inputHex.toUpperCase() === bestHex.toUpperCase();

  return {
    name: bestMatch || 'Unknown',
    hex: bestHex,
    distance: minDistance,
    isExact: isExact
  };
}

/* ---- Get Color Family (for facts lookup) ---- */
function getColorFamily(r, g, b) {
  const { h, s, l } = rgbToHsl(r, g, b);

  // Achromatic colors
  if (s < 10) {
    if (l < 15) return 'black';
    if (l > 90) return 'white';
    return 'gray';
  }

  // Chromatic colors by hue
  if (l < 12) return 'black';
  if (l > 92 && s < 20) return 'white';

  if (h >= 0 && h < 15) return 'red';
  if (h >= 15 && h < 40) return 'orange';
  if (h >= 40 && h < 70) return 'yellow';
  if (h >= 70 && h < 165) return 'green';
  if (h >= 165 && h < 195) return 'teal';
  if (h >= 195 && h < 255) return 'blue';
  if (h >= 255 && h < 290) return 'purple';
  if (h >= 290 && h < 335) return 'pink';
  if (h >= 335 && h <= 360) return 'red';

  return 'gray';
}
