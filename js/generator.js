/* ===== js/generator.js ===== */
/* ============ QR GENERATOR MODULE ============ */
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
if (!textInput) return;
if (document.getElementById('pasteBtn')) return;

var btn = document.createElement('button');
btn.id = 'pasteBtn';
btn.type = 'button';
btn.className = 'paste-btn';
btn.innerHTML = '<span class="paste-icon">📋</span><span class="paste-text">Paste</span>';
btn.addEventListener('click', function(e) {
e.preventDefault();
e.stopPropagation();

// Primary: Modern Clipboard API (requires HTTPS + user gesture)
if (navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
navigator.clipboard.readText().then(function(text) {
if (text && text.trim()) {
textInput.value = text.trim();
generate();
} else {
TextQR.UI.showToast('Clipboard is empty 📋');
}
}).catch(function(err) {
console.warn('[TextQR] Clipboard read failed:', err);
fallbackPaste(textInput);
});
} else {
fallbackPaste(textInput);
}
});

var parent = textInput.parentElement;
if (parent) {
parent.style.position = 'relative';
parent.appendChild(btn);
} else {
textInput.insertAdjacentElement('afterend', btn);
}
}

function fallbackPaste(textInput) {
// Method 2: execCommand('paste') — works in some WebViews when input is focused
textInput.focus();
// Select all existing text so paste replaces it
textInput.setSelectionRange(0, textInput.value.length);
try {
var success = document.execCommand('paste');
if (success) {
// execCommand is synchronous, check after a microtask
setTimeout(function() {
if (textInput.value.trim()) {
generate();
} else {
showPasteHint();
}
}, 50);
} else {
showPasteHint();
}
} catch (e) {
showPasteHint();
}
}

function showPasteHint() {
// No prompt — just guide user to native long-press paste
TextQR.UI.showToast('Long-press the text box to paste 📋');
}

function generate() {
var text = document.getElementById('textInput').value.trim();
if (!text) { TextQR.UI.showToast('Please enter some text first ✨'); return; }

var logo = TextQR.Logo ? TextQR.Logo.getLogo() : { type: 'none' };
var useLogo = logo.type !== 'none';
var ecc = useLogo ? 'H' : 'M';

var qr;
try {
qr = qrcode(0, ecc);
qr.addData(text);
qr.make();
} catch (e) {
if (useLogo) {
try {
qr = qrcode(0, 'M');
qr.addData(text);
qr.make();
useLogo = false;
TextQR.UI.showToast('Text too long for logo — generated without ⚠️');
} catch (e2) {
TextQR.UI.showToast('Content too long for QR code 😢');
return;
}
} else {
TextQR.UI.showToast('Content too long for QR code 😢');
return;
}
}

var canvas = document.getElementById('qrCanvas');
var moduleCount = qr.getModuleCount();
var minModulePx = 4;
var drawSize = moduleCount * minModulePx;
var padding = Math.ceil(drawSize * 0.1);
var size = drawSize + padding * 2;
if (size > 1200) size = 1200;
canvas.width = size;
canvas.height = size;
drawQR(qr, canvas, size, moduleCount, currentStyle);

if (useLogo && TextQR.Logo && TextQR.Logo.applyLogo) {
try { TextQR.Logo.applyLogo(canvas, { type: logo.type, image: logo.image }); } catch (e) { console.warn('[TextQR] Logo failed:', e); }
}

document.getElementById('qrResultCard').style.display = 'block';

var frameToggle = document.getElementById('toggleFrame');
if (frameToggle && frameToggle.checked && TextQR.Frame && TextQR.Frame.applyFrame) {
try { TextQR.Frame.applyFrame(canvas); } catch (e) { console.warn('[TextQR] Frame failed:', e); }
}

if (TextQR.Verify && TextQR.Verify.check) {
TextQR.Verify.check(canvas).then(function(result) {
if (result.ok) {
if (TextQR.Sparkle && TextQR.Sparkle.burst) { TextQR.Sparkle.burst(canvas); }
TextQR.UI.showToast('✓ Verified scannable');
} else {
TextQR.UI.showToast('⚠️ QR may not scan — try Classic style');
}
});
} else {
if (TextQR.Sparkle && TextQR.Sparkle.burst) { TextQR.Sparkle.burst(canvas); }
TextQR.UI.showToast('QR Code generated! ✨');
}

if (TextQR.Config.get('historyEnabled')) { TextQR.History.add('generate', text); }
TextQR.UI.haptic();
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
function drawQR(qr, canvas, size, moduleCount, style) {
var ctx = canvas.getContext('2d'); ctx.imageSmoothingEnabled = true;
var padding = Math.ceil(size*0.1); var drawSize = size - padding*2; var ms = drawSize/moduleCount;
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
TextQR.UI.showToast('Saved to Photos! 📸');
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
if (TextQR.Logo && TextQR.Logo.initLogoPicker) TextQR.Logo.initLogoPicker();
initPasteButton();
}

if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
return { generate: generate, saveImage: saveImage, share: share, setStyle: setStyle };
})();