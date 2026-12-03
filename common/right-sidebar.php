<?php
$bottomRowRendered = true;
?>
<!-- ============ ROW 3: BOTTOM ADS & RELATED TOOLS (Horizontal, Non-Sidebar) ============ -->
<section class="row3-bottom-wrap" aria-label="Sponsored and Related Tools">
  <!-- Transparent Freely Rendered Ad Slot -->
  <div class="bottom-ad-row">
    <ins class="adsbygoogle"
         style="display:block;width:100%;min-height:90px;"
         data-ad-client="ca-pub-5727264568055843"
         data-ad-slot="6745908570"
         data-ad-format="horizontal"
         data-full-width-responsive="true"></ins>
    <script>
         (adsbygoogle = window.adsbygoogle || []).push({});
    </script>
  </div>

  <!-- Related Tools Horizontal Grid -->
  <div class="related-tools-section">
    <div class="related-tools-header">
      <h2>Related Tools</h2>
      <a href="/tools">View all tools <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg></a>
    </div>
    <div class="related-tools-grid">
      <?php
        global $tools, $directoryTools, $toolData, $categorySlug;
        $rsBuiltin = $tools ?? [];
        $rsDir = $directoryTools ?? [];
        $currentId = $toolData['id'] ?? '';
        $currentCat = $toolData['category'] ?? ($categorySlug ?? '');
        $isCategoryPage = empty($toolData) && !empty($categorySlug);

        // Build normalized pool of built-in tools and curated listings
        $pool = [];
        foreach ($rsBuiltin as $t) {
            if (($t['status'] ?? '') !== 'live') continue;
            $tHref = strpos($t['url'], 'http') === 0 || strpos($t['url'], '/') === 0
                ? $t['url']
                : '/tools/' . ltrim($t['url'], '/');
            $pool[] = [
                'id' => $t['id'],
                'name' => $t['name'],
                'description' => $t['description'] ?? '',
                'category' => $t['category'] ?? '',
                'url' => $tHref,
                'kind' => 'builtin',
                'badge' => 'Free Tool',
                'badge_class' => 'dir-badge-builtin',
                'cta' => 'Open Tool',
                'favicon' => '',
                'initial' => strtoupper(substr($t['name'], 0, 1)),
            ];
        }
        foreach ($rsDir as $d) {
            if (($d['status'] ?? '') !== 'live') continue;
            $pricing = strtolower($d['pricing'] ?? 'free');
            $domain = function_exists('getDomainFromUrl') ? getDomainFromUrl($d['website_url'] ?? '') : '';
            $pool[] = [
                'id' => $d['id'],
                'name' => $d['name'],
                'description' => $d['tagline'] ?? '',
                'category' => $d['category'] ?? '',
                'url' => '/tools/' . $d['id'],
                'kind' => 'directory',
                'badge' => function_exists('formatPricingLabel') ? formatPricingLabel($pricing) : ucfirst($pricing),
                'badge_class' => 'dir-pricing-' . $pricing,
                'cta' => 'Read Guide',
                'favicon' => $domain ? 'https://www.google.com/s2/favicons?domain=' . urlencode($domain) . '&sz=64' : '',
                'initial' => strtoupper(substr($d['name'], 0, 1)),
            ];
        }

        $relatedItems = [];
        if ($isCategoryPage) {
            // On category pages, showcase tools from OTHER categories so it doesn't repeat items right above
            $others = array_values(array_filter($pool, fn($i) => $i['category'] !== $currentCat));
            shuffle($others);
            $relatedItems = array_slice($others, 0, 3);
        } else {
            // On tool pages, prioritize items from the same category first, excluding self
            $sameCat = array_values(array_filter($pool, fn($i) => $i['category'] === $currentCat && $i['id'] !== $currentId));
            if (!empty($sameCat)) {
                shuffle($sameCat);
                $relatedItems = array_slice($sameCat, 0, 3);
            }
            if (count($relatedItems) < 3) {
                $pickedIds = array_column($relatedItems, 'id');
                $pickedIds[] = $currentId;
                $remaining = array_values(array_filter($pool, fn($i) => !in_array($i['id'], $pickedIds, true)));
                shuffle($remaining);
                $relatedItems = array_merge($relatedItems, array_slice($remaining, 0, 3 - count($relatedItems)));
            }
        }

        foreach ($relatedItems as $rItem):
      ?>
      <a href="<?= htmlspecialchars($rItem['url']) ?>" class="related-tool-card">
        <div class="related-tool-top">
          <div class="related-tool-icon" data-initial="<?= htmlspecialchars($rItem['initial']) ?>">
            <?php if ($rItem['kind'] === 'directory' && $rItem['favicon'] !== ''): ?>
              <img src="<?= htmlspecialchars($rItem['favicon']) ?>" alt="" width="20" height="20" loading="lazy" onerror="this.remove();">
              <span class="dir-favicon-fallback"><?= htmlspecialchars($rItem['initial']) ?></span>
            <?php else: ?>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path></svg>
            <?php endif; ?>
          </div>
          <span class="mkd-badge <?= htmlspecialchars($rItem['badge_class']) ?>"><?= htmlspecialchars($rItem['badge']) ?></span>
        </div>
        <h3><?= htmlspecialchars($rItem['name']) ?></h3>
        <?php if (!empty($rItem['description'])): ?>
          <p><?= htmlspecialchars($rItem['description']) ?></p>
        <?php endif; ?>
        <span class="related-tool-link"><?= htmlspecialchars($rItem['cta']) ?> <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg></span>
      </a>
      <?php endforeach; ?>
    </div>
  </div>
</section>
