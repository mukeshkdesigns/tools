<?php
/**
 * Shared UI Partials for Lottie Tools
 * Keeps upload dropzone, preview card, empty canvas, and download controls uniform across all Lottie modules.
 */

function renderLottieToolSwitcher(string $activeSlug): void {
    $items = [
        'json-to-mp4-converter'     => 'Lottie to MP4',
        'lottie-to-webm-converter'  => 'Lottie to WebM',
        'json-to-gif-converter'     => 'Lottie to GIF',
        'lottie-to-apng-converter'  => 'Lottie to APNG',
        'lottie-json-optimizer'     => 'Lottie JSON Optimizer',
        'lottie-json-inspector'     => 'Lottie JSON Inspector',
        'lottie-background-remover' => 'Lottie Background Remover',
        'jitter-watermark-remover'  => 'Jitter Watermark Remover',
    ];
?>
    <div class="lottie-tool-switcher">
      <label for="lottie-tool-switcher-select" class="lottie-switcher-label">Switch tool</label>
      <select id="lottie-tool-switcher-select" class="lottie-switcher-select" data-tool-switcher aria-label="Switch Lottie tool">
        <?php foreach ($items as $slug => $label): ?>
          <option value="/tools/<?= htmlspecialchars($slug) ?>"<?= $slug === $activeSlug ? ' selected' : '' ?>><?= htmlspecialchars($label) ?></option>
        <?php endforeach; ?>
      </select>
    </div>
<?php
}

function renderLottieUploadDropzone(string $subtitle, string $wrapperId = 'upload-section'): void {
?>
      <div id="<?= htmlspecialchars($wrapperId) ?>" class="jitter-upload-wrap">
        <div id="drop-zone" class="editor-dropzone is-stretch">
          <div id="drop-zone-default">
            <div class="dropzone-icon-wrap">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
            </div>
            <h3 class="dropzone-title">Upload your Lottie JSON</h3>
            <p class="dropzone-subtitle"><?= htmlspecialchars($subtitle) ?></p>
            <span class="dropzone-browse-pill">Choose .JSON File</span>
          </div>
          <div id="drop-zone-loaded" style="display: none; align-items: center; justify-content: center; gap: 0.75rem; text-align: left;">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0; color: var(--text-color);"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
            <div>
              <strong style="display: block; font-size: 0.88rem; color: var(--text-color);">Upload Another File</strong>
              <span style="display: block; font-size: 0.78rem; color: var(--subtext);">Drop or click here to upload another .json</span>
            </div>
          </div>
          <input type="file" id="json-file-input" accept=".json,application/json" style="display: none;">
        </div>
        <p id="error-msg" style="color: var(--error); font-size: var(--text-sm); margin-top: var(--space-3); display: none; text-align: center;"></p>
      </div>
<?php
}

function renderLottieFileInfoCard(): void {
?>
      <div id="before-preview-wrap" class="preview-file-card" style="display: none;">
        <div id="file-details-card" class="uploaded-file-list">
          <div class="uploaded-file-row">
            <span class="uploaded-file-icon">JSON</span>
            <div class="uploaded-file-meta">
              <span class="uploaded-file-name" id="detail-filename">-</span>
              <span class="uploaded-file-size" id="detail-filesize">-</span>
            </div>
          </div>
        </div>
      </div>
<?php
}

function renderLottieSourcePreview(string $playerId = 'lottie-preview', bool $solidBg = false, string $frameExtraClass = 'direct-video-frame'): void {
    $frameClass = 'editor-preview-frame checkerboard-stage'
        . ($solidBg ? ' solid-bg-stage' : '')
        . ($frameExtraClass !== '' ? ' ' . htmlspecialchars($frameExtraClass) : '');
?>
        <!-- Source Lottie Preview (Shown after upload, before conversion) -->
        <div id="preview-source-wrap" style="display: none; width: 100%; flex: 1; flex-direction: column;">
          <div id="before-preview-frame" class="<?= $frameClass ?>">
            <div id="source-aspect-box" class="source-aspect-box">
              <lottie-player id="<?= htmlspecialchars($playerId) ?>" background="transparent" speed="1" style="width: 100%; height: 100%;" loop autoplay></lottie-player>
            </div>
          </div>
        </div>
<?php
}

function renderLottieBeforePreviewCard(string $playerId = 'lottie-preview', bool $solidBg = false, string $middleSlotHtml = ''): void {
    $frameClass = 'editor-preview-frame checkerboard-stage before-compact' . ($solidBg ? ' solid-bg-stage' : '');
?>
      <div id="before-preview-wrap" class="preview-file-card" style="display: none;">
        <div class="uploaded-preview-wrap">
          <div id="before-preview-frame" class="<?= $frameClass ?>">
            <lottie-player id="<?= htmlspecialchars($playerId) ?>" background="transparent" speed="1" style="width: 100%; height: 100%;" loop autoplay></lottie-player>
          </div>
        </div>
        <?= $middleSlotHtml ?>
        <div id="file-details-card" class="uploaded-file-list">
          <div class="uploaded-file-row">
            <span class="uploaded-file-icon">JSON</span>
            <div class="uploaded-file-meta">
              <span class="uploaded-file-name" id="detail-filename">-</span>
              <span class="uploaded-file-size" id="detail-filesize">-</span>
            </div>
          </div>
        </div>
      </div>
<?php
}

function renderLottieEmptyPreviewState(string $badge, string $title, string $subtitle, string $iconSvg, bool $stretch = true): void {
    $emptyStyle = $stretch ? 'padding: 0; flex: 1;' : '';
    $tileStyle = $stretch ? 'flex: 1; width: 100%;' : '';
?>
        <div id="preview-empty-state" class="editor-empty-state"<?= $emptyStyle ? ' style="' . $emptyStyle . '"' : '' ?>>
          <div class="editor-empty-tile single"<?= $tileStyle ? ' style="' . $tileStyle . '"' : '' ?>>
            <span class="mkd-badge" style="position: absolute; top: 10px; left: 10px;"><?= htmlspecialchars($badge) ?></span>
            <div class="editor-empty-icon">
              <?= $iconSvg ?>
            </div>
            <span class="editor-empty-label" id="empty-preview-title"><?= htmlspecialchars($title) ?></span>
            <span class="editor-empty-sub" id="empty-preview-sub"><?= htmlspecialchars($subtitle) ?></span>
          </div>
        </div>
<?php
}

function renderLottieDownloadButton(string $label, string $wrapId = 'output-download-wrap', string $labelId = ''): void {
?>
      <div id="<?= htmlspecialchars($wrapId) ?>" style="display: none;">
        <button type="button" id="download-btn" class="btn btn-primary btn-full">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          <?php if ($labelId !== ''): ?>
            <span id="<?= htmlspecialchars($labelId) ?>"><?= htmlspecialchars($label) ?></span>
          <?php else: ?>
            <?= htmlspecialchars($label) ?>
          <?php endif; ?>
        </button>
      </div>
<?php
}

