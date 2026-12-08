<?php
if (!function_exists('assetUrl')) {
    require_once __DIR__ . '/../data/tools_registry.php';
}
$pageTitle = $pageTitle ?? 'Mukesh K Designs Tools';
$isHome = $isHome ?? false;
$wrapperClass = $isHome ? 'page-wrapper is-home' : 'page-wrapper';
$breadcrumbs = $breadcrumbs ?? [];
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  
  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-7QKZHLY5HY"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());

    gtag('config', 'G-7QKZHLY5HY');
  </script>
  <title><?= htmlspecialchars($pageTitle) ?></title>
  <?php
  $_metaDesc = !empty($metaDescription)
    ? $metaDescription
    : ($content['meta']['description'] ?? 'Free online tools for graphic designers, video editors, and marketers. Color tools, image converters, CSS generators, and more — all in your browser.');
  $_ogTitle = !empty($ogTitle)
    ? $ogTitle
    : ($content['meta']['ogTitle'] ?? $pageTitle);
  $_ogDesc = !empty($ogDescription)
    ? $ogDescription
    : ($content['meta']['ogDescription'] ?? $_metaDesc);
  ?>
  <meta name="description" content="<?= htmlspecialchars($_metaDesc) ?>">
  <meta name="author" content="Mukesh K Designs">
<?php
$currentPath = parse_url($_SERVER["REQUEST_URI"], PHP_URL_PATH);
$currentPath = rtrim($currentPath, '/');
if ($currentPath === '' || $currentPath === '/tools') {
    $canonicalUrl = 'https://mukeshkdesigns.com/tools/';
} else {
    $canonicalUrl = 'https://mukeshkdesigns.com' . $currentPath;
}
?>
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="<?= htmlspecialchars($canonicalUrl) ?>">
  <link rel="icon" type="image/webp" href="/tools/assets/logos/favicon.webp">

  <!-- Open Graph & Twitter -->
  <meta property="og:title" content="<?= htmlspecialchars($_ogTitle) ?>">
  <meta property="og:description" content="<?= htmlspecialchars($_ogDesc) ?>">
  <meta property="og:type" content="website">
  <meta property="og:url" content="<?= htmlspecialchars($canonicalUrl) ?>">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="<?= htmlspecialchars($_ogTitle) ?>">
  <meta name="twitter:description" content="<?= htmlspecialchars($_ogDesc) ?>">

  <!-- Schema.org - WebSite -->
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Mukesh K Designs Tools",
    "url": "https://mukeshkdesigns.com/tools",
    "description": "Free online tools for graphic designers, video editors, and marketers.",
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://mukeshkdesigns.com/tools?q={search_term_string}",
      "query-input": "required name=search_term_string"
    }
  }
  </script>

  <!-- Schema.org - SoftwareApplication (Tools Only) -->
  <?php if (!empty($isTool) && !empty($toolData)): ?>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": <?= json_encode($toolData['name'] ?? $pageTitle) ?>,
    "operatingSystem": "All",
    "applicationCategory": "BrowserApplication",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "description": <?= json_encode(!empty($content['meta']['description']) ? $content['meta']['description'] : ($toolData['description'] ?? 'Free online tool by Mukesh K Designs Tools.')) ?>,
    "url": <?= json_encode('https://mukeshkdesigns.com/tools/' . ($toolData['id'] ?? '')) ?>,
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": <?= json_encode((string)($content['meta']['ratingValue'] ?? '4.8')) ?>,
      "ratingCount": <?= json_encode((string)($content['meta']['ratingCount'] ?? '124')) ?>
    }
  }
  </script>
  <?php endif; ?>

  <!-- Schema.org - Breadcrumbs -->
  <?php if (!empty($breadcrumbs)): ?>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      <?php 
        $schemaBreadcrumbs = [];
        $position = 1;
        foreach ($breadcrumbs as $bc) {
          // Calculate absolute URL for breadcrumb
          $url = strpos($bc['url'], 'http') === 0 ? $bc['url'] : 'https://mukeshkdesigns.com' . $bc['url'];
          $schemaBreadcrumbs[] = '{
            "@type": "ListItem",
            "position": ' . $position . ',
            "name": ' . json_encode($bc['name']) . ',
            "item": ' . json_encode($url) . '
          }';
          $position++;
        }
        // Add current page as the last breadcrumb item if it's a tool or directory review
        if ((!empty($isTool) || !empty($isDirectoryItem)) && !empty($toolName)) {
           $schemaBreadcrumbs[] = '{
            "@type": "ListItem",
            "position": ' . $position . ',
            "name": ' . json_encode($toolName) . '
          }';
        }
        echo implode(',', $schemaBreadcrumbs);
      ?>
    ]
  }
  </script>
  <?php endif; ?>

  <!-- Fonts are now served locally via main.css for maximum performance -->

  <!-- Google AdSense (Global Fast Load) -->
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5727264568055843" crossorigin="anonymous"></script>

  <!-- Instant Theme Init (Light default, Dark if saved) -->
  <script>
    (function() {
      try {
        if (localStorage.getItem('mkd-tools-theme') === 'dark') {
          document.documentElement.setAttribute('data-theme', 'dark');
        }
      } catch (e) {}
    })();
  </script>

  <!-- Common CSS Styles (Combined to fix Render Blocking & LCP) -->
  <link rel="stylesheet" href="<?= htmlspecialchars(assetUrl('/tools/assets/css/common/main.css')) ?>">

  <!-- Dynamic Module CSS -->
  <?php 
  if (isset($moduleCss)) {
      $cssFilePath = __DIR__ . '/../assets/css/module/' . $moduleCss . '.css';
      if (file_exists($cssFilePath)) {
  ?>
    <link rel="stylesheet" href="<?= htmlspecialchars(assetUrl('/tools/assets/css/module/' . $moduleCss . '.css')) ?>">
  <?php 
      }
  } 
  ?>
</head>
<body>
  <div class="<?= $wrapperClass ?>" id="page-wrapper">
    <script>
      (function() {
        try {
          if (window.innerWidth > 1024 && localStorage.getItem('sidebar-collapsed') === 'true') {
            document.getElementById('page-wrapper').classList.add('sidebar-collapsed');
          }
        } catch (e) {}
      })();
    </script>
    <?php include __DIR__ . '/sidebar.php'; ?>

    <!-- ============ HEADER (ROW 1) ============ -->
    <header class="main-header">
      <div class="header-left">
        <button type="button" class="hamburger-btn" id="hamburger-btn" aria-label="Toggle navigation">
          <span></span><span></span><span></span>
        </button>
        <div class="header-breadcrumb">
          <?php if ($isHome): ?>
            <span class="current">All Tools</span>
          <?php else: ?>
            <div class="breadcrumb-container">
              <?php foreach($breadcrumbs as $crumb): ?>
                <a href="<?= htmlspecialchars($crumb['url']) ?>"><?= htmlspecialchars($crumb['name']) ?></a>
                <span class="separator">/</span>
              <?php endforeach; ?>
              <span class="current"><?= htmlspecialchars($toolName ?? $pageTitle) ?></span>
            </div>
          <?php endif; ?>
        </div>
      </div>

      <div class="header-actions">
        <a href="/tools" class="header-nav-link">All Tools</a>
        <a href="https://mukeshkdesigns.com" class="header-nav-link" target="_blank" rel="noopener">Main Website</a>
        <button type="button" class="theme-toggle" id="theme-toggle-btn" aria-label="Toggle Light/Dark theme" title="Toggle theme">
          <svg class="icon-moon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
          <svg class="icon-sun" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
        </button>
      </div>
    </header>

    <!-- ============ MAIN CONTENT / TOOL AREA ============ -->
