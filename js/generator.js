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
    // Use real QR code library
    var qr = qrcode(0, 'L'); // 0 = auto version, L = low error correction
    qr.addData(text);
    qr.make();
    
    var ctx = canvas.getContext('2d');
    var moduleCount = qr.getModuleCount();
    
    // Calculate padding (quiet zone = 4 modules worth, minimum)
    var padding = Math.ceil(size * 0.1); // 10% padding
    var drawSize = size - padding * 2;
    var moduleSize = drawSize / moduleCount;
    
    // Fill white background WITH padding
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, size, size);
    
    // Draw modules
    ctx.fillStyle = '#2C2C2C';
    for (var y = 0; y < moduleCount; y++) {
        for (var x = 0; x < moduleCount; x++) {
            if (qr.isDark(y, x)) {
                ctx.fillRect(
                    padding + x * moduleSize,
                    padding + y * moduleSize,
                    moduleSize + 0.5,
                    moduleSize + 0.5
                );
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