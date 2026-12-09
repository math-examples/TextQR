/* ===== js/ui.js ===== */
/* ============ UI MODULE ============ */
var TextQR = TextQR || {};
TextQR.UI = (function() {
function showToast(msg) {
    var toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function() { toast.classList.remove('show'); }, 2500);
}
function switchTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(function(t) { t.classList.remove('active'); });
    document.querySelectorAll('.tab-btn').forEach(function(t) { t.classList.remove('active'); });
    document.getElementById(tabName).classList.add('active');
    document.querySelector('.tab-btn[data-tab="' + tabName + '"]').classList.add('active');
    if (tabName === 'history') TextQR.History.render();
    if (tabName !== 'scan') TextQR.Scanner.stop();
}
function haptic() {
    if (TextQR.Config.get('hapticEnabled') && navigator.vibrate) {
        navigator.vibrate(50);
    }
}
function formatTime(ts) {
    var diff = Date.now() - ts;
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return Math.floor(diff/60000) + 'm ago';
    if (diff < 86400000) return Math.floor(diff/3600000) + 'h ago';
    return new Date(ts).toLocaleDateString();
}
function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    TextQR.Config.set('theme', theme);
    document.querySelectorAll('.theme-option').forEach(function(el) {
        el.classList.toggle('active', el.dataset.theme === theme);
    });
}
function initTheme() {
    var theme = TextQR.Config.get('theme');
    setTheme(theme || 'neutral');
}

/* ============ CLIPBOARD — file:// COMPATIBLE ============ */
function copyToClipboard(text) {
    // Try modern API first (works on https and localhost)
    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(function() {
                showToast('Copied! 📋');
            }).catch(function() {
                copyFallback(text);
            });
            return;
        }
    } catch(e) {
        // clipboard not available, fall through
    }
    // Fallback for file:// and older browsers
    copyFallback(text);
}

function copyFallback(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;left:0;top:0;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    try {
        document.execCommand('copy');
        showToast('Copied! 📋');
    } catch(e) {
        showToast('Copy failed 😢');
    }
    document.body.removeChild(ta);
}

return {
    showToast: showToast,
    switchTab: switchTab,
    haptic: haptic,
    formatTime: formatTime,
    setTheme: setTheme,
    initTheme: initTheme,
    copyToClipboard: copyToClipboard
};
})();