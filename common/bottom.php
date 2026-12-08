    <!-- ============ FOOTER ============ -->
    <footer class="main-footer" style="grid-area: footer;">
      <div class="footer-links-grid">
        <div class="footer-col">
          <h3 class="footer-heading">Tools Category</h3>
          <ul class="footer-list">
            <?php 
            global $categories, $tools, $directoryTools;
            if (isset($categories) && isset($tools)) {
                $rsDirList = $directoryTools ?? [];
                foreach ($categories as $catSlug => $cat) {
                    $hasLive = function_exists('countAllLiveInCategory')
                        ? countAllLiveInCategory($catSlug, $tools, $rsDirList) > 0
                        : countLiveTools($catSlug, $tools) > 0;
                    if ($hasLive) {
                        echo '<li><a href="/tools/' . htmlspecialchars($catSlug) . '">' . htmlspecialchars($cat['name']) . '</a></li>';
                    }
                }
            }
            ?>
          </ul>
        </div>
        <div class="footer-col">
          <h3 class="footer-heading">Quick Links</h3>
          <ul class="footer-list">
            <li><a href="https://mukeshkdesigns.com">Main Website</a></li>
            <li><a href="https://mukeshkdesigns.com/blogs/">Read Blog</a></li>
            <li><a href="/tools/contact-us">Support / Help</a></li>
            <li><a href="/tools/sitemap.xml">Sitemap</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h3 class="footer-heading">Important Pages</h3>
          <ul class="footer-list">
            <li><a href="/tools/about-us">About Us</a></li>
            <li><a href="/tools/contact-us">Contact Us</a></li>
            <li><a href="/tools/privacy-policy">Privacy Policy</a></li>
            <li><a href="/tools/terms-of-service">Terms of Service</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <p>&copy; <?= date('Y') ?> Mukesh K Designs. All rights reserved. Free design & marketing tools.</p>
      </div>
    </footer>

  <!-- Sidebar Overlay (mobile) -->
  <div class="sidebar-overlay" id="sidebar-overlay"></div>

  <script src="<?= htmlspecialchars(assetUrl('/tools/js/app.js')) ?>"></script>
  </div>
</body>
</html>
