/* ===== js/history.js ===== */
/* ============ HISTORY MODULE ============ */
var TextQR = TextQR || {};

/**
 * Safe localStorage JSON parse with fallback.
 */
function safeJsonParse(key, fallback) {
    try {
        var data = localStorage.getItem(key);
        return data ? JSON.parse(data) : fallback;
    } catch (e) {
        console.warn('[TextQR] Failed to parse ' + key + ' from localStorage:', e);
        return fallback;
    }
}

/**
 * Safe localStorage JSON stringify with error handling.
 */
function safeJsonSet(key, value, maxItems) {
    try {
        localStorage.setItem(key, JSON.stringify(value.slice(0, maxItems || 50)));
        return true;
    } catch (e) {
        console.warn('[TextQR] Failed to save ' + key + ' to localStorage:', e);
        return false;
    }
}

TextQR.History = (function() {
    function add(type, text) {
        if (!TextQR.Config.get('historyEnabled')) return;
        // Store the ORIGINAL text — no stripping, because textContent rendering is already safe
        var data = safeJsonParse('textqr_history_data', []);
        data.unshift({ type: type, text: text, time: Date.now() });
        var maxHistory = (TextQR.Config.defaults && TextQR.Config.defaults.maxHistory) || 50;
        safeJsonSet('textqr_history_data', data, maxHistory);
    }

    function render() {
        var list = document.getElementById('historyList');
        var count = document.getElementById('historyCount');
        var clearBtn = document.getElementById('clearHistoryBtn');
        var filter = TextQR.Config.get('historyFilter') || 'all';
        var data = safeJsonParse('textqr_history_data', []);

        if (filter !== 'all') data = data.filter(function(i) { return i.type === filter; });

        if (!TextQR.Config.get('historyEnabled') || data.length === 0) {
            list.innerHTML = '';
            var emptyDiv = document.createElement('div');
            emptyDiv.className = 'history-empty';
            var emojiDiv = document.createElement('div');
            emojiDiv.className = 'emoji';
            emojiDiv.textContent = '📭';
            var textDiv = document.createElement('div');
            textDiv.textContent = !TextQR.Config.get('historyEnabled') ? 'Enable history in settings' : 'No items yet';
            emptyDiv.appendChild(emojiDiv);
            emptyDiv.appendChild(textDiv);
            list.appendChild(emptyDiv);
            count.textContent = '';
            clearBtn.style.display = 'none';
            return;
        }

        count.textContent = data.length + ' item' + (data.length > 1 ? 's' : '');
        clearBtn.style.display = 'block';

        list.innerHTML = '';

        // Per-item try-catch so one bad entry doesn't break the entire list
        data.forEach(function(item) {
            try {
                var displayText = item.text.length > 40 ? item.text.substring(0, 40) + '...' : item.text;
                var entry = document.createElement('div');
                entry.className = 'history-item';

                var content = document.createElement('div');
                content.className = 'history-item-content';

                var itemText = document.createElement('div');
                itemText.className = 'history-item-text';
                itemText.textContent = displayText; // SAFE — textContent never executes HTML

                var itemTime = document.createElement('div');
                itemTime.className = 'history-item-time';
                itemTime.textContent = TextQR.UI.formatTime(item.time);

                content.appendChild(itemText);
                content.appendChild(itemTime);

                var typeSpan = document.createElement('span');
                typeSpan.className = 'history-item-type type-' + item.type;
                typeSpan.textContent = item.type;

                entry.appendChild(content);
                entry.appendChild(typeSpan);

                // Store original text in dataset for copy — no string interpolation
                entry.dataset.text = item.text;
                entry.addEventListener('click', function() {
                    TextQR.UI.copyToClipboard(this.dataset.text);
                });

                list.appendChild(entry);
            } catch (e) {
                console.warn('[TextQR] Skipping corrupted history entry:', e);
            }
        });
    }

    function copyItem(text) {
        TextQR.UI.copyToClipboard(text);
    }

    function clear() {
        localStorage.removeItem('textqr_history_data');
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