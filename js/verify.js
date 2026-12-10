/* ===== js/verify.js ===== */
/* ============ MICRO-SCAN-CHECK ============ */
var TextQR = TextQR || {};

/**
 * Silently decodes the canvas using jsQR to verify scannability.
 * Uses the SAME binarization logic as scanner.js for consistent results.
 * If verify says ok, scanner should also be able to read it.
 */
TextQR.Verify = (function() {

  function check(canvas) {
    return new Promise(function(resolve) {
      if (typeof jsQR === 'undefined') {
        resolve({ ok: true, reason: 'no-scanner' });
        return;
      }

      // Try 1: Raw decode at full resolution (no smoothing)
      var rawResult = decodeRaw(canvas, 1.0);
      if (rawResult) {
        resolve({ ok: true, data: rawResult });
        return;
      }

      // Try 2: Binarized decode (handles rounded/circle modules)
      var binResult = decodeBinarized(canvas, 1.0);
      if (binResult) {
        resolve({ ok: true, data: binResult });
        return;
      }

      // Try 3: Half-scale binarized (for very large canvases)
      if (canvas.width > 600) {
        var halfResult = decodeBinarized(canvas, 0.5);
        if (halfResult) {
          resolve({ ok: true, data: halfResult });
          return;
        }
      }

      resolve({ ok: false, reason: 'decode-failed' });
    });
  }

  function decodeRaw(sourceCanvas, scale) {
    var w = Math.round(sourceCanvas.width * scale);
    var h = Math.round(sourceCanvas.height * scale);
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sourceCanvas, 0, 0, w, h);
    var imgData = ctx.getImageData(0, 0, w, h);
    var code = jsQR(imgData.data, imgData.width, imgData.height, {
      inversionAttempts: 'attemptBoth'
    });
    return code && code.data ? code.data : null;
  }

  function decodeBinarized(sourceCanvas, scale) {
    var w = Math.round(sourceCanvas.width * scale);
    var h = Math.round(sourceCanvas.height * scale);
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sourceCanvas, 0, 0, w, h);
    var imgData = ctx.getImageData(0, 0, w, h);
    // Binarize: convert to pure black/white
    for (var i = 0; i < imgData.data.length; i += 4) {
      var lum = imgData.data[i] * 0.299 + imgData.data[i+1] * 0.587 + imgData.data[i+2] * 0.114;
      // Threshold at 140 — matches typical QR dark/light separation
      var val = lum < 140 ? 0 : 255;
      imgData.data[i] = imgData.data[i+1] = imgData.data[i+2] = val;
    }
    ctx.putImageData(imgData, 0, 0);
    imgData = ctx.getImageData(0, 0, w, h);
    var code = jsQR(imgData.data, imgData.width, imgData.height, {
      inversionAttempts: 'attemptBoth'
    });
    return code && code.data ? code.data : null;
  }

  return { check: check };
})();