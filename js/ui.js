/* ===== js/ui.js ===== */
/* ============ UI MODULE ============ */
var TextQR = TextQR || {};
TextQR.UI = (function() {
function showToast(msg) {
var toast = document.getElementById('toast');
// If msg is a translation key (starts with 'toast_'), resolve it
if (typeof msg === 'string' && msg.indexOf('toast_') === 0 && TextQR.I18n && TextQR.I18n.t) {
msg = TextQR.I18n.t(msg);
}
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
// Text logo input
var textInput = document.getElementById('logoTextInput');
if (textInput) {
textInput.addEventListener('input', function() {
TextQR.Config.set('logoText', this.value || '✨');
if (TextQR.Config.get('logoType') === 'text' && document.getElementById('qrCanvas').style.display !== 'none') {
TextQR.Generator.generate();
}
});
}
// Image upload
var uploadInput = document.getElementById('logoImageUpload');
if (uploadInput) {
uploadInput.addEventListener('change', function(e) {
var file = e.target.files[0];
if (!file) return;
var reader = new FileReader();
reader.onload = function(ev) {
TextQR.Config.set('logoImage', ev.target.result);
var preview = document.getElementById('logoImagePreview');
preview.innerHTML = '<img src="' + ev.target.result + '"><span class="remove-logo">' + (TextQR.I18n ? TextQR.I18n.t('remove_logo') : 'Remove') + '</span>';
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