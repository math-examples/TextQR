/* ===== js/ui.js ===== */
/* ============ UI MODULE ============ */
var TextQR = TextQR || {};
TextQR.UI = (function() {
function showToast(msg) {
  TextQR.Toast.show(msg);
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
if (diff < 60000) return TextQR.I18n ? TextQR.I18n.t('just_now') : 'Just now';
if (diff < 3600000) return TextQR.I18n ? TextQR.I18n.t('time_minutes', {n: Math.floor(diff/60000)}) : Math.floor(diff/60000) + 'm ago';
if (diff < 86400000) return TextQR.I18n ? TextQR.I18n.t('time_hours', {n: Math.floor(diff/3600000)}) : Math.floor(diff/3600000) + 'h ago';
return TextQR.I18n ? TextQR.I18n.t('time_days', {n: Math.floor(diff/86400000)}) : Math.floor(diff/86400000) + 'd ago';
}
/* ============ THEME — apply without saving ============ */
function applyTheme(theme) {
document.documentElement.setAttribute('data-theme', theme);
document.querySelectorAll('.theme-option').forEach(function(el) {
el.classList.toggle('active', el.dataset.theme === theme);
});
}
/* ============ THEME — apply AND save (user action only) ============ */
function setTheme(theme) {
applyTheme(theme);
TextQR.Config.set('theme', theme);
}
function initTheme() {
var theme = TextQR.Config.get('theme');
if (theme) { applyTheme(theme); } else { applyTheme('neutral'); }
}
/* ============ CLIPBOARD — file:// COMPATIBLE ============ */
function copyToClipboard(text) {
try {
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(text).then(function() {
showToast('toast_copied');
}).catch(function() { copyFallback(text); });
return;
}
} catch(e) {}
copyFallback(text);
}
function copyFallback(text) {
var ta = document.createElement('textarea');
ta.value = text;
ta.style.cssText = 'position:fixed;left:0;top:0;opacity:0;';
document.body.appendChild(ta);
ta.select();
try { document.execCommand('copy'); showToast('toast_copied'); }
catch(e) { showToast('toast_copy_failed'); }
document.body.removeChild(ta);
}
function bindLogoOptions() {
// Logo type segment
document.querySelectorAll('.logo-type-segment .segment-btn').forEach(function(btn) {
btn.addEventListener('click', function() {
document.querySelectorAll('.logo-type-segment .segment-btn').forEach(function(b) { b.classList.remove('active'); });
this.classList.add('active');
var type = this.dataset.logoType;
TextQR.Config.set('logoType', type);
document.getElementById('logoTextOptions').style.display = type === 'text' ? 'block' : 'none';
document.getElementById('logoImageOptions').style.display = type === 'image' ? 'block' : 'none';
if (document.getElementById('qrCanvas').style.display !== 'none') { TextQR.Generator.generate(); }
});
});
// Text logo input (debounced to avoid excessive QR regeneration)
var textInput = document.getElementById('logoTextInput');
if (textInput) {
textInput.addEventListener('input', TextQR.debounce(function() {
TextQR.Config.set('logoText', this.value || '✨');
if (TextQR.Config.get('logoType') === 'text' && document.getElementById('qrCanvas').style.display !== 'none') {
TextQR.Generator.generate();
}
}, 300));
}
// Image upload
var uploadInput = document.getElementById('logoImageUpload');
if (uploadInput) {
    uploadInput.addEventListener('change', function(e) {
        var file = e.target.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function(ev) {
            var img = new Image();
            img.onload = function() {
                // Downscale to max 200x200 — keeps localStorage safe
                var MAX = 200;
                var scale = Math.min(MAX / img.width, MAX / img.height, 1);
                var c = document.createElement('canvas');
                c.width = Math.round(img.width * scale);
                c.height = Math.round(img.height * scale);
                var ctx = c.getContext('2d');
                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = 'high';
                ctx.drawImage(img, 0, 0, c.width, c.height);
                var dataUrl = c.toDataURL('image/png');

                try { TextQR.Config.set('logoImage', dataUrl); }
                catch (err) { console.warn('[TextQR] Logo save failed:', err); return; }

// ✅ NEW: Auto-switch to image logo type
TextQR.Config.set('logoType', 'image');
document.querySelectorAll('.logo-type-segment .segment-btn').forEach(function(b) { b.classList.remove('active'); });
var imageBtn = document.querySelector('.logo-type-segment .segment-btn[data-logo-type="image"]');
if (imageBtn) imageBtn.classList.add('active');
document.getElementById('logoTextOptions').style.display = 'none';
document.getElementById('logoImageOptions').style.display = 'block';

                var preview = document.getElementById('logoImagePreview');
                preview.innerHTML = '<img src="' + dataUrl + '"><span class="remove-logo">' + (TextQR.I18n ? TextQR.I18n.t('remove_logo') : 'Remove') + '</span>';
                preview.querySelector('.remove-logo').addEventListener('click', function() {
                    TextQR.Config.set('logoImage', null);
                    TextQR.Config.set('logoType', 'none');
                    document.querySelectorAll('.logo-type-segment .segment-btn').forEach(function(b) { b.classList.remove('active'); });
                    document.querySelector('.logo-type-segment .segment-btn[data-logo-type="none"]').classList.add('active');
                    document.getElementById('logoTextOptions').style.display = 'none';
                    document.getElementById('logoImageOptions').style.display = 'none';
                    preview.innerHTML = '';
                    if (document.getElementById('qrCanvas').style.display !== 'none') TextQR.Generator.generate();
                });
                if (document.getElementById('qrCanvas').style.display !== 'none') TextQR.Generator.generate();
            };
            img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
    });
}
// Shape segment
document.querySelectorAll('.logo-shape-row .segment-btn').forEach(function(btn) {
btn.addEventListener('click', function() {
document.querySelectorAll('.logo-shape-row .segment-btn').forEach(function(b) { b.classList.remove('active'); });
this.classList.add('active');
TextQR.Config.set('logoShape', this.dataset.logoShape);
if (TextQR.Config.get('logoType') === 'image' && document.getElementById('qrCanvas').style.display !== 'none') {
TextQR.Generator.generate();
}
});
});
/* ============ INITIALIZE LOGO UI FROM CONFIG ============ */
var savedLogoType = TextQR.Config.get('logoType') || 'none';
document.querySelectorAll('.logo-type-segment .segment-btn').forEach(function(btn) {
btn.classList.toggle('active', btn.dataset.logoType === savedLogoType);
});
document.getElementById('logoTextOptions').style.display = savedLogoType === 'text' ? 'block' : 'none';
document.getElementById('logoImageOptions').style.display = savedLogoType === 'image' ? 'block' : 'none';
var savedLogoText = TextQR.Config.get('logoText') || '✨';
if (textInput) textInput.value = savedLogoText;
var savedLogoShape = TextQR.Config.get('logoShape') || 'circle';
document.querySelectorAll('.logo-shape-row .segment-btn').forEach(function(btn) {
btn.classList.toggle('active', btn.dataset.logoShape === savedLogoShape);
});
var savedLogoImage = TextQR.Config.get('logoImage');
if (savedLogoImage && savedLogoType === 'image') {
var preview = document.getElementById('logoImagePreview');
if (preview) {
    preview.innerHTML = '<img src="' + savedLogoImage + '"><span class="remove-logo">' + (TextQR.I18n ? TextQR.I18n.t('remove_logo') : 'Remove') + '</span>';
var removeBtn = preview.querySelector('.remove-logo');
if (removeBtn) {
removeBtn.addEventListener('click', function() {
TextQR.Config.set('logoImage', null);
TextQR.Config.set('logoType', 'none');
document.querySelectorAll('.logo-type-segment .segment-btn').forEach(function(b) { b.classList.remove('active'); });
document.querySelector('.logo-type-segment .segment-btn[data-logo-type="none"]').classList.add('active');
document.getElementById('logoTextOptions').style.display = 'none';
document.getElementById('logoImageOptions').style.display = 'none';
preview.innerHTML = '';
if (document.getElementById('qrCanvas').style.display !== 'none') TextQR.Generator.generate();
});
}
}
}
}
return {
showToast: showToast,
switchTab: switchTab,
haptic: haptic,
formatTime: formatTime,
setTheme: setTheme,
initTheme: initTheme,
copyToClipboard: copyToClipboard,
bindLogoOptions: bindLogoOptions
};
})();
TextQR.Toast = (function() {
var container = null;
var current = null;
var timeoutId = null;
var queue = [];
var MAX_QUEUE = 3;
var icons = {
success: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>',
error:   '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
warning: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>',
info:    '<span class="custom-info-icon">i</span>'
};

/* ============ SWIPE-TO-DISMISS (ADDED) ============ */
function enableSwipeDismiss(toast) {
var startX = 0, startY = 0, deltaX = 0, deltaY = 0;
var isSwiping = false, isScrolling = null;
var startTime = 0;
var threshold = 80;

toast.addEventListener('touchstart', function(e) {
if (e.touches.length !== 1) return;
startX = e.touches[0].clientX;
startY = e.touches[0].clientY;
deltaX = 0; deltaY = 0;
isSwiping = false; isScrolling = null;
startTime = Date.now();
toast.style.transition = 'none';
}, { passive: true });

toast.addEventListener('touchmove', function(e) {
if (e.touches.length !== 1) return;
deltaX = e.touches[0].clientX - startX;
deltaY = e.touches[0].clientY - startY;
if (isScrolling === null) { isScrolling = Math.abs(deltaY) > Math.abs(deltaX); }
if (!isScrolling && !isSwiping) { isSwiping = true; }
if (isSwiping) {
e.preventDefault();
toast.style.transform = 'translateX(' + deltaX + 'px) scale(0.95)';
toast.style.opacity = Math.max(0.3, 1 - Math.abs(deltaX) / 200);
}
}, { passive: false });

toast.addEventListener('touchend', function() {
if (!isSwiping) return;
var velocity = Math.abs(deltaX) / (Date.now() - startTime);
var dismiss = Math.abs(deltaX) > threshold || velocity > 0.5;

if (dismiss) {
var direction = deltaX > 0 ? 1 : -1;
toast.style.transition = 'transform 0.3s cubic-bezier(0.21, 1.02, 0.73, 1), opacity 0.3s ease';
toast.style.transform = 'translateX(' + (direction * 300) + 'px) scale(0.9)';
toast.style.opacity = '0';
if (current === toast) clearTimeout(timeoutId);
setTimeout(function() {
if (toast.parentNode) toast.parentNode.removeChild(toast);
if (current === toast) {
current = null;
if (queue.length > 0) {
var next = queue.shift();
show(next.message, next.type, next.duration);
}
}
if (typeof toast.onDismiss === 'function') toast.onDismiss();
}, 300);
} else {
toast.style.transition = '';
toast.style.transform = '';
toast.style.opacity = '';
}
});
}

function getContainer() {
if (!container) {
container = document.getElementById('toastContainer');
if (!container) {
container = document.createElement('div');
container.id = 'toastContainer';
container.className = 'toast-container';
document.body.appendChild(container);
}
}
return container;
}
function resolveMessage(msg) {
if (typeof msg === 'string' && msg.indexOf('toast_') === 0 && TextQR.I18n && TextQR.I18n.t) {
return TextQR.I18n.t(msg);
}
return msg;
}
function escapeHtml(str) {
var div = document.createElement('div');
div.textContent = str;
return div.innerHTML;
}
// --- FIXED: preserve 'show' class, only swap type + content ---
function updateToast(toast, message, type) {
toast.classList.remove('toast-success', 'toast-error', 'toast-warning', 'toast-info');
toast.classList.add('toast-' + type);
toast.dataset.type = type;
var iconEl = toast.querySelector('.toast-icon');
if (iconEl) iconEl.innerHTML = icons[type] || icons.info;
var textEl = toast.querySelector('.toast-text');
if (textEl) textEl.innerHTML = escapeHtml(resolveMessage(message)).replace(/\n/g, '<br>');
toast.classList.remove('toast-update');
void toast.offsetWidth;
toast.classList.add('toast-update');
}
function show(message, type, duration) {
type = type || 'info';
duration = duration || 3000;
if (current && ((current.dataset.type === 'error' && type !== 'error') || current.classList.contains('toast-confirm'))) {
if (queue.length < MAX_QUEUE) queue.push({ message: message, type: type, duration: duration });
return;
}
if (current) {
clearTimeout(timeoutId);
updateToast(current, message, type);
} else {
var msg = resolveMessage(message);
var toast = document.createElement('div');
toast.className = 'toast toast-' + type;
toast.dataset.type = type;
var icon = document.createElement('span');
icon.className = 'toast-icon';
icon.innerHTML = icons[type] || icons.info;
var text = document.createElement('span');
text.className = 'toast-text';
text.innerHTML = escapeHtml(msg).replace(/\n/g, '<br>');
toast.appendChild(icon);
toast.appendChild(text);
getContainer().appendChild(toast);
toast.offsetHeight;
toast.classList.add('show');
current = toast;
enableSwipeDismiss(toast); // ← ADDED
}
timeoutId = setTimeout(function() {
if (!current) return;
current.classList.remove('show');
setTimeout(function() {
if (current && current.parentNode) current.parentNode.removeChild(current);
current = null;
if (queue.length > 0) {
var next = queue.shift();
show(next.message, next.type, next.duration);
}
}, 350);
}, duration);
}
function confirm(message, onConfirm, onCancel) {
    var msg = resolveMessage(message);
    
    // ✅ If a confirm toast already exists, just update its message — no UI jump
    if (current && current.classList.contains('toast-confirm')) {
        var existingText = current.querySelector('.toast-text');
        if (existingText) existingText.innerHTML = escapeHtml(msg).replace(/\n/g, '<br>');
        return;
    }
    
    var toast = document.createElement('div');
    toast.className = 'toast toast-confirm';
    
    var text = document.createElement('span');
    text.className = 'toast-text';
    text.innerHTML = escapeHtml(msg).replace(/\n/g, '<br>');
    
    var btnWrap = document.createElement('div');
    btnWrap.className = 'toast-confirm-btns';
    
    var noBtn = document.createElement('button');
    noBtn.className = 'toast-btn toast-btn-cancel';
    noBtn.textContent = (TextQR.I18n && TextQR.I18n.t) ? (TextQR.I18n.t('confirm_no') || 'Cancel') : 'Cancel';
    
    var yesBtn = document.createElement('button');
    yesBtn.className = 'toast-btn toast-btn-confirm';
    yesBtn.textContent = (TextQR.I18n && TextQR.I18n.t) ? (TextQR.I18n.t('confirm_yes') || 'Yes') : 'Yes';
    
    btnWrap.appendChild(noBtn);
    btnWrap.appendChild(yesBtn);
    toast.appendChild(text);
    toast.appendChild(btnWrap);
    getContainer().appendChild(toast);
    toast.offsetHeight;
    toast.classList.add('show');
    enableSwipeDismiss(toast);
    // ✅ Swipe dismiss now triggers the same callback as clicking "Cancel"
toast.onDismiss = onCancel || null;
    
    // ✅ Register as current so show() queues behind it
    current = toast;
    clearTimeout(timeoutId);
    
    function closeConfirm() {
        toast.classList.remove('show');
        setTimeout(function() {
            if (toast.parentNode) toast.parentNode.removeChild(toast);
            if (current === toast) {
                current = null;
                if (queue.length > 0) {
                    var next = queue.shift();
                    show(next.message, next.type, next.duration);
                }
            }
        }, 350);
    }
    
    yesBtn.onclick = function() {
        closeConfirm();
        if (onConfirm) onConfirm();
    };
    noBtn.onclick = function() {
        closeConfirm();
        if (onCancel) onCancel();
    };
}
return { show: show, confirm: confirm };
})();