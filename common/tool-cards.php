<?php
/**
 * Shared Card Renderers for Built-in Tools & Curated Directory Listings
 */

function renderBuiltinToolCard(array $tool): void {
    $tUrl = strpos($tool['url'], '/') === 0 ? $tool['url'] : '/tools/' . ltrim($tool['url'], '/');
    $searchBlob = strtolower($tool['name'] . ' ' . ($tool['description'] ?? '') . ' built-in free');
    $subcat = $tool['subcategory'] ?? 'other';
?>
  <a href="<?= htmlspecialchars($tUrl) ?>"
     class="tool-card animate-in"
     id="tool-<?= htmlspecialchars($tool['id']) ?>"
     data-kind="builtin"
     data-pricing="free"
     data-subcat="<?= htmlspecialchars($subcat) ?>"
     data-search="<?= htmlspecialchars($searchBlob) ?>">
    <div class="dir-card-top">
      <span class="mkd-badge dir-badge-builtin">Free Tool</span>
      <span class="dir-card-domain">Run in browser</span>
    </div>
    <h3><?= htmlspecialchars($tool['name']) ?></h3>
    <p><?= htmlspecialchars($tool['description']) ?></p>
    <span class="tool-card-link">Use Tool <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg></span>
  </a>
<?php
}

function renderDirectoryToolCard(array $item): void {
    $detailUrl = '/tools/' . $item['id'];
    $rawUrl = $item['website_url'] ?? '#';
    $extUrl = function_exists('getOutboundToolUrl') ? getOutboundToolUrl($rawUrl) : $rawUrl;
    $domain = getDomainFromUrl($rawUrl);
    $pricing = strtolower($item['pricing'] ?? 'free');
    $pricingLabel = formatPricingLabel($pricing);
    $initial = strtoupper(substr($item['name'], 0, 1));
    $tagsStr = implode(' ', $item['tags'] ?? []);
    $searchBlob = strtolower($item['name'] . ' ' . ($item['tagline'] ?? '') . ' ' . $domain . ' ' . $tagsStr . ' ' . $pricingLabel);
    $faviconUrl = $domain ? 'https://www.google.com/s2/favicons?domain=' . urlencode($domain) . '&sz=64' : '';
    $subcat = $item['subcategory'] ?? 'other';
?>
  <div class="tool-card dir-card animate-in"
       id="dir-<?= htmlspecialchars($item['id']) ?>"
       data-kind="directory"
       data-pricing="<?= htmlspecialchars($pricing) ?>"
       data-subcat="<?= htmlspecialchars($subcat) ?>"
       data-search="<?= htmlspecialchars($searchBlob) ?>">
    <div class="dir-card-top">
      <div class="dir-card-brand">
        <span class="dir-favicon-wrap" data-initial="<?= htmlspecialchars($initial) ?>">
          <?php if ($faviconUrl !== ''): ?>
            <img src="<?= htmlspecialchars($faviconUrl) ?>" alt="" loading="lazy" width="20" height="20" onerror="this.remove();">
          <?php endif; ?>
          <span class="dir-favicon-fallback"><?= htmlspecialchars($initial) ?></span>
        </span>
        <span class="dir-card-domain"><?= htmlspecialchars($domain) ?></span>
      </div>
      <span class="mkd-badge dir-pricing-<?= htmlspecialchars($pricing) ?>"><?= htmlspecialchars($pricingLabel) ?></span>
    </div>
    <h3><a href="<?= htmlspecialchars($detailUrl) ?>" class="dir-card-title-link"><?= htmlspecialchars($item['name']) ?></a></h3>
    <p><?= htmlspecialchars($item['tagline']) ?></p>
    <div class="dir-card-footer">
      <a href="<?= htmlspecialchars($detailUrl) ?>" class="tool-card-link">Read Guide <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg></a>
      <a href="<?= htmlspecialchars($extUrl) ?>"
         target="_blank"
         rel="noopener noreferrer nofollow"
         class="dir-ext-btn"
         title="Visit <?= htmlspecialchars($item['name']) ?>"
         aria-label="Visit <?= htmlspecialchars($item['name']) ?>">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
      </a>
    </div>
  </div>
<?php
}
