/* ===== js/generator.js ===== */
/* ============ QR GENERATOR MODULE ============ */
// Override qrcode.js default stringToBytes to use UTF-8
if (typeof qrcode !== 'undefined') {
    qrcode.stringToBytes = function(s) {
        // Use TextEncoder if available (modern browsers)
        if (typeof TextEncoder !== 'undefined') {
            return Array.from(new TextEncoder().encode(s));
        }
        // Fallback: unescape(encodeURIComponent())
        var utf8 = unescape(encodeURIComponent(s));
        var bytes = [];
        for (var i = 0; i < utf8.length; i++) {
            bytes.push(utf8.charCodeAt(i));
        }
        return bytes;
    };
}
var TextQR = TextQR || {};
TextQR.Generator = (function() {
var QR_STYLES = {
classic: { module: 'square',        eye: 'square' },
soft:    { module: 'roundedSquare', eye: 'roundedSquare' },
dots:    { module: 'circle',        eye: 'roundedSquare' },
classy:  { module: 'roundedSquare', eye: 'circleDot' }
};
var currentStyle = QR_STYLES.soft;
function initStylePicker() {
var picker = document.getElementById('stylePicker');
if (!picker) return;
picker.querySelectorAll('.segment-btn').forEach(function(btn) {
btn.addEventListener('click', function() {
picker.querySelectorAll('.segment-btn').forEach(function(b) { b.classList.remove('active'); });
this.classList.add('active');
setStyle(this.getAttribute('data-style'));
});
});
}
function initPasteButton() {
    var textInput = document.getElementById('textInput');
    var container = document.querySelector('#generate .card-title-container');
    if (!textInput || !container) return;
    if (document.getElementById('pasteBtn')) return; // already exists

    var btn = document.createElement('button');
    btn.id = 'pasteBtn';
    btn.type = 'button';
    btn.className = 'paste-btn-inline';
    btn.innerHTML = '<span class="paste-icon">📋</span><span class="badge"></span>';
    btn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        btn.classList.remove('has-badge');
        if (navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
            navigator.clipboard.readText().then(function(text) {
                if (text && text.trim()) {
                    textInput.value = text.trim();
                    textInput.style.height = 'auto';
                    textInput.style.height = Math.min(textInput.scrollHeight, 200) + 'px';
                    generate();
                } else {
                    TextQR.UI.showToast('toast_clipboard_empty');
                }
            }).catch(function() { fallbackPaste(textInput); });
        } else {
            fallbackPaste(textInput);
        }
    });
    container.appendChild(btn);
    updatePasteBadge(btn);
    window.addEventListener('focus', function() { updatePasteBadge(btn); });
    document.addEventListener('visibilitychange', function() {
        if (!document.hidden) updatePasteBadge(btn);
    });
}
function updatePasteBadge(btn) {
if (!btn) return;
if (navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
navigator.clipboard.readText().then(function(text) {
if (text && text.trim()) { btn.classList.add('has-badge'); }
else { btn.classList.remove('has-badge'); }
}).catch(function() { /* ignore */ });
}
}
function fallbackPaste(textInput) {
textInput.focus();
textInput.setSelectionRange(0, textInput.value.length);
try {
var success = document.execCommand('paste');
if (success) {
setTimeout(function() {
if (textInput.value.trim()) { generate(); }
else { showPasteHint(); }
}, 50);
} else { showPasteHint(); }
} catch (e) { showPasteHint(); }
}
function showPasteHint() {
TextQR.UI.showToast('toast_paste_hint');
}
function generate() {
var text = document.getElementById('textInput').value.trim();
if (!text) { TextQR.UI.showToast('toast_enter_text'); return; }
var logoType = (TextQR.Config && TextQR.Config.get) ? (TextQR.Config.get('logoType') || 'none') : 'none';
var logoText = (TextQR.Config && TextQR.Config.get) ? (TextQR.Config.get('logoText') || '') : '';
var ecc = logoType !== 'none' ? 'H' : 'M';
var qr;
try {
qr = qrcode(0, ecc); qr.addData(text); qr.make();
} catch (e) {
if (logoType !== 'none') {
try { qr = qrcode(0, 'M'); qr.addData(text); qr.make(); logoType = 'none'; TextQR.UI.showToast('toast_logo_too_long'); }
catch (e2) { TextQR.UI.showToast('toast_content_too_long'); return; }
} else { TextQR.UI.showToast('toast_content_too_long'); return; }
}
var canvas = document.getElementById('qrCanvas');
var moduleCount = qr.getModuleCount();
var minModulePx = 5;
var paddingMultiplier = 0.12;
if (logoType === 'text' && logoText) {
var lines = logoText.split('\n');
var maxLineLen = 0;
for (var i = 0; i < lines.length; i++) {
if (lines[i].length > maxLineLen) maxLineLen = lines[i].length;
}
if (lines.length === 1) {
if (maxLineLen <= 4) { minModulePx = 5; paddingMultiplier = 0.12; }
else if (maxLineLen <= 10) { minModulePx = 8; paddingMultiplier = 0.18; }
else if (maxLineLen <= 20) { minModulePx = 12; paddingMultiplier = 0.25; }
else { minModulePx = 16; paddingMultiplier = 0.35; }
} else {
if (maxLineLen <= 4) { minModulePx = 6; paddingMultiplier = 0.15; }
else if (maxLineLen <= 10) { minModulePx = 10; paddingMultiplier = 0.22; }
else if (maxLineLen <= 20) { minModulePx = 14; paddingMultiplier = 0.30; }
else { minModulePx = 18; paddingMultiplier = 0.40; }
}
}
var drawSize = moduleCount * minModulePx;
var padding = Math.ceil(drawSize * paddingMultiplier);
var size = drawSize + padding * 2;
if (size > 10000) size = 10000;
canvas.width = size; canvas.height = size;
drawQR(qr, canvas, size, moduleCount, currentStyle, drawSize, padding);
var logoPromise = (logoType !== 'none' && TextQR.Logo && TextQR.Logo.apply) ? TextQR.Logo.apply(canvas) : Promise.resolve();
logoPromise.then(function() {
document.getElementById('qrResultCard').style.display = 'block';
var frameToggle = document.getElementById('toggleFrame');
if (frameToggle && frameToggle.checked && TextQR.Frame && TextQR.Frame.applyFrame) {
try { TextQR.Frame.applyFrame(canvas); } catch (e) { console.warn('[TextQR] Frame failed:', e); }
}
if (TextQR.Verify && TextQR.Verify.check) {
TextQR.Verify.check(canvas).then(function(result) {
if (result.ok) { if (TextQR.Sparkle && TextQR.Sparkle.burst) TextQR.Sparkle.burst(canvas); TextQR.UI.showToast('toast_verified'); }
else { TextQR.UI.showToast('toast_not_scannable'); }
}).catch(function(){});
} else {
if (TextQR.Sparkle && TextQR.Sparkle.burst) TextQR.Sparkle.burst(canvas);
TextQR.UI.showToast('toast_generated');
}
if (TextQR.Config.get('historyEnabled')) TextQR.History.add('generate', text);
TextQR.UI.haptic();
}).catch(function(err) {
console.warn('[TextQR] Logo apply failed:', err);
document.getElementById('qrResultCard').style.display = 'block';
if (TextQR.Config.get('historyEnabled')) TextQR.History.add('generate', text);
TextQR.UI.haptic();
});
}
function setStyle(styleName) {
if (QR_STYLES[styleName]) {
currentStyle = QR_STYLES[styleName];
var text = document.getElementById('textInput').value.trim();
if (text) generate();
}
}
function drawRoundedRect(ctx, x, y, w, h, r) {
if (typeof ctx.roundRect === 'function') { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }
else { ctx.beginPath(); ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.arcTo(x+w,y,x+w,y+r,r); ctx.lineTo(x+w,y+h-r); ctx.arcTo(x+w,y+h,x+w-r,y+h,r); ctx.lineTo(x+r,y+h); ctx.arcTo(x,y+h,x,y+h-r,r); ctx.lineTo(x,y+r); ctx.arcTo(x,y,x+r,y,r); ctx.closePath(); ctx.fill(); }
}
function drawModule(ctx, x, y, w, h, shape) {
ctx.fillStyle = '#2C2C2E';
if (shape === 'square') { ctx.fillRect(x, y, w, h); }
else if (shape === 'roundedSquare') { drawRoundedRect(ctx, x, y, w, h, Math.max(0.5, Math.min(w,h)*0.2)); }
else if (shape === 'circle') { ctx.beginPath(); ctx.arc(x+w/2, y+h/2, Math.min(w,h)/2 * 0.85, 0, Math.PI*2); ctx.fill(); }
}
function drawEye(ctx, startX, startY, ms, shape) {
var s = ms;
ctx.fillStyle = '#2C2C2E';
if (shape==='square') { ctx.fillRect(startX,startY,7*s,7*s); }
else if (shape==='roundedSquare') { drawRoundedRect(ctx,startX,startY,7*s,7*s,7*s*0.15); }
else if (shape==='circleDot') { drawRoundedRect(ctx,startX,startY,7*s,7*s,7*s*0.2); }
ctx.fillStyle = 'white';
if (shape==='square') { ctx.fillRect(startX+s,startY+s,5*s,5*s); }
else { drawRoundedRect(ctx,startX+s,startY+s,5*s,5*s,5*s*0.15); }
ctx.fillStyle = '#2C2C2E';
if (shape==='square'||shape==='roundedSquare') { ctx.fillRect(startX+2*s,startY+2*s,3*s,3*s); }
else if (shape==='circleDot') { ctx.beginPath(); ctx.arc(startX+3.5*s,startY+3.5*s,1.5*s,0,Math.PI*2); ctx.fill(); }
}
function drawQR(qr, canvas, size, moduleCount, style, customDrawSize, customPadding) {
var ctx = canvas.getContext('2d'); ctx.imageSmoothingEnabled = true;
var padding = customPadding !== undefined ? customPadding : Math.ceil(size*0.1);
var drawSize = customDrawSize !== undefined ? customDrawSize : size - padding*2;
var ms = drawSize/moduleCount;
ctx.fillStyle = 'white'; ctx.fillRect(0,0,size,size);
for (var y=0; y<moduleCount; y++) {
for (var x=0; x<moduleCount; x++) {
if (qr.isDark(y,x)) { var x1=Math.round(padding+x*ms), y1=Math.round(padding+y*ms); drawModule(ctx,x1,y1,Math.round(padding+(x+1)*ms)-x1,Math.round(padding+(y+1)*ms)-y1,style.module); }
}}
drawEye(ctx,padding,padding,ms,style.eye); drawEye(ctx,padding+(moduleCount-7)*ms,padding,ms,style.eye); drawEye(ctx,padding,padding+(moduleCount-7)*ms,ms,style.eye);
}
function saveImage() {
var canvas = document.getElementById('qrCanvas');
var link = document.createElement('a'); link.download = 'textqr-code.png'; link.href = canvas.toDataURL('image/png'); link.click();
TextQR.UI.showToast('toast_saved');
}
function share() {
var canvas = document.getElementById('qrCanvas');
canvas.toBlob(function(blob) {
if (navigator.share && navigator.canShare({files:[new File([blob],'x.png')]})) { navigator.share({files:[new File([blob],'textqr-code.png',{type:'image/png'})], title:'TextQR Code'}).catch(function(){}); }
else { saveImage(); }
}, 'image/png');
}
function init() {
initStylePicker();
initPasteButton();
}
if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
return { generate: generate, saveImage: saveImage, share: share, setStyle: setStyle };
})();