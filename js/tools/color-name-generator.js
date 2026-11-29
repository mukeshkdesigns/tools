/* ============================================================
   Color Name Generator — Tool Logic
   Input: HEX / RGB / CMYK → Color Name + Facts
   ============================================================ */

/* ---- Color Facts Database ---- */
const COLOR_FACTS = {
  red: {

    psychology: 'Red is the color of passion, energy, and urgency. It stimulates the adrenal glands, increases heart rate, and triggers a sense of excitement. Brands like Coca-Cola and YouTube use red to grab attention and evoke strong emotions.',
    history: 'Red ochre was one of the first pigments used by humans, dating back over 100,000 years in African cave paintings. In ancient Rome, generals painted their faces red to celebrate victories. The most prized red pigment, Vermilion, was extracted from cinnabar and was more expensive than gold.',
    funFacts: [
      'Bulls are actually color-blind to red — they charge at the movement of the matador\'s cape, not its color.',
      'Red is the first color a baby can see after black and white, at around 2 weeks old.',
      'In China and India, red symbolizes good luck, prosperity, and is the traditional color of wedding dresses.',
      'The "red carpet" tradition dates back to ancient Greece, where it was reserved for the gods.'
    ],
    inDesign: 'Red is widely used for call-to-action buttons, sale badges, and warning messages. It creates urgency and draws the eye faster than any other color. Use sparingly — too much red can feel aggressive.'
  },
  orange: {

    psychology: 'Orange combines the energy of red with the warmth of yellow. It represents enthusiasm, creativity, and adventure. It\'s associated with optimism and stimulates appetite, which is why many food brands use it.',
    history: 'The color orange was named after the fruit, not the other way around. Before the 16th century, English speakers called it "geoluhread" (yellow-red). Orange became a symbol of Dutch royalty after William of Orange led the Netherlands.',
    funFacts: [
      'There is no single English word that perfectly rhymes with "orange" — though "door hinge" comes close.',
      'Orange traffic cones were invented in 1940 and have been an international safety symbol ever since.',
      'Saffron, the most expensive spice in the world, gives Buddhist monks\' robes their distinctive orange hue.',
      'The Golden Gate Bridge is actually painted "International Orange," not red as many people believe.'
    ],
    inDesign: 'Orange works brilliantly for subscription buttons, creative portfolios, and food-related branding. It\'s energetic without being as aggressive as red. Brands like Fanta, Nickelodeon, and Hermès leverage orange effectively.'
  },
  yellow: {

    psychology: 'Yellow is the color of sunshine, happiness, and intellectual energy. It stimulates the left (analytical) side of the brain and is the most visible color in the spectrum, making it ideal for attention-grabbing designs.',
    history: 'In ancient Egypt, yellow was associated with gold, the sun god Ra, and eternity. Egyptian tomb paintings extensively used yellow ochre. The pigment "Indian Yellow" was historically made from the urine of cows fed only mango leaves — a practice banned in 1908.',
    funFacts: [
      'Vincent van Gogh was famous for his obsessive use of chrome yellow, which appears throughout "Sunflowers" and "Starry Night."',
      'Yellow taxi cabs were introduced in 1907 because a study found yellow to be the most easily spotted color from a distance.',
      'In Japan, yellow represents courage and nobility, while in Egypt, it is the color of mourning.',
      'Post-it Notes were originally supposed to be white — the yellow was a manufacturing coincidence that became iconic.'
    ],
    inDesign: 'Yellow demands attention in designs but should be used carefully. Pure yellow on white is nearly invisible, and overuse can cause visual fatigue. Best used for highlights, warnings, and accent elements. Brands like IKEA, McDonald\'s, and Snapchat use yellow masterfully.'
  },
  green: {

    psychology: 'Green is the color of nature, balance, and renewal. It\'s the easiest color for the human eye to process, which is why it\'s associated with calmness and stability. Green also signals safety, growth, and permission (green lights).',
    history: 'In the 18th century, a vivid green pigment called "Scheele\'s Green" became wildly popular in wallpapers and fabric — but it was made with arsenic, and reportedly killed hundreds of people, potentially including Napoleon Bonaparte. The "green room" in theaters has been a tradition since the Restoration era.',
    funFacts: [
      'Night vision goggles display in green because the human eye can distinguish more shades of green (about 500) than any other color.',
      'The Statue of Liberty appears green due to the oxidation of its copper surface over time — it was originally brown.',
      'Green is the most common color in national flags worldwide, appearing in about 75% of them.',
      'In the Middle Ages, green dyes were extremely unstable and faded quickly, making green clothing a sign of wealth because it required constant re-dyeing.'
    ],
    inDesign: 'Green communicates eco-friendliness, health, and financial success. It\'s the go-to color for "success" states, confirmation buttons, and sustainability branding. Spotify, Starbucks, and WhatsApp all build their identity around green.'
  },
  teal: {

    psychology: 'Teal bridges the calming properties of blue with the renewal energy of green. It represents sophistication, creativity, and emotional balance. Teal is perceived as trustworthy yet modern — less corporate than navy, more refined than cyan.',
    history: 'Teal takes its name from the Eurasian teal bird, which has a distinctive teal-colored stripe around its eye. The color gained significant popularity in the Art Deco movement of the 1920s and has been a favorite in interior design ever since.',
    funFacts: [
      'Teal is the official awareness color for ovarian cancer, PTSD, and food allergies.',
      'The combination of teal and coral has been one of the most popular color pairings in modern web design since 2018.',
      'Ancient Egyptians valued teal-colored turquoise stones and used them as protective amulets.',
      'Teal was named an official color by Crayola in 1990, relatively late compared to primary colors.'
    ],
    inDesign: 'Teal is a versatile powerhouse in design — sophisticated enough for corporate brands yet creative enough for startups. It works as both a background and accent color. Canva, Vimeo, and numerous tech startups use teal to convey innovation and trust.'
  },
  blue: {

    psychology: 'Blue is the world\'s most universally liked color. It represents trust, loyalty, wisdom, and confidence. It lowers heart rate and blood pressure, creating a calming effect. This is why banks, tech companies, and social media platforms overwhelmingly choose blue.',
    history: 'Blue was historically one of the rarest and most expensive pigments. Ultramarine blue, made from lapis lazuli mined in Afghanistan, was worth more than gold during the Renaissance. Artists like Vermeer used it sparingly. Interestingly, many ancient languages, including Greek and Japanese, had no distinct word for blue.',
    funFacts: [
      'Facebook is blue because Mark Zuckerberg is red-green colorblind — blue is the color he sees best.',
      'Blue is the least common color in natural foods, which is why blue plates are recommended for dieters — food appears less appealing on them.',
      'The "blue screen of death" (BSOD) was originally designed by Microsoft\'s Steve Ballmer.',
      'Studies show that blue-colored street lights have been associated with reduced crime rates in cities like Glasgow and Tokyo.'
    ],
    inDesign: 'Blue is the safest choice for building trust in brands. It\'s the dominant color in tech (Facebook, Twitter/X, LinkedIn, IBM, Intel, Samsung). Use darker blues for professionalism and lighter blues for friendliness. Avoid it for food brands.'
  },
  purple: {

    psychology: 'Purple combines the stability of blue with the energy of red. It\'s associated with luxury, creativity, mysticism, and royalty. Purple stimulates imagination and spirituality, making it popular in creative and premium brand contexts.',
    history: 'Tyrian purple, made from the mucus of Murex sea snails, was the most expensive dye in the ancient world — 10,000 snails produced just 1 gram of dye. It was exclusively reserved for Roman emperors and Byzantine royalty. The phrase "born to the purple" originated from this era.',
    funFacts: [
      'Purple was literally worth more than gold per gram in ancient times due to the labor-intensive extraction of Tyrian purple.',
      'Queen Elizabeth I forbade anyone except royalty from wearing purple in 16th-century England.',
      'The Purple Heart military decoration was originally designed by George Washington in 1782.',
      'Ultra Violet was Pantone\'s Color of the Year in 2018, representing creativity and counter-cultural thinking.'
    ],
    inDesign: 'Purple works perfectly for luxury brands, creative agencies, and products targeting imagination. Cadbury, Twitch, Hallmark, and Yahoo all build identity through purple. Lighter purples (lavender) feel gentle and romantic; darker purples feel regal and mysterious.'
  },
  pink: {

    psychology: 'Pink represents compassion, nurturing, and playfulness. Lighter pinks convey sweetness and romance, while hot pinks communicate energy, confidence, and fun. Pink has a physiologically calming effect on the viewer.',
    history: 'Pink was actually considered a masculine color until the 1940s — it was seen as a "small red," a strong and decisive color. Blue was considered delicate and feminine. The gender association we know today was largely created by marketing campaigns in the mid-20th century.',
    funFacts: [
      'Baker-Miller Pink (also called "Drunk-Tank Pink") literally reduces aggression. Studies showed prisoners became calmer when placed in pink rooms.',
      'The word "pink" originally referred to a flower (Dianthus) whose petals have a frilled edge, as if cut by "pinking shears."',
      'Flamingos aren\'t naturally pink — they turn pink from the beta-carotene in the shrimp and algae they eat.',
      'Pink is one of the most controversial colors in design. Millennial pink (a muted, dusty pink) dominated fashion and interior design from 2015 to 2020.'
    ],
    inDesign: 'Pink is versatile: bubblegum pinks work for youthful, playful brands (T-Mobile, Barbie), while dusty/muted pinks create sophisticated, modern aesthetics. Hot pink conveys boldness and contemporary edge. Pair with dark grays or navy for contrast.'
  },
  brown: {

    psychology: 'Brown represents earthiness, reliability, warmth, and stability. It evokes feelings of comfort and security, connecting viewers to nature and organic foundations. Brown is honest and unpretentious.',
    history: 'Brown is one of the oldest pigments — umber (raw and burnt) has been used since prehistoric times. "Mummy brown" was a real paint pigment from the 16th to 19th century, literally made by grinding up Egyptian mummies. When Pre-Raphaelite painter Edward Burne-Jones discovered this, he gave his tube a proper burial.',
    funFacts: [
      'UPS trademarked their specific shade of brown (Pullman Brown) in 1998 — "What can Brown do for you?" is one of the most recognizable brand slogans.',
      'The original name of the color in Old English was "brun," meaning dark or gloomy.',
      'Sepia, the warm brown tone used in vintage photography, comes from the ink of the cuttlefish.',
      'Brown M&Ms don\'t have a different flavor — but Van Halen famously used them as a quality-control test in their concert rider.'
    ],
    inDesign: 'Brown conveys authenticity, heritage, and organic quality. It\'s essential for coffee brands, leather goods, outdoor brands, and vintage aesthetics. Pair with cream, gold, or forest green for sophisticated palettes. Too much brown can feel dull — use it as a grounding accent.'
  },
  black: {

    psychology: 'Black represents power, elegance, sophistication, and mystery. It\'s the ultimate in luxury and authority. Black creates depth and contrast, making other colors pop. It can also represent formality, seriousness, and exclusivity.',
    history: 'Black has been worn as a color of power since ancient Egypt, where it symbolized fertility and the Nile\'s rich soil. In Renaissance Europe, black became the color of judicial authority and clerical power. Coco Chanel revolutionized fashion in 1926 with the "little black dress."',
    funFacts: [
      'Vantablack, developed by Surrey NanoSystems, absorbs 99.965% of visible light — making objects appear as flat black holes. Artist Anish Kapoor controversially purchased exclusive artistic rights to it.',
      'Pierre-Auguste Renoir once called black "the queen of colors."',
      'In Japan, black is a color of formality and mystery. In most Western cultures, it represents mourning, but in some African cultures, red is the color of mourning.',
      'The "Black Friday" retail event originated because it represented the day stores\' accounts moved from "in the red" (loss) to "in the black" (profit).'
    ],
    inDesign: 'Black is the backbone of luxury branding — Chanel, Nike, Apple, and Prada all use black prominently. It provides maximum contrast and makes every other color pop. In UI design, pure black (#000000) can cause eye strain; dark grays (#1a1a1a to #2d2d2d) are preferred for dark modes.'
  },
  white: {

    psychology: 'White represents purity, simplicity, cleanliness, and space. It creates a sense of openness and allows other design elements to breathe. White is the color of minimalism, clarity, and new beginnings.',
    history: 'White has been a symbol of purity in Western culture for millennia. In many Asian cultures, however, white is the color of mourning and death. Lead white, used for cosmetics and paint for thousands of years, was known to be toxic — yet people continued using it for beauty well into the 19th century. Titanium white replaced it in the 20th century.',
    funFacts: [
      'The White House was painted white to cover scorch marks from when British forces burned it in 1814.',
      'Apple\'s iconic use of white space (literally and figuratively) revolutionized tech product design in the early 2000s.',
      'Snow appears white because the many tiny ice crystals scatter all wavelengths of light equally.',
      'The concept of "whitespace" in design — the deliberate use of empty space — is considered one of the most powerful design tools and is heavily used by luxury brands.'
    ],
    inDesign: 'White space (negative space) is a designer\'s best friend. It improves readability, creates visual hierarchy, and signals premium quality. Apple, Google, and many luxury fashion houses rely on generous white space. For UI, #FFFFFF on screens emits the most light — consider off-whites (#F8FAFC, #FAFAFA) for softer backgrounds.'
  },
  gray: {

    psychology: 'Gray represents neutrality, balance, and sophistication. It\'s practical, timeless, and conservative. Gray can feel calming and professional, but too much can appear dull or indecisive. It\'s the perfect supporting color.',
    history: 'Named from the Old English "grǣg," gray has always been a neutral force in art. Payne\'s grey, a popular and beloved artists\' pigment, was invented by the 18th-century artist William Payne. It\'s a subtle, blue-tinted dark gray still widely used in watercolor painting.',
    funFacts: [
      'The human eye can distinguish approximately 500 different shades of gray.',
      'In American English it\'s "gray" and in British English it\'s "grey" — but there\'s no consensus on which is "correct."',
      'Gray is the most popular car color worldwide — about 34% of all cars sold are silver/gray.',
      'In design, the term "accessible gray" refers to finding the perfect gray that meets WCAG contrast guidelines against both white and colored backgrounds.'
    ],
    inDesign: 'Gray is the workhorse of design. It\'s used for text body, borders, backgrounds, icons, and disabled states. The best designers master the art of "warm grays" (slightly brown/yellow tinted) vs "cool grays" (slightly blue tinted) to set mood. Cool grays feel tech-forward; warm grays feel inviting.'
  }
};

/* ---- Initialize Tool ---- */
document.addEventListener('DOMContentLoaded', async () => {
  // Load color database from JSON
  await loadColorDatabase();

  initColorTabs();
  initColorPicker();
  initInputListeners();

  // Default: show a nice purple
  updateColor(99, 102, 241);
});

/* ---- Tab Switching ---- */
function initColorTabs() {
  const tabs = document.querySelectorAll('.color-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      document.querySelectorAll('.color-input-panel').forEach(p => p.classList.remove('active'));
      const target = document.getElementById(tab.dataset.target);
      if (target) target.classList.add('active');
    });
  });
}

/* ---- Native Color Picker ---- */
function initColorPicker() {
  const picker = document.getElementById('color-picker');
  if (!picker) return;

  picker.addEventListener('input', (e) => {
    const hex = e.target.value.replace('#', '');
    const rgb = hexToRgb(hex);
    updateColor(rgb.r, rgb.g, rgb.b);
    syncAllInputs(rgb.r, rgb.g, rgb.b);
  });
}

/* ---- Input Listeners ---- */
function initInputListeners() {
  // HEX input
  const hexInput = document.getElementById('hex-input');
  if (hexInput) {
    hexInput.addEventListener('input', (e) => {
      let val = e.target.value.replace('#', '').trim();
      if (val.length === 3 || val.length === 6) {
        if (/^[0-9A-Fa-f]+$/.test(val)) {
          const rgb = hexToRgb(val);
          updateColor(rgb.r, rgb.g, rgb.b);
          syncInputsExcept('hex', rgb.r, rgb.g, rgb.b);
        }
      }
    });

    hexInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        let val = hexInput.value.replace('#', '').trim();
        if (/^[0-9A-Fa-f]{3,6}$/.test(val)) {
          const rgb = hexToRgb(val);
          updateColor(rgb.r, rgb.g, rgb.b);
          syncInputsExcept('hex', rgb.r, rgb.g, rgb.b);
        }
      }
    });
  }

  // RGB inputs
  ['rgb-r', 'rgb-g', 'rgb-b'].forEach(id => {
    const input = document.getElementById(id);
    if (input) {
      input.addEventListener('input', () => {
        const r = clamp(parseInt(document.getElementById('rgb-r').value) || 0, 0, 255);
        const g = clamp(parseInt(document.getElementById('rgb-g').value) || 0, 0, 255);
        const b = clamp(parseInt(document.getElementById('rgb-b').value) || 0, 0, 255);
        updateColor(r, g, b);
        syncInputsExcept('rgb', r, g, b);
      });
    }
  });

  // CMYK inputs
  ['cmyk-c', 'cmyk-m', 'cmyk-y', 'cmyk-k'].forEach(id => {
    const input = document.getElementById(id);
    if (input) {
      input.addEventListener('input', () => {
        const c = clamp(parseInt(document.getElementById('cmyk-c').value) || 0, 0, 100);
        const m = clamp(parseInt(document.getElementById('cmyk-m').value) || 0, 0, 100);
        const y = clamp(parseInt(document.getElementById('cmyk-y').value) || 0, 0, 100);
        const k = clamp(parseInt(document.getElementById('cmyk-k').value) || 0, 0, 100);
        const rgb = cmykToRgb(c, m, y, k);
        updateColor(rgb.r, rgb.g, rgb.b);
        syncInputsExcept('cmyk', rgb.r, rgb.g, rgb.b);
      });
    }
  });
}

/* ---- Sync all input fields ---- */
function syncAllInputs(r, g, b) {
  syncInputsExcept('', r, g, b);
}

function syncInputsExcept(except, r, g, b) {
  const hex = rgbToHex(r, g, b);
  const cmyk = rgbToCmyk(r, g, b);

  if (except !== 'hex') {
    const hexInput = document.getElementById('hex-input');
    if (hexInput) hexInput.value = '#' + hex;
  }

  if (except !== 'rgb') {
    const rEl = document.getElementById('rgb-r');
    const gEl = document.getElementById('rgb-g');
    const bEl = document.getElementById('rgb-b');
    if (rEl) rEl.value = r;
    if (gEl) gEl.value = g;
    if (bEl) bEl.value = b;
  }

  if (except !== 'cmyk') {
    const cEl = document.getElementById('cmyk-c');
    const mEl = document.getElementById('cmyk-m');
    const yEl = document.getElementById('cmyk-y');
    const kEl = document.getElementById('cmyk-k');
    if (cEl) cEl.value = cmyk.c;
    if (mEl) mEl.value = cmyk.m;
    if (yEl) yEl.value = cmyk.y;
    if (kEl) kEl.value = cmyk.k;
  }

  // Update native color picker
  const picker = document.getElementById('color-picker');
  if (picker) picker.value = '#' + hex;
}

/* ---- Main Update Function ---- */
function updateColor(r, g, b) {
  const hex = rgbToHex(r, g, b);
  const hsl = rgbToHsl(r, g, b);
  const cmyk = rgbToCmyk(r, g, b);
  const nearest = findNearestColor(r, g, b);
  const family = getColorFamily(r, g, b);

  // Update swatch
  const swatch = document.getElementById('color-swatch');
  if (swatch) {
    swatch.style.backgroundColor = '#' + hex;
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    swatch.style.color = luminance > 0.5 ? '#000' : '#fff';
  }

  // Update hex on swatch
  const swatchHex = document.getElementById('swatch-hex');
  if (swatchHex) swatchHex.textContent = '#' + hex;

  // Update color name
  const nameEl = document.getElementById('color-name');
  if (nameEl) nameEl.textContent = nearest.name;

  // Update match info
  const matchEl = document.getElementById('match-info');
  if (matchEl) {
    if (nearest.isExact) {
      matchEl.textContent = '✓ Exact match';
      matchEl.style.color = 'var(--success)';
    } else {
      const accuracy = Math.max(0, 100 - (nearest.distance / 5)).toFixed(1);
      matchEl.textContent = `≈ Closest match (${accuracy}% similar) from ${COLOR_NAMES_DB.length}+ colors`;
      matchEl.style.color = 'var(--text-muted)';
    }
  }

  // Update color values
  updateValueDisplay('val-hex', '#' + hex);
  updateValueDisplay('val-rgb', `rgb(${r}, ${g}, ${b})`);
  updateValueDisplay('val-hsl', `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`);
  updateValueDisplay('val-cmyk', `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`);

  // Update facts
  updateFacts(family, nearest.name);
}

function updateValueDisplay(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

/* ---- Update Facts Section ---- */
function updateFacts(family, colorName) {
  const facts = COLOR_FACTS[family];
  if (!facts) return;

  const factsContainer = document.getElementById('color-facts-content');
  if (!factsContainer) return;

  factsContainer.innerHTML = `
    <div class="fact-category">
      <h4>Color Psychology</h4>
      <p>${facts.psychology}</p>
    </div>
    <div class="fact-category">
      <h4>Historical Background</h4>
      <p>${facts.history}</p>
    </div>
    <div class="fact-category">
      <h4>Interesting Facts about ${capitalize(family)}</h4>
      <ul>
        ${facts.funFacts.map(f => `<li>${f}</li>`).join('')}
      </ul>
    </div>
    <div class="fact-category">
      <h4>In Design & Branding</h4>
      <p>${facts.inDesign}</p>
    </div>
  `;
}

/* ---- Utilities ---- */
function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/* ---- Copy Color Value ---- */
function copyColorValue(elementId) {
  const el = document.getElementById(elementId);
  if (!el) return;
  const text = el.textContent;

  const copyBtn = el.closest('.color-value-item')?.querySelector('.color-value-copy');
  copyToClipboard(text, copyBtn);
}
