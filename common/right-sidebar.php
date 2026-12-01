<?php
$bottomRowRendered = true;
?>
<!-- ============ ROW 3: BOTTOM ADS & RELATED TOOLS (Horizontal, Non-Sidebar) ============ -->
<section class="row3-bottom-wrap" aria-label="Sponsored and Related Tools">
  <!-- Transparent Freely Rendered Ad Slot -->
  <div class="bottom-ad-row">
    <ins class="adsbygoogle"
         style="display:block"
         data-ad-client="ca-pub-5727264568055843"
         data-ad-slot="6745908570"
         data-ad-format="auto"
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
        global $tools, $toolData;
        $rsToolsArray = $tools ?? [];
        $relatedTools = [];

        if (isset($toolData) && isset($toolData['category'])) {
            $currentCat = $toolData['category'];
            $currentId = $toolData['id'];
            $catTools = array_values(array_filter(
                $rsToolsArray,
                fn($t) => $t['category'] === $currentCat && $t['id'] !== $currentId && $t['status'] === 'live'
            ));
            if (!empty($catTools)) {
                shuffle($catTools);
                $relatedTools = array_slice($catTools, 0, 3);
            }
        }

        if (count($relatedTools) < 3) {
            $liveTools = array_values(array_filter($rsToolsArray, function($t) use ($relatedTools, $toolData) {
                if ($t['status'] !== 'live') return false;
                if (isset($toolData) && $t['id'] === $toolData['id']) return false;
                foreach ($relatedTools as $rt) {
                    if ($rt['id'] === $t['id']) return false;
                }
                return true;
            }));
            shuffle($liveTools);
            $needed = 3 - count($relatedTools);
            $relatedTools = array_merge($relatedTools, array_slice($liveTools, 0, $needed));
        }

        foreach ($relatedTools as $rTool):
            $rName = htmlspecialchars($rTool['name']);
            $rDesc = htmlspecialchars($rTool['description'] ?? '');
            $rUrl = $rTool['url'];
            if (strpos($rUrl, 'http') !== 0) {
                $rUrl = '/tools/' . ltrim($rUrl, '/');
            }
            $rUrl = htmlspecialchars($rUrl);
      ?>
      <a href="<?= $rUrl ?>" class="related-tool-card">
        <div class="related-tool-top">
          <div class="related-tool-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path></svg>
          </div>
          <span class="mkd-badge">Free Tool</span>
        </div>
        <h3><?= $rName ?></h3>
        <?php if ($rDesc): ?>
          <p><?= $rDesc ?></p>
        <?php endif; ?>
        <span class="related-tool-link">Open Tool <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg></span>
      </a>
      <?php endforeach; ?>
    </div>
  </div>
</section>
