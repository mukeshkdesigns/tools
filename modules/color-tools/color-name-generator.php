<?php
require_once __DIR__ . '/../../data/tools_registry.php';
$toolSlug = 'color-name-generator';
$content = getToolContent($toolSlug);
$toolData = array_filter($tools, fn($t) => $t['id'] === $toolSlug);
$toolData = !empty($toolData) ? array_values($toolData)[0] : null;

$pageTitle = ($content['meta']['title'] ?? '') ?: 'Color Name Generator — Find Any Color\'s Name from HEX, RGB, CMYK | Mukesh K Designs Tools';
$isTool = true; 
$toolName = $toolData['name'] ?? 'Color Name Generator';
$moduleCss = 'color-name-generator';
$breadcrumbs = [
    ['name' => 'Home', 'url' => '/tools'],
    ['name' => 'Color Tools', 'url' => '/tools/color-tools']
];
include 'common/header.php';
?>
<!-- Tool Header (Left-aligned Title + Right Banner Ad) -->
<div class="tool-header has-ad">
  <div class="tool-header-text">
    <h1><?= htmlspecialchars($toolName) ?></h1>
    <p class="tool-tagline"><?= htmlspecialchars($content['page']['tagline'] ?? $toolData['description'] ?? 'Enter any HEX, RGB, or CMYK color code to instantly discover its name, history, and fascinating facts.') ?></p>
  </div>
  <?php include __DIR__ . '/../../common/tool-header-ad.php'; ?>
</div>

<main class="main-content" style="grid-area: main;">

<!-- ===================== ROW 2: TOOL WORKING AREA (Left: Color Input, Right: Live Preview) ===================== -->
<div class="tool-area editor-shell" id="tool-area">
  <div class="editor-workspace">

    <!-- Left Column: Color Inputs -->
    <section class="editor-controls-panel" aria-label="Color Input Controls">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title">Enter a Color</h2>
        <span class="mkd-badge">HEX / RGB / CMYK</span>
      </div>

      <div class="editor-settings-box">
        <span class="editor-section-label">1. Quick Pick</span>
        <div class="color-picker-wrapper" style="margin-bottom: 0;">
          <input type="color" id="color-picker" value="#6366f1" aria-label="Visual color picker">
          <div class="color-picker-text">
            <strong>Quick Pick</strong> &mdash; Click the swatch to visually select any color
          </div>
        </div>
      </div>

      <div class="editor-settings-box">
        <span class="editor-section-label">2. Color Code</span>
        <!-- Input Mode Tabs -->
        <div class="color-input-tabs">
          <button type="button" class="color-tab active" data-target="panel-hex">HEX</button>
          <button type="button" class="color-tab" data-target="panel-rgb">RGB</button>
          <button type="button" class="color-tab" data-target="panel-cmyk">CMYK</button>
        </div>

        <!-- HEX Panel -->
        <div class="color-input-panel active" id="panel-hex">
          <div class="input-group">
            <label for="hex-input">HEX Color Code</label>
            <input type="text" id="hex-input" value="#6366F1" placeholder="#FF5733" maxlength="7" autocomplete="off">
            <span class="input-hint">Enter a HEX code like #FF5733 or FF5733</span>
          </div>
        </div>

        <!-- RGB Panel -->
        <div class="color-input-panel" id="panel-rgb">
          <div class="input-group">
            <label>RGB Values (0&ndash;255)</label>
            <div class="input-row">
              <div>
                <input type="number" id="rgb-r" min="0" max="255" value="99" placeholder="R">
                <span class="input-hint">Red</span>
              </div>
              <div>
                <input type="number" id="rgb-g" min="0" max="255" value="102" placeholder="G">
                <span class="input-hint">Green</span>
              </div>
              <div>
                <input type="number" id="rgb-b" min="0" max="255" value="241" placeholder="B">
                <span class="input-hint">Blue</span>
              </div>
            </div>
          </div>
        </div>

        <!-- CMYK Panel -->
        <div class="color-input-panel" id="panel-cmyk">
          <div class="input-group">
            <label>CMYK Values (0&ndash;100%)</label>
            <div class="input-row">
              <div>
                <input type="number" id="cmyk-c" min="0" max="100" value="59" placeholder="C">
                <span class="input-hint">Cyan</span>
              </div>
              <div>
                <input type="number" id="cmyk-m" min="0" max="100" value="58" placeholder="M">
                <span class="input-hint">Magenta</span>
              </div>
              <div>
                <input type="number" id="cmyk-y" min="0" max="100" value="0" placeholder="Y">
                <span class="input-hint">Yellow</span>
              </div>
              <div>
                <input type="number" id="cmyk-k" min="0" max="100" value="5" placeholder="K">
                <span class="input-hint">Key (Black)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Right Column: Live Swatch & Color Values -->
    <section class="editor-preview-panel" aria-label="Color Name Preview">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title">Color Match</h2>
        <span class="mkd-badge">Live Preview</span>
      </div>

      <div class="editor-stage" style="justify-content: flex-start;">
        <div class="color-result" id="color-result">
          <!-- Color Preview -->
          <div class="color-preview-card">
            <div class="color-swatch" id="color-swatch" style="background-color: #6366F1;">
              <span class="color-swatch-hex" id="swatch-hex">#6366F1</span>
            </div>
            <div class="color-name-display">
              <h2 id="color-name">Vivid Violet</h2>
              <span class="match-info" id="match-info">&approx; Closest match</span>
            </div>
          </div>

          <!-- Color Values -->
          <div class="color-values-card">
            <div class="color-value-item" onclick="copyColorValue('val-hex')">
              <span class="color-value-label">HEX</span>
              <span class="color-value-text" id="val-hex">#6366F1</span>
              <span class="color-value-copy">Copy</span>
            </div>
            <div class="color-value-item" onclick="copyColorValue('val-rgb')">
              <span class="color-value-label">RGB</span>
              <span class="color-value-text" id="val-rgb">rgb(99, 102, 241)</span>
              <span class="color-value-copy">Copy</span>
            </div>
            <div class="color-value-item" onclick="copyColorValue('val-hsl')">
              <span class="color-value-label">HSL</span>
              <span class="color-value-text" id="val-hsl">hsl(239, 84%, 67%)</span>
              <span class="color-value-copy">Copy</span>
            </div>
            <div class="color-value-item" onclick="copyColorValue('val-cmyk')">
              <span class="color-value-label">CMYK</span>
              <span class="color-value-text" id="val-cmyk">cmyk(59%, 58%, 0%, 5%)</span>
              <span class="color-value-copy">Copy</span>
            </div>
          </div>
        </div>
      </div>
    </section>

  </div>

  <!-- ===== ROW 3 PART 1: COLOR FACTS (Full-width Horizontal Card) ===== -->
  <div class="color-facts" id="color-facts">
    <div class="color-facts-header">
      About This Color
    </div>
    <div class="color-facts-body" id="color-facts-content">
      <!-- Dynamically populated by JS -->
    </div>
  </div>
</div>

<?php include __DIR__ . '/../../common/tool-content.php'; ?>

<script src="<?= htmlspecialchars(assetUrl('/tools/js/color-names-db.js')) ?>"></script>
<script src="<?= htmlspecialchars(assetUrl('/tools/js/tools/color-name-generator.js')) ?>"></script>
</main>
<?php include 'common/bottom.php'; ?>
