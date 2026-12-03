<?php
require_once __DIR__ . '/data/tools_registry.php';

if (PHP_SAPI !== 'cli') {
    header('Content-Type: application/xml; charset=utf-8');
}

$baseUrl = 'https://mukeshkdesigns.com/tools';
echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
   <url>
      <loc><?= $baseUrl ?>/</loc>
      <changefreq>daily</changefreq>
      <priority>1.0</priority>
   </url>
   <url>
      <loc><?= $baseUrl ?>/directory</loc>
      <changefreq>weekly</changefreq>
      <priority>0.9</priority>
   </url>

   <!-- Categories -->
<?php foreach ($categories as $catSlug => $cat): ?>
<?php if (countAllLiveInCategory($catSlug, $tools, $directoryTools) === 0) continue; ?>
   <url>
      <loc><?= $baseUrl . '/' . htmlspecialchars($catSlug) ?></loc>
      <changefreq>weekly</changefreq>
      <priority>0.9</priority>
   </url>
<?php endforeach; ?>

   <!-- Live Tools -->
<?php foreach ($tools as $tool): ?>
<?php if (($tool['status'] ?? '') !== 'live') continue; ?>
<?php $toolPath = strpos($tool['url'], '/') === 0 ? $tool['url'] : '/tools/' . ltrim($tool['url'], '/'); ?>
   <url>
      <loc>https://mukeshkdesigns.com<?= htmlspecialchars($toolPath) ?></loc>
<?php if (!empty($tool['added_date'])): ?>
      <lastmod><?= htmlspecialchars($tool['added_date']) ?></lastmod>
<?php endif; ?>
      <changefreq>monthly</changefreq>
      <priority>0.8</priority>
   </url>
<?php endforeach; ?>

   <!-- Curated Directory Listings -->
<?php foreach ($directoryTools as $dirTool): ?>
<?php if (($dirTool['status'] ?? '') !== 'live') continue; ?>
   <url>
      <loc><?= $baseUrl ?>/directory/<?= htmlspecialchars($dirTool['id']) ?></loc>
<?php if (!empty($dirTool['added_date'])): ?>
      <lastmod><?= htmlspecialchars($dirTool['added_date']) ?></lastmod>
<?php endif; ?>
      <changefreq>monthly</changefreq>
      <priority>0.75</priority>
   </url>
<?php endforeach; ?>
</urlset>
