/* ===== js/settings.js ===== */
/* ============ SETTINGS MODULE ============ */
var TextQR = TextQR || {};
TextQR.Settings = (function() {
function init() {
document.getElementById('historyToggle').checked = TextQR.Config.get('historyEnabled');
document.getElementById('hapticToggle').checked = TextQR.Config.get('hapticEnabled');
}
function toggleHistory() {
var enabled = document.getElementById('historyToggle').checked;
TextQR.Config.set('historyEnabled', enabled);
TextQR.UI.showToast(enabled ? 'toast_history_enabled' : 'toast_history_disabled');
if (!enabled) { TextQR.Config.setHistory([]); }
}
function toggleHaptic() {
TextQR.Config.set('hapticEnabled', document.getElementById('hapticToggle').checked);
}
var isResetting = false;

function resetAllData() {
    if (isResetting) return; // ✅ Prevent double-fire
    isResetting = true;
    
    TextQR.Toast.confirm(TextQR.I18n.t('reset_confirm'), function() {
        // Clear all TextQR localStorage keys
        Object.keys(localStorage).forEach(function(key) {
            if (key.indexOf('textqr') === 0) localStorage.removeItem(key);
        });
        localStorage.removeItem('history_data');
        localStorage.removeItem('logoImage');
        localStorage.removeItem('logoType');
        TextQR.Toast.show(TextQR.I18n.t('reset_done'), 'success', 4000);
        setTimeout(function() { location.reload(); }, 1500);
    }, function() {
        isResetting = false; // ✅ Re-enable if user cancels
    });
}
return { init: init, toggleHistory: toggleHistory, toggleHaptic: toggleHaptic, resetAllData: resetAllData };
})();