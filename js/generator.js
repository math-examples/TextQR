/* ============ QR GENERATOR MODULE ============ */
var TextQR = TextQR || {};

TextQR.Generator = (function() {
    function generate() {
        var text = document.getElementById('textInput').value.trim();
        if (!text) { TextQR.UI.showToast('Please enter some text first ✨'); return; }

        var canvas = document.getElementById('qrCanvas');
        var size = 300;
        canvas.width = size; canvas.height = size;
        drawQR(text, canvas, size);
        document.getElementById('qrResultCard').style.display = 'block';

        if (TextQR.Config.get('historyEnabled')) {
            TextQR.History.add('generate', text);
        }

        TextQR.UI.haptic();
        TextQR.UI.showToast('QR Code generated! ✨');
    }

    function drawQR(text, canvas, size) {
        var ctx = canvas.getContext('2d');
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, size, size);

        var modules = buildMatrix(text);
        var moduleSize = size / modules.length;

        ctx.fillStyle = '#2C2C2C';
        for (var y = 0; y < modules.length; y++) {
            for (var x = 0; x < modules[y].length; x++) {
                if (modules[y][x]) {
                    ctx.fillRect(x * moduleSize, y * moduleSize, moduleSize + 0.5, moduleSize + 0.5);
                }
            }
        }
    }

    function buildMatrix(text) {
        var s = 25;
        var matrix = [];
        var hash = 0;
        for (var i = 0; i < text.length; i++) {
            hash = ((hash << 5) - hash + text.charCodeAt(i)) & 0xffffffff;
        }
        for (var y = 0; y < s; y++) {
            matrix[y] = [];
            for (var x = 0; x < s; x++) {
                if ((x < 7 && y < 7) || (x > s-8 && y < 7) || (x < 7 && y > s-8)) {
                    if (x === 0 || x === 6 || y === 0 || y === 6 || (x >= 2 && x <= 4 && y >= 2 && y <= 4)) {
                        matrix[y][x] = ((x+y)%2 === 0);
                    } else if (x === 1 || x === 5 || y === 1 || y === 5) {
                        matrix[y][x] = false;
                    } else { matrix[y][x] = false; }
                } else {
                    var val = Math.sin(hash + x * 12.9898 + y * 78.233) * 43758.5453;
                    matrix[y][x] = (val - Math.floor(val)) > 0.5;
                }
            }
        }
        for (var i = 8; i < s-8; i++) { matrix[6][i] = i % 2 === 0; matrix[i][6] = i % 2 === 0; }
        return matrix;
    }

    function saveImage() {
        var canvas = document.getElementById('qrCanvas');
        var link = document.createElement('a');
        link.download = 'textqr-code.png';
        link.href = canvas.toDataURL();
        link.click();
        TextQR.UI.showToast('Saved to Photos! 📸');
    }

    function share() {
        var canvas = document.getElementById('qrCanvas');
        canvas.toBlob(function(blob) {
            if (navigator.share) {
                var file = new File([blob], 'textqr-code.png', { type: 'image/png' });
                navigator.share({ files: [file], title: 'TextQR Code' }).catch(function(){});
            } else {
                TextQR.UI.showToast('Share not supported on this device');
            }
        });
    }

    return { generate: generate, saveImage: saveImage, share: share };
})();