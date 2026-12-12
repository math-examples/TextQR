/* ===== js/app.js ===== */
/* ============ APP BOOTSTRAP ============ */
var TextQR = TextQR || {};
TextQR.App = (function() {
function init() {
TextQR.Config.initLanguage();
TextQR.I18n.init();
TextQR.UI.initTheme();
TextQR.Settings.init();
TextQR.History.initModal();
TextQR.UI.bindLogoOptions();
// Reset button
var resetBtn = document.getElementById('resetAllDataBtn');
if (resetBtn) resetBtn.addEventListener('click', TextQR.Settings.resetAllData);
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
// History export
document.getElementById('exportHistoryBtn').addEventListener('click', TextQR.History.export);

// History import
var importHistoryBtn = document.getElementById('importHistoryBtn');
var importHistoryInput = document.getElementById('importHistoryInput');
if (importHistoryBtn && importHistoryInput) {
  importHistoryBtn.addEventListener('click', function() { importHistoryInput.click(); });
  importHistoryInput.addEventListener('change', function(e) {
    var file = e.target.files[0];
    if (file) TextQR.History.import(file);
    // Reset input so same file can be selected again
    this.value = '';
  });
}
// Theme selector
document.querySelectorAll('.theme-option').forEach(function(el) {
el.addEventListener('click', function() { TextQR.UI.setTheme(this.dataset.theme); });
});
// Language selector
var langBtns = document.querySelectorAll('#languageSelector .segment-btn');
langBtns.forEach(function(el) {
el.addEventListener('click', function() {
langBtns.forEach(function(b) { b.classList.remove('active'); });
this.classList.add('active');
TextQR.I18n.setLang(this.dataset.lang);
});
});
// Sync active language button
var activeLang = TextQR.I18n.getLang();
langBtns.forEach(function(b) {
b.classList.toggle('active', b.dataset.lang === activeLang);
});
// Settings toggles
document.getElementById('historyToggle').addEventListener('change', TextQR.Settings.toggleHistory);
document.getElementById('hapticToggle').addEventListener('change', TextQR.Settings.toggleHaptic);
// Apply i18n to DOM after everything is wired
TextQR.I18n.applyDOM();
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