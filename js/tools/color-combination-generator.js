/* ============================================================
   Color Combination Generator — Tool Logic
   Calculates harmonies: Analogous, Complementary, Triadic, etc.
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
    initCombinationTool();
});

function initCombinationTool() {
    const basePicker = document.getElementById('base-color-picker');
    const baseHexInput = document.getElementById('base-hex-input');
    const harmonySelect = document.getElementById('harmony-select');
    const harmonyDesc = document.getElementById('harmony-desc');

    if (!basePicker || !baseHexInput || !harmonySelect) return;

    // Harmony descriptions mapping
    const DESCRIPTIONS = {
        'analogous': 'Analogous colors sit next to each other on the color wheel. They create serene and comfortable designs.',
        'complementary': 'Complementary colors are opposites on the color wheel. They offer high contrast and vibrant combinations.',
        'triadic': 'Triadic colors are evenly spaced on the color wheel. They tend to be quite vibrant and balanced.',
        'split-complementary': 'A base color and the two colors adjacent to its complement. Offers contrast without as much tension as complementary.',
        'monochromatic': 'Different shades, tints, and tones of the same base color. Very cohesive and professional.',
        'tetradic': 'Four colors arranged into two complementary pairs. This rich scheme offers plenty of possibilities for variation.'
    };

    // Update listeners
    basePicker.addEventListener('input', (e) => {
        const hex = e.target.value.toUpperCase();
        baseHexInput.value = hex;
        generatePalette(hex, harmonySelect.value);
    });

    baseHexInput.addEventListener('input', (e) => {
        let hex = e.target.value.trim();
        if (!hex.startsWith('#')) hex = '#' + hex;
        if (/^#[0-9A-F]{6}$/i.test(hex)) {
            basePicker.value = hex;
            generatePalette(hex, harmonySelect.value);
        }
    });

    harmonySelect.addEventListener('change', (e) => {
        const mode = e.target.value;
        harmonyDesc.textContent = DESCRIPTIONS[mode] || '';
        generatePalette(basePicker.value, mode);
    });

    // Initial generation
    generatePalette(basePicker.value, harmonySelect.value);
}

function generatePalette(baseHex, mode) {
    const rgb = hexToRgb(baseHex);
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    let colors = [];

    switch (mode) {
        case 'analogous':
            colors = [
                rotateHue(hsl, -30),
                hsl,
                rotateHue(hsl, 30)
            ];
            break;
        case 'complementary':
            colors = [
                hsl,
                rotateHue(hsl, 180)
            ];
            break;
        case 'triadic':
            colors = [
                hsl,
                rotateHue(hsl, 120),
                rotateHue(hsl, 240)
            ];
            break;
        case 'split-complementary':
            colors = [
                hsl,
                rotateHue(hsl, 150),
                rotateHue(hsl, 210)
            ];
            break;
        case 'monochromatic':
            colors = [
                { h: hsl.h, s: hsl.s, l: clamp(hsl.l - 30, 10, 90) },
                { h: hsl.h, s: hsl.s, l: clamp(hsl.l - 15, 10, 90) },
                hsl,
                { h: hsl.h, s: hsl.s, l: clamp(hsl.l + 15, 10, 90) },
                { h: hsl.h, s: hsl.s, l: clamp(hsl.l + 30, 10, 90) }
            ];
            break;
        case 'tetradic':
            colors = [
                hsl,
                rotateHue(hsl, 90),
                rotateHue(hsl, 180),
                rotateHue(hsl, 270)
            ];
            break;
    }

    renderPalette(colors);
}

function rotateHue(hsl, degree) {
    let newHue = (hsl.h + degree) % 360;
    if (newHue < 0) newHue += 360;
    return { h: newHue, s: hsl.s, l: hsl.l };
}

function renderPalette(hslColors) {
    const grid = document.getElementById('palette-grid');
    if (!grid) return;

    grid.innerHTML = '';

    hslColors.forEach((hsl, index) => {
        const rgb = hslToRgb(hsl.h, hsl.s, hsl.l);
        const hex = '#' + rgbToHex(rgb.r, rgb.g, rgb.b);
        const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
        const textColor = luminance > 0.5 ? '#000' : '#fff';

        const card = document.createElement('div');
        card.className = 'palette-card';
        card.style.animationDelay = `${index * 0.05}s`;
        card.style.background = 'var(--card-bg)';
        card.style.border = '1px solid var(--border-color)';
        card.style.borderRadius = 'var(--radius-lg)';
        card.style.overflow = 'hidden';
        card.style.display = 'flex';
        card.style.flexDirection = 'column';

        card.innerHTML = `
            <div class="palette-swatch" style="background-color: ${hex}; height: 120px; display: flex; align-items: center; justify-content: center; position: relative;">
                <span style="color: ${textColor}; font-family: var(--font-mono); font-weight: 600; font-size: var(--text-sm); opacity: 0.8;">${hex}</span>
            </div>
            <div class="palette-info" style="padding: var(--space-4); text-align: center; background: var(--card-bg);">
                <button onclick="copyPaletteText('${hex}', this)" style="width: 100%; padding: var(--space-2); border-radius: var(--radius-sm); border: 1px solid var(--border-color); background: var(--border-light); font-size: 12px; font-weight: 600; color: var(--text-secondary); cursor: pointer; transition: all 0.2s;">
                    Copy HEX
                </button>
            </div>
        `;
        grid.appendChild(card);
    });
}

// Helper to copy text and show feedback
window.copyPaletteText = function(text, btn) {
    const originalText = btn.textContent;
    navigator.clipboard.writeText(text).then(() => {
        btn.textContent = 'Copied!';
        btn.style.background = 'var(--success-bg)';
        btn.style.color = 'var(--success)';
        btn.style.borderColor = 'var(--success)';
        
        setTimeout(() => {
            btn.textContent = originalText;
            btn.style.background = 'var(--border-light)';
            btn.style.color = 'var(--text-secondary)';
            btn.style.borderColor = 'var(--border-color)';
        }, 1500);
    });
};

function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
}
