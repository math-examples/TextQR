/* ===== js/scanner.js ===== */
/* ============ SCANNER MODULE ============ */
var TextQR = TextQR || {};
TextQR.Scanner = (function() {
var stream = null;
var animationId = null;
var lastScanned = '';
var canvas = null;
var canvasCtx = null;
var useNative = false;
var frameCount = 0;

function start() {
var video = document.getElementById('video');
navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width:{ideal:1920}, height:{ideal:1080} } })
.then(function(s) {
stream = s; video.srcObject = stream;
document.getElementById('scannerContainer').style.display = 'block';
document.getElementById('scanBtn').style.display = 'none';
document.getElementById('stopScanBtn').style.display = 'block';
if ('BarcodeDetector' in window) { useNative = true; detectNative(video); }
else if (typeof jsQR !== 'undefined') { useNative = false; canvas = document.createElement('canvas'); canvasCtx = canvas.getContext('2d'); detectWithJsQR(video); }
else { TextQR.UI.showToast('QR scanning not supported 😢'); stop(); }
}).catch(function() { TextQR.UI.showToast('Camera access needed 📷'); });
}

function stop() {
if (stream) { stream.getTracks().forEach(function(t){t.stop();}); stream = null; }
if (animationId) { cancelAnimationFrame(animationId); animationId = null; }
document.getElementById('scannerContainer').style.display = 'none';
document.getElementById('scanBtn').style.display = 'block';
document.getElementById('stopScanBtn').style.display = 'none';
lastScanned = '';
frameCount = 0;
}

function detectNative(video) {
if (!stream) return;
var detector = new BarcodeDetector({formats:['qr_code']});
function detect() {
if (!stream) return;
detector.detect(video).then(function(barcodes) {
// Native found a pattern — but we ONLY trigger UI after jsQR verifies payload
if (barcodes.length > 0) {
var tempCanvas = document.createElement('canvas');
var tempCtx = tempCanvas.getContext('2d');
tempCanvas.width = video.videoWidth;
tempCanvas.height = video.videoHeight;
tempCtx.imageSmoothingEnabled = false;
tempCtx.drawImage(video, 0, 0);
var imageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);

// Try raw jsQR first
var verified = jsQR(imageData.data, imageData.width, imageData.height, {inversionAttempts:'attemptBoth'});

// If raw fails, try binarized fallback
if (!verified || !verified.data) {
verified = jsQRBinarized(imageData);
}

// 🔽 STRICT GATE: only call onDetected if jsQR confirms real text
if (verified && verified.data && verified.data !== lastScanned) {
lastScanned = verified.data;
onDetected(verified.data);
}
}
animationId = requestAnimationFrame(detect);
}).catch(function(){ animationId = requestAnimationFrame(detect); });
}
detect();
}

function detectWithJsQR(video) {
if (!stream) return;
if (video.videoWidth > 0) {
canvas.width = video.videoWidth;
canvas.height = video.videoHeight;
canvasCtx.imageSmoothingEnabled = false;
canvasCtx.drawImage(video, 0, 0, canvas.width, canvas.height);
var imageData = canvasCtx.getImageData(0, 0, canvas.width, canvas.height);

// Try raw decode first
var code = jsQR(imageData.data, imageData.width, imageData.height, {inversionAttempts:'attemptBoth'});

// If raw fails, try binarized every 5th frame (performance balance)
if (!code && (frameCount++ % 5 === 0)) {
code = jsQRBinarized(imageData);
}

// 🔽 STRICT GATE: only trigger UI if valid payload exists
if (code && code.data && code.data !== lastScanned) {
lastScanned = code.data;
onDetected(code.data);
}
}
animationId = requestAnimationFrame(function(){ detectWithJsQR(video); });
}

function jsQRBinarized(imageData) {
// Create a temporary canvas for binarization
var tmp = document.createElement('canvas');
tmp.width = imageData.width;
tmp.height = imageData.height;
var ctx = tmp.getContext('2d');
ctx.putImageData(imageData, 0, 0);
// Binarize: convert to pure black/white
var data = imageData.data;
for (var i = 0; i < data.length; i += 4) {
var lum = data[i]*0.299 + data[i+1]*0.587 + data[i+2]*0.114;
var val = lum < 140 ? 0 : 255;
data[i] = data[i+1] = data[i+2] = val;
}
ctx.putImageData(imageData, 0, 0);
// Decode binarized
return jsQR(data, imageData.width, imageData.height, {inversionAttempts:'attemptBoth'});
}

function onDetected(text) {
// 🔽 STRICT GATE: never proceed without a real payload
if (!text || text.trim() === '') return;

document.getElementById('scanResultText').textContent = text;
document.getElementById('scanResult').classList.add('show');
document.getElementById('openLinkBtn').style.display = text.match(/^https?:\/\//i) ? 'block' : 'none';
if (TextQR.Config.get('historyEnabled')) TextQR.History.add('scan', text);
TextQR.UI.haptic();
TextQR.UI.showToast('QR Code detected! ✨');

// 🔽 Sparkle ONLY fires when payload is genuinely verified
if (TextQR.Sparkle && TextQR.Sparkle.burst) {
TextQR.Sparkle.burst(document.getElementById('scanResult'));
}
}

function copyResult() { TextQR.UI.copyToClipboard(document.getElementById('scanResultText').textContent); }
function openLink() { var t = document.getElementById('scanResultText').textContent; if (t.match(/^https?:\/\//i)) window.open(t, '_blank'); }

function initUpload() {
var imageInput = document.getElementById('imageInput');
var uploadBtn = document.getElementById('uploadBtn');
uploadBtn.addEventListener('click', function(){ imageInput.click(); });
imageInput.addEventListener('change', function(e) {
var file = e.target.files[0]; if (!file) return;
var reader = new FileReader();
reader.onload = function(event) {
var img = new Image();
img.onload = function() {
var c = document.createElement('canvas'); var ctx = c.getContext('2d');
c.width = img.width; c.height = img.height; ctx.drawImage(img,0,0);
var imageData = ctx.getImageData(0,0,c.width,c.height);

// Try raw first
var code = jsQR(imageData.data, imageData.width, imageData.height, {inversionAttempts:'attemptBoth'});

// If raw fails, try binarized
if (!code) {
for (var i = 0; i < imageData.data.length; i += 4) {
var lum = imageData.data[i]*0.299 + imageData.data[i+1]*0.587 + imageData.data[i+2]*0.114;
var val = lum < 140 ? 0 : 255;
imageData.data[i] = imageData.data[i+1] = imageData.data[i+2] = val;
}
ctx.putImageData(imageData, 0, 0);
code = jsQR(imageData.data, imageData.width, imageData.height, {inversionAttempts:'attemptBoth'});
}

// 🔽 STRICT GATE: only trigger if real data exists
if (code && code.data) { onDetected(code.data); }
else { TextQR.UI.showToast('No QR code found in image 😢'); }
};
img.src = event.target.result;
};
reader.readAsDataURL(file);
});
}

return { start: start, stop: stop, copyResult: copyResult, openLink: openLink, initUpload: initUpload };
})();