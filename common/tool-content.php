<!-- ===================== ROW 3: AD & RELATED TOOLS ===================== -->
<?php include __DIR__ . '/right-sidebar.php'; ?>

<!-- ===================== DYNAMIC SEO CONTENT ===================== -->
<?php $seoData = $content['seoContent'] ?? ($content['content'] ?? null); ?>
<?php if (!empty($seoData) && is_array($seoData)): ?>
  <section class="seo-content w-richtext">
    <?php foreach ($seoData as $section): ?>
      <?php if (!empty($section['heading'])): ?>
        <h2><?= htmlspecialchars($section['heading']) ?></h2>
      <?php endif; ?>
      <?php if (!empty($section['paragraphs']) && is_array($section['paragraphs'])): ?>
        <?php foreach ($section['paragraphs'] as $para): ?>
          <?php
            $trimmedPara = ltrim((string)$para);
            if (preg_match('/^<(?:ul|ol|table|div|blockquote)\b/i', $trimmedPara)) {
              echo $para . "\n";
            } else {
              echo '<p>' . $para . '</p>' . "\n";
            }
          ?>
        <?php endforeach; ?>
      <?php endif; ?>
    <?php endforeach; ?>
  </section>
<?php elseif (!empty($seoData) && is_string($seoData)): ?>
  <section class="seo-content w-richtext">
    <?= $seoData ?>
  </section>
<?php endif; ?>

<!-- ===================== DYNAMIC FAQS ===================== -->
<?php if (!empty($content['faqs']) && is_array($content['faqs'])): ?>
  <section class="seo-content">
    <div class="faq-section">
      <h2><?= htmlspecialchars($content['faqHeading'] ?? 'Frequently Asked Questions') ?></h2>
      <?php foreach ($content['faqs'] as $faq): ?>
        <?php
          $faqQ = $faq['question'] ?? ($faq['q'] ?? '');
          $faqA = $faq['answer'] ?? ($faq['a'] ?? '');
          if ($faqQ === '' && $faqA === '') continue;
        ?>
        <div class="faq-item">
          <button type="button" class="faq-question">
            <span><?= htmlspecialchars($faqQ) ?></span>
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="faq-chevron"><polyline points="6 9 12 15 18 9"></polyline></svg>
          </button>
          <div class="faq-answer">
            <div class="faq-answer-inner">
              <?= $faqA ?>
            </div>
          </div>
        </div>
      <?php endforeach; ?>
    </div>
  </section>

  <!-- FAQ Schema -->
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      <?php 
        $schemaFaqs = [];
        foreach ($content['faqs'] as $faq) {
          $faqQ = $faq['question'] ?? ($faq['q'] ?? '');
          $faqA = $faq['answer'] ?? ($faq['a'] ?? '');
          if ($faqQ === '') continue;
          $cleanAnswer = strip_tags($faqA);
          $schemaFaqs[] = '{
            "@type": "Question",
            "name": ' . json_encode($faqQ) . ',
            "acceptedAnswer": {
              "@type": "Answer",
              "text": ' . json_encode($cleanAnswer) . '
            }
          }';
        }
        echo implode(',', $schemaFaqs);
      ?>
    ]
  }
  </script>
<?php endif; ?>
