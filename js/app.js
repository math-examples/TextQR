/* ============ APP BOOTSTRAP ============ */
var TextQR = TextQR || {};

TextQR.App = (function() {
    function init() {
        TextQR.UI.initTheme();
        TextQR.Settings.init();

        // Tab clicks
        document.querySelectorAll('.tab-btn').forEach(function(btn) {
            btn.addEventListener('click', function() { TextQR.UI.switchTab(this.dataset.tab); });
        });

        // Generate
        document.getElementById('generateBtn').addEventListener('click', TextQR.Generator.generate);
        document.getElementById('saveBtn').addEventListener('click', TextQR.Generator.saveImage);
        document.getElementById('shareBtn').addEventListener('click', TextQR.Generator.share);

        // Scan
        document.getElementById('scanBtn').addEventListener('click', TextQR.Scanner.start);
        document.getElementById('stopScanBtn').addEventListener('click', TextQR.Scanner.stop);
        document.getElementById('copyScanBtn').addEventListener('click', TextQR.Scanner.copyResult);
        document.getElementById('openLinkBtn').addEventListener('click', TextQR.Scanner.openLink);
        // Image upload for local QR scanning
TextQR.Scanner.initUpload();

        // History filter
        document.querySelectorAll('#historyFilter .segment-btn').forEach(function(b) {
            b.addEventListener('click', function() { TextQR.History.setFilter(this.dataset.filter); });
        });
        document.getElementById('clearHistoryBtn').addEventListener('click', TextQR.History.clear);

        // Theme selector
        document.querySelectorAll('.theme-option').forEach(function(el) {
            el.addEventListener('click', function() { TextQR.UI.setTheme(this.dataset.theme); });
        });

        // Settings toggles
        document.getElementById('historyToggle').addEventListener('change', TextQR.Settings.toggleHistory);
        document.getElementById('hapticToggle').addEventListener('change', TextQR.Settings.toggleHaptic);
    }

    return { init: init };
})();

/* ============ BOOT ============ */
document.addEventListener('DOMContentLoaded', function() {
    TextQR.App.init();
});

// Prevent zoom on double tap (iOS)
var lastTouchEnd = 0;
document.addEventListener('touchend', function(e) {
    var now = Date.now();
    if (now - lastTouchEnd <= 300) e.preventDefault();
    lastTouchEnd = now;
}, false);