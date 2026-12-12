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
    var exportBtn = document.getElementById('exportHistoryBtn');
    var importBtn = document.getElementById('importHistoryBtn');
    var actionsRow = document.getElementById('historyActions');
    if (!list) return;
    var filter = TextQR.Config.get('historyFilter') || 'all';
    var data = safeJsonParse('textqr_history_data', []);
    if (filter !== 'all') data = data.filter(function(i) { return i.type === filter; });

    // Show/hide action buttons
var historyEnabled = TextQR.Config.get('historyEnabled');
var hasData = historyEnabled && data.length > 0;

// Actions row: show whenever history is enabled (even if empty, so Import stays visible)
if (actionsRow) actionsRow.style.display = historyEnabled ? 'flex' : 'none';

// Clear & Export: only show when there's data
if (clearBtn) clearBtn.style.display = hasData ? 'block' : 'none';
if (exportBtn) exportBtn.style.display = hasData ? 'block' : 'none';

// Import: always show when history is enabled (works even after full reset)
if (importBtn) importBtn.style.display = historyEnabled ? 'block' : 'none';

// ✅ NEW: Set localized text (emoji + translation)
if (exportBtn) exportBtn.innerHTML = '📤 ' + TextQR.I18n.t('export_all');
if (importBtn) importBtn.innerHTML = '📥 ' + TextQR.I18n.t('import_all');
if (clearBtn) clearBtn.innerHTML = '🗑 ' + TextQR.I18n.t('clear_all');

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
      return;
    }
    if (count) {
      var n = data.length;
      count.textContent = n === 1 ? TextQR.I18n.t('item_count_singular') : TextQR.I18n.t('item_count_plural', {n: n});
    }
    list.innerHTML = '';
    data.forEach(function(item) {
      try {
        var displayText = item.text.length > 40 ? item.text.substring(0, 40) + '...' : item.text;
        var entry = document.createElement('div');
        entry.className = 'history-item';
        entry.dataset.time = item.time;
        entry.dataset.text = item.text;

        // ✅ Delete button (hidden behind)
        var deleteBtn = document.createElement('div');
        deleteBtn.className = 'history-item-delete';
        deleteBtn.innerHTML = '🗑';
        deleteBtn.title = TextQR.I18n.t('delete_item') || 'Delete';
        deleteBtn.addEventListener('click', function(e) {
          e.stopPropagation();
          deleteItem(item.time, item.text);
        });

        // ✅ Content wrapper (slides over)
        var wrapper = document.createElement('div');
        wrapper.className = 'history-item-wrapper';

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
        typeSpan.textContent = item.type === 'generate' ? TextQR.I18n.t('filter_generate') : TextQR.I18n.t('filter_scan');

        wrapper.appendChild(content);
        wrapper.appendChild(typeSpan);

        entry.appendChild(deleteBtn);
        entry.appendChild(wrapper);

        // ✅ Swipe-to-delete touch handlers
        attachSwipeHandlers(entry, wrapper);

        // ✅ Tap to view (only if not swiping)
        entry.addEventListener('click', function() {
          if (entry.dataset.swiped === 'true') {
            entry.dataset.swiped = 'false';
            return;
          }
          viewItem(item.text, item.type, item.time);
        });

        list.appendChild(entry);
      } catch (e) { console.warn('[TextQR] Skipping corrupted history entry:', e); }
    });
  }

  function copyItem(text) { TextQR.UI.copyToClipboard(text); }

  var isClearingHistory = false;
  function clear() {
    if (isClearingHistory) return;
    isClearingHistory = true;
    TextQR.Toast.confirm(
      (TextQR.I18n && TextQR.I18n.t && TextQR.I18n.t('clear_history_confirm')) || 'Clear all history? This cannot be undone.',
      function() {
        localStorage.removeItem('textqr_history_data');
        render();
        TextQR.UI.showToast('toast_history_cleared');
        isClearingHistory = false;
      },
      function() { isClearingHistory = false; }
    );
  }

  /* ============ EXPORT ALL HISTORY ============ */
  function exportAll() {
    var filter = TextQR.Config.get('historyFilter') || 'all';
    var data = safeJsonParse('textqr_history_data', []);
    if (filter !== 'all') data = data.filter(function(i) { return i.type === filter; });
    if (!data || data.length === 0) { TextQR.UI.showToast('toast_no_history_to_export'); return; }

    // Convert to human-readable format for export
    var exportData = data.map(function(item) {
      return {
        type: item.type,
        text: item.text,
        time: new Date(item.time).toISOString(), // ✅ Human-readable: "2024-01-15T12:34:56.000Z"
        date: new Date(item.time).toLocaleString() // ✅ Extra readable date for humans
      };
    });

    var json = JSON.stringify(exportData, null, 2);
    var blob = new Blob([json], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    var date = new Date().toISOString().slice(0, 10);
    var suffix = filter !== 'all' ? '-' + filter : '';
    a.download = 'textqr-history' + suffix + '-' + date + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    TextQR.UI.showToast('toast_history_exported');
  }

  /* ============ IMPORT ALL HISTORY ============ */
  function importAll(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function(e) {
      try {
        var imported = JSON.parse(e.target.result);
        if (!Array.isArray(imported)) { TextQR.UI.showToast('toast_import_invalid'); return; }

        var existing = safeJsonParse('textqr_history_data', []);
        var maxHistory = (TextQR.Config.defaults && TextQR.Config.defaults.maxHistory) || 50;
        var added = 0;

        imported.forEach(function(item) {
          // Validate item structure
          if (!item.text || !item.type) return;
          // Convert time back to timestamp if it's a string
          var time = typeof item.time === 'string' ? new Date(item.time).getTime() : (item.time || Date.now());
          // Avoid duplicates (same text + time within 1 second)
          var isDup = existing.some(function(ex) {
            return ex.text === item.text && Math.abs(ex.time - time) < 1000;
          });
          if (!isDup) {
            existing.unshift({ type: item.type, text: item.text, time: time });
            added++;
          }
        });

        // Trim to max
        existing = existing.slice(0, maxHistory);
        safeJsonSet('textqr_history_data', existing, maxHistory);
        render();
        TextQR.UI.showToast(added > 0 ? 'toast_history_imported' : 'toast_import_no_new');
      } catch (err) {
        console.warn('[TextQR] Import failed:', err);
        TextQR.UI.showToast('toast_import_failed');
      }
    };
    reader.readAsText(file);
  }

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
/* ============ SWIPE-TO-DELETE ============ */
  function attachSwipeHandlers(entry, wrapper) {
    var startX, startY, currentTranslate = 0, baseTranslate = 0;
    var isSwiping = false, isScrolling = false;
    var threshold = 60;   // px to trigger open/close
    var maxSwipe = -80;   // matches delete button width

    entry.addEventListener('touchstart', function(e) {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        // Capture current visual state (open = -80, closed = 0)
        baseTranslate = entry.dataset.swiped === 'true' ? maxSwipe : 0;
        isSwiping = false;
        isScrolling = false;
        wrapper.style.transition = 'none';
    }, { passive: true });

    entry.addEventListener('touchmove', function(e) {
        if (isScrolling) return;
        var dx = e.touches[0].clientX - startX;
        var dy = e.touches[0].clientY - startY;

        // Vertical scroll detection — bail out to let page scroll
        if (!isSwiping && Math.abs(dy) > Math.abs(dx)) {
            isScrolling = true;
            return;
        }

        if (!isScrolling) {
            isSwiping = true;
            e.preventDefault();
            // Add finger delta to the existing translate for true bidirectional drag
            currentTranslate = baseTranslate + dx;
            // Clamp between fully closed (0) and fully open (maxSwipe)
            if (currentTranslate > 0) currentTranslate = 0;
            if (currentTranslate < maxSwipe) currentTranslate = maxSwipe;
            wrapper.style.transform = 'translateX(' + currentTranslate + 'px)';
        }
    }, { passive: false });

    entry.addEventListener('touchend', function() {
        if (!isSwiping) return; // pure tap — do nothing, let click handlers fire
        wrapper.style.transition = 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
        // Decide final state based on where the user lifted their finger
        if (currentTranslate < -threshold) {
            wrapper.style.transform = 'translateX(' + maxSwipe + 'px)';
            entry.dataset.swiped = 'true';
        } else {
            wrapper.style.transform = 'translateX(0)';
            entry.dataset.swiped = 'false';
        }
    });
}

  function deleteItem(time, text) {
    var data = safeJsonParse('textqr_history_data', []);
    data = data.filter(function(i) { return !(i.time === time && i.text === text); });
    var maxHistory = (TextQR.Config.defaults && TextQR.Config.defaults.maxHistory) || 50;
    safeJsonSet('textqr_history_data', data, maxHistory);
    if (TextQR.UI && TextQR.UI.haptic) TextQR.UI.haptic();
    render();
    TextQR.UI.showToast('toast_item_deleted');
  }
  return {
    add: add, render: render, copyItem: copyItem,
    clear: clear, export: exportAll, import: importAll, // ✅ Export & Import
    setFilter: setFilter, viewItem: viewItem, hideModal: hideModal, initModal: initModal
  };
})();