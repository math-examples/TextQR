/* ============ CONFIG MODULE ============ */
var TextQR = TextQR || {};

TextQR.Config = (function() {
    var defaults = {
        theme: 'neutral',
        historyEnabled: false,
        hapticEnabled: true,
        historyFilter: 'all',
        maxHistory: 50
    };

    function get(key) {
        var val = localStorage.getItem('textqr_' + key);
        if (val === null) return defaults[key];
        if (val === 'true') return true;
        if (val === 'false') return false;
        return val;
    }

    function set(key, val) {
        localStorage.setItem('textqr_' + key, val);
    }

    function getHistory() {
        try { return JSON.parse(localStorage.getItem('textqr_history_data') || '[]'); }
        catch(e) { return []; }
    }

    function setHistory(data) {
        localStorage.setItem('textqr_history_data', JSON.stringify(data.slice(0, defaults.maxHistory)));
    }

    return { get: get, set: set, getHistory: getHistory, setHistory: setHistory, defaults: defaults };
})();