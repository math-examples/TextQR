/* ===== js/history.js ===== */
/* ============ HISTORY MODULE ============ */
var TextQR = TextQR || {};
function safeJsonParse(key, fallback) {
try { var data = localStorage.getItem(key); return data ? JSON.parse(data) : fallback; }
catch (e) { console.warn('[TextQR] Failed to parse ' + key + ' from localStorage:', e); return fallback; }
}
function safeJsonSet(key, value, maxItems) {
try { localStorage.setItem(key, JSON.stringify(value.slice(0, maxItems || 50))); return true; }
catch (e) { console.warn('[TextQR] Failed to save ' + key + ' to localStorage:', e); return false; }
}
TextQR.History = (function() {
var currentFilter = 'all';
var currentViewText = '';
function add(type, text) {
if (!TextQR.Config.get('historyEnabled')) return;
var data = safeJsonParse('textqr_history_data', []);
data.unshift({ type: type, text: text, time: Date.now() });
var maxHistory = (TextQR.Config.defaults && TextQR.Config.defaults.maxHistory) || 50;
safeJsonSet('textqr_history_data', data, maxHistory);
}
function render() {
var list = document.getElementById('historyList');
var count = document.getElementById('historyCount');
var clearBtn = document.getElementById('clearHistoryBtn');
if (!list) return;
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
textDiv.textContent = !TextQR.Config.get('historyEnabled') ? TextQR.I18n.t('enable_history_hint') : TextQR.I18n.t('no_items');
emptyDiv.appendChild(emojiDiv);
emptyDiv.appendChild(textDiv);
list.appendChild(emptyDiv);
if (count) count.textContent = '';
if (clearBtn) clearBtn.style.display = 'none';
return;
}
if (count) {
var n = data.length;
count.textContent = n === 1 ? TextQR.I18n.t('item_count_singular') : TextQR.I18n.t('item_count_plural', {n: n});
}
if (clearBtn) clearBtn.style.display = 'block';
list.innerHTML = '';
data.forEach(function(item) {
try {
var displayText = item.text.length > 40 ? item.text.substring(0, 40) + '...' : item.text;
var entry = document.createElement('div');
entry.className = 'history-item';
var content = document.createElement('div');
content.className = 'history-item-content';
var itemText = document.createElement('div');
itemText.className = 'history-item-text';
itemText.textContent = displayText;
var itemTime = document.createElement('div');
itemTime.className = 'history-item-time';
itemTime.textContent = TextQR.UI.formatTime(item.time);
content.appendChild(itemText);
content.appendChild(itemTime);
var typeSpan = document.createElement('span');
typeSpan.className = 'history-item-type type-' + item.type;
// ✅ After — translate the type
typeSpan.textContent = item.type === 'generate' ? TextQR.I18n.t('filter_generate') : TextQR.I18n.t('filter_scan');
entry.appendChild(content);
entry.appendChild(typeSpan);
entry.dataset.text = item.text;
entry.addEventListener('click', function() { viewItem(item.text, item.type, item.time); });
list.appendChild(entry);
} catch (e) { console.warn('[TextQR] Skipping corrupted history entry:', e); }
});
}
function copyItem(text) { TextQR.UI.copyToClipboard(text); }
function clear() { localStorage.removeItem('textqr_history_data'); render(); TextQR.UI.showToast('toast_history_cleared'); }
function setFilter(filter) {
TextQR.Config.set('historyFilter', filter);
document.querySelectorAll('#historyFilter .segment-btn').forEach(function(b) { b.classList.toggle('active', b.dataset.filter === filter); });
render();
}
function viewItem(text, type, time) {
currentViewText = text;
var modal = document.getElementById('historyModal');
var backdrop = document.getElementById('historyModalBackdrop');
if (!modal || !backdrop) return;
var content = document.getElementById('modalContent');
var typeBadge = document.getElementById('modalTypeBadge');
var timeEl = document.getElementById('modalTime');
var charCount = document.getElementById('modalCharCount');
var linkIndicator = document.getElementById('modalLinkIndicator');
content.textContent = text;
typeBadge.textContent = type === 'generate' ? TextQR.I18n.t('filter_generate') : TextQR.I18n.t('filter_scan');
typeBadge.className = 'modal-type-badge type-' + type;
timeEl.textContent = TextQR.UI.formatTime(time);
var len = text.length;
charCount.textContent = len === 1 ? TextQR.I18n.t('characters_singular') : TextQR.I18n.t('characters_plural', {n: len});
var isLink = /^https?:\/\//i.test(text.trim());
linkIndicator.style.display = isLink ? 'inline' : 'none';
backdrop.classList.add('show');
modal.classList.add('show');
document.body.classList.add('modal-open');
if (TextQR.UI && TextQR.UI.haptic) TextQR.UI.haptic();
}
function hideModal() {
var modal = document.getElementById('historyModal');
var backdrop = document.getElementById('historyModalBackdrop');
if (!modal || !backdrop) return;
modal.classList.remove('show');
backdrop.classList.remove('show');
document.body.classList.remove('modal-open');
modal.style.transform = '';
modal.classList.remove('dragging');
}
function copyFromModal() {
if (!currentViewText) return;
TextQR.UI.copyToClipboard(currentViewText);
if (TextQR.Sparkle && typeof TextQR.Sparkle.burst === 'function') { TextQR.Sparkle.burst(document.getElementById('modalContent')); }
TextQR.UI.showToast('toast_copied');
setTimeout(function() { hideModal(); }, 500);
}
function initModal() {
var modal = document.getElementById('historyModal');
var backdrop = document.getElementById('historyModalBackdrop');
if (!modal || !backdrop) return;
var closeBtn = document.getElementById('modalCloseBtn');
var closeBtn2 = document.getElementById('modalCloseBtn2');
var copyBtn = document.getElementById('modalCopyBtn');
if (closeBtn) closeBtn.addEventListener('click', hideModal);
if (closeBtn2) closeBtn2.addEventListener('click', hideModal);
if (copyBtn) copyBtn.addEventListener('click', copyFromModal);
backdrop.addEventListener('click', hideModal);
var startY = 0, currentY = 0, isDragging = false;
modal.addEventListener('touchstart', function(e) {
if (e.target.closest('.modal-content')) return;
startY = e.touches[0].clientY;
isDragging = true;
modal.classList.add('dragging');
}, { passive: true });
modal.addEventListener('touchmove', function(e) {
if (e.target.closest('.modal-content')) return;
if (!isDragging) return;
currentY = e.touches[0].clientY - startY;
if (currentY > 0) modal.style.transform = 'translateY(' + currentY + 'px)';
e.preventDefault();
}, { passive: false });
modal.addEventListener('touchend', function() {
if (!isDragging) return;
isDragging = false;
modal.classList.remove('dragging');
if (currentY > 120) hideModal();
else modal.style.transform = '';
currentY = 0;
});
backdrop.addEventListener('touchmove', function(e) { e.preventDefault(); }, { passive: false });
}
return { add: add, render: render, copyItem: copyItem, clear: clear, setFilter: setFilter, viewItem: viewItem, hideModal: hideModal, initModal: initModal };
})();