/* ============ QR GENERATOR MODULE ============ */
var TextQR = TextQR || {};
TextQR.Generator = (function() {
function generate() {
var text = document.getElementById('textInput').value.trim();
if (!text) { TextQR.UI.showToast('Please enter some text first ✨'); return; }
var canvas = document.getElementById('qrCanvas');
var size = 300;
canvas.width = size;
canvas.height = size;
drawQR(text, canvas, size);
document.getElementById('qrResultCard').style.display = 'block';
if (TextQR.Config.get('historyEnabled')) {
TextQR.History.add('generate', text);
}
TextQR.UI.haptic();
TextQR.UI.showToast('QR Code generated! ✨');
}
function drawQR(text, canvas, size) {
    var qr = qrcode(0, 'L');
    qr.addData(text);
    qr.make();
    var ctx = canvas.getContext('2d');
    
    // Disable anti-aliasing for crisp edges
    ctx.imageSmoothingEnabled = false;
    
    var moduleCount = qr.getModuleCount();
    
    // Calculate exact pixel dimensions
    var padding = Math.ceil(size * 0.1);
    var drawSize = size - padding * 2;
    var moduleSize = drawSize / moduleCount;
    
    // Fill entire canvas with white (including padding area)
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, size, size);
    
    // Draw modules
    ctx.fillStyle = '#2C2C2C';
    for (var y = 0; y < moduleCount; y++) {
        for (var x = 0; x < moduleCount; x++) {
            if (qr.isDark(y, x)) {
                // Calculate exact integer pixel boundaries
                var x1 = Math.round(padding + x * moduleSize);
                var y1 = Math.round(padding + y * moduleSize);
                var x2 = Math.round(padding + (x + 1) * moduleSize);
                var y2 = Math.round(padding + (y + 1) * moduleSize);
                ctx.fillRect(x1, y1, x2 - x1, y2 - y1);
            }
        }
    }
}
function saveImage() {
var canvas = document.getElementById('qrCanvas');
var link = document.createElement('a');
link.download = 'textqr-code.png';
link.href = canvas.toDataURL('image/png');
link.click();
TextQR.UI.showToast('Saved to Photos! 📸');
}
function share() {
var canvas = document.getElementById('qrCanvas');
canvas.toBlob(function(blob) {
if (navigator.share && navigator.canShare({ files: [new File([blob], 'x.png')] })) {
var file = new File([blob], 'textqr-code.png', { type: 'image/png' });
navigator.share({ files: [file], title: 'TextQR Code' }).catch(function(){});
} else {
// Fallback: save instead
saveImage();
}
}, 'image/png');
}
return { generate: generate, saveImage: saveImage, share: share };
})();