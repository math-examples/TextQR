/* ============ HISTORY MODULE ============ */
var TextQR = TextQR || {};

TextQR.History = (function() {
    function add(type, text) {
        if (!TextQR.Config.get('historyEnabled')) return;
        var data = TextQR.Config.getHistory();
        data.unshift({ type: type, text: text, time: Date.now() });
        TextQR.Config.setHistory(data);
    }

    function render() {
        var list = document.getElementById('historyList');
        var count = document.getElementById('historyCount');
        var clearBtn = document.getElementById('clearHistoryBtn');
        var filter = TextQR.Config.get('historyFilter') || 'all';
        var data = TextQR.Config.getHistory();

        if (filter !== 'all') data = data.filter(function(i) { return i.type === filter; });

        if (!TextQR.Config.get('historyEnabled') || data.length === 0) {
            list.innerHTML = '<div class="history-empty"><div class="emoji">📭</div><div>' + (!TextQR.Config.get('historyEnabled') ? 'Enable history in settings' : 'No items yet') + '</div></div>';
            count.textContent = ''; clearBtn.style.display = 'none';
            return;
        }

        count.textContent = data.length + ' item' + (data.length > 1 ? 's' : '');
        clearBtn.style.display = 'block';
        list.innerHTML = data.map(function(item) {
            var displayText = item.text.length > 40 ? item.text.substring(0, 40) + '...' : item.text;
            return '<div class="history-item" onclick="TextQR.History.copyItem(\'' + item.text.replace(/'/g, "\\'") + '\')">' +
                '<div class="history-item-content"><div class="history-item-text">' + displayText + '</div>' +
                '<div class="history-item-time">' + TextQR.UI.formatTime(item.time) + '</div></div>' +
                '<span class="history-item-type type-' + item.type + '">' + item.type + '</span></div>';
        }).join('');
    }

    function copyItem(text) {
        navigator.clipboard.writeText(text).then(function() { TextQR.UI.showToast('Copied! 📋'); });
    }

    function clear() {
        TextQR.Config.setHistory([]);
        render();
        TextQR.UI.showToast('History cleared 🗑');
    }

    function setFilter(filter) {
        TextQR.Config.set('historyFilter', filter);
        document.querySelectorAll('#historyFilter .segment-btn').forEach(function(b) {
            b.classList.toggle('active', b.dataset.filter === filter);
        });
        render();
    }

    return { add: add, render: render, copyItem: copyItem, clear: clear, setFilter: setFilter };
})();