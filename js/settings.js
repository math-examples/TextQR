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
        TextQR.UI.showToast(enabled ? 'History enabled 📝' : 'History disabled 🔒');
        if (!enabled) { TextQR.Config.setHistory([]); }
    }

    function toggleHaptic() {
        TextQR.Config.set('hapticEnabled', document.getElementById('hapticToggle').checked);
    }

    return { init: init, toggleHistory: toggleHistory, toggleHaptic: toggleHaptic };
})();