/* ============ SCANNER MODULE ============ */
var TextQR = TextQR || {};

TextQR.Scanner = (function() {
    var stream = null;
    var animationId = null;
    var lastScanned = '';
    var canvas = null;
    var canvasCtx = null;
    var useNative = false;

    function start() {
        var video = document.getElementById('video');
        navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } 
        }).then(function(s) {
            stream = s;
            video.srcObject = stream;
            document.getElementById('scannerContainer').style.display = 'block';
            document.getElementById('scanBtn').style.display = 'none';
            document.getElementById('stopScanBtn').style.display = 'block';
            
            // Decide which detection method to use
            if ('BarcodeDetector' in window) {
                useNative = true;
                detectNative(video);
            } else if (typeof jsQR !== 'undefined') {
                useNative = false;
                // Setup hidden canvas for frame analysis
                canvas = document.createElement('canvas');
                canvasCtx = canvas.getContext('2d');
                detectWithJsQR(video);
            } else {
                TextQR.UI.showToast('QR scanning not supported 😢');
                stop();
            }
        }).catch(function() {
            TextQR.UI.showToast('Camera access needed 📷');
        });
    }

    function stop() {
        if (stream) { stream.getTracks().forEach(function(t) { t.stop(); }); stream = null; }
        if (animationId) { cancelAnimationFrame(animationId); animationId = null; }
        document.getElementById('scannerContainer').style.display = 'none';
        document.getElementById('scanBtn').style.display = 'block';
        document.getElementById('stopScanBtn').style.display = 'none';
        lastScanned = '';
    }

    // Native Barcode Detection API (iOS Safari 17+, Chrome desktop)
    function detectNative(video) {
        if (!stream) return;
        var detector = new BarcodeDetector({ formats: ['qr_code'] });
        function detect() {
            if (!stream) return;
            detector.detect(video).then(function(barcodes) {
                if (barcodes.length > 0 && barcodes[0].rawValue !== lastScanned) {
                    lastScanned = barcodes[0].rawValue;
                    onDetected(barcodes[0].rawValue);
                }
                animationId = requestAnimationFrame(detect);
            }).catch(function() { animationId = requestAnimationFrame(detect); });
        }
        detect();
    }

    // jsQR fallback (Android Chrome, older devices)
    function detectWithJsQR(video) {
        if (!stream) return;
        
        // Set canvas size to match video
        if (video.videoWidth > 0) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            canvasCtx.drawImage(video, 0, 0, canvas.width, canvas.height);
            var imageData = canvasCtx.getImageData(0, 0, canvas.width, canvas.height);
            var code = jsQR(imageData.data, imageData.width, imageData.height, {
                inversionAttempts: 'dontInvert'
            });
            if (code && code.data !== lastScanned) {
                lastScanned = code.data;
                onDetected(code.data);
            }
        }
        
        animationId = requestAnimationFrame(function() { detectWithJsQR(video); });
    }

    function onDetected(text) {
        document.getElementById('scanResultText').textContent = text;
        document.getElementById('scanResult').classList.add('show');
        document.getElementById('openLinkBtn').style.display = text.match(/^https?:\/\//i) ? 'block' : 'none';
        if (TextQR.Config.get('historyEnabled')) TextQR.History.add('scan', text);
        TextQR.UI.haptic();
        TextQR.UI.showToast('QR Code detected! ✨');
    }

    function copyResult() {
        var text = document.getElementById('scanResultText').textContent;
        navigator.clipboard.writeText(text).then(function() { TextQR.UI.showToast('Copied! 📋'); });
    }

    function openLink() {
        var text = document.getElementById('scanResultText').textContent;
        if (text.match(/^https?:\/\//i)) window.open(text, '_blank');
    }

    return { start: start, stop: stop, copyResult: copyResult, openLink: openLink };
})();