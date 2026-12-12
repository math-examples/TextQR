/* ============ LOGO MODULE ============ */
var TextQR = TextQR || {};
TextQR.Logo = (function() {
function hexToRgba(hex, alpha) {
    hex = hex.replace('#', '');
    if (hex.length === 3) hex = hex.split('').map(function(c) { return c + c; }).join('');
    var r = parseInt(hex.substring(0, 2), 16);
    var g = parseInt(hex.substring(2, 4), 16);
    var b = parseInt(hex.substring(4, 6), 16);
    return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + alpha + ')';
}

function drawTextLogo(canvas, text, opts) {
    var ctx = canvas.getContext('2d');
    var centerX = canvas.width / 2;
    var centerY = canvas.height / 2;
    var lines = text.split('\n');
    
    // 🔥 STEP 1: Measure text to determine required plate size
    var testFontSize = Math.floor(canvas.width * 0.08);
    ctx.font = testFontSize + 'px -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif';
    var maxLineWidth = 0;
    for (var i = 0; i < lines.length; i++) {
        var w = ctx.measureText(lines[i]).width;
        if (w > maxLineWidth) maxLineWidth = w;
    }
    
    // Plate padding
    var platePaddingX = Math.floor(canvas.width * 0.04);
    var platePaddingY = Math.floor(canvas.width * 0.03);
    var lineHeight = testFontSize * 1.4;
    var plateWidth = maxLineWidth + platePaddingX * 2;
    var plateHeight = lines.length * lineHeight + platePaddingY * 2;
    
    // Minimum plate size so single emoji/short text still looks good
    var minSize = Math.floor(canvas.width * 0.15);
    if (plateWidth < minSize) plateWidth = minSize;
    if (plateHeight < minSize) plateHeight = minSize;
    
    // 🔥 DYNAMIC CAP: stricter for more lines → keeps QR scannable
    // 1-2 lines: 38%, 3 lines: 32%, 4+ lines: 26%
    var maxPlateRatio = lines.length <= 2 ? 0.38 : (lines.length === 3 ? 0.32 : 0.26);
    var maxPlate = Math.floor(canvas.width * maxPlateRatio);
    if (plateWidth > maxPlate) plateWidth = maxPlate;
    if (plateHeight > maxPlate) plateHeight = maxPlate;
    
    // 🔥 STEP 2: Draw rounded rectangle plate (squircle) centered
    var themePrimary = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#B8A89A';
    var themeBg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#FFFFFF';
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.08)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    var grd = ctx.createLinearGradient(centerX - plateWidth/2, centerY - plateHeight/2, centerX + plateWidth/2, centerY + plateHeight/2);
    grd.addColorStop(0, '#FFFFFF');
    grd.addColorStop(1, themeBg);
    ctx.fillStyle = grd;
    var r = Math.min(plateWidth, plateHeight) * 0.2;
    var x = centerX - plateWidth/2;
    var y = centerY - plateHeight/2;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + plateWidth - r, y);
    ctx.quadraticCurveTo(x + plateWidth, y, x + plateWidth, y + r);
    ctx.lineTo(x + plateWidth, y + plateHeight - r);
    ctx.quadraticCurveTo(x + plateWidth, y + plateHeight, x + plateWidth - r, y + plateHeight);
    ctx.lineTo(x + r, y + plateHeight);
    ctx.quadraticCurveTo(x, y + plateHeight, x, y + plateHeight - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = themePrimary;
    ctx.globalAlpha = 0.3;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.globalAlpha = 1.0;
    
    // 🔥 STEP 3: Draw text, sized to fit the plate
    ctx.fillStyle = opts.textColor || themePrimary;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var maxWidth = plateWidth - platePaddingX * 2;
    var fontSize = testFontSize;
    ctx.font = fontSize + 'px -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif';
    // Shrink font to fit plate width (use smallest needed across all lines)
    for (var i = 0; i < lines.length; i++) {
        while (ctx.measureText(lines[i]).width > maxWidth && fontSize > 12) {
            fontSize--;
            ctx.font = fontSize + 'px -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif';
        }
    }
    lineHeight = fontSize * 1.3;
    var totalHeight = lines.length * lineHeight;
    var startY = centerY - totalHeight / 2 + lineHeight / 2;
    for (var j = 0; j < lines.length; j++) {
        var isEmoji = /[\uD800-\uDBFF][\uDC00-\uDFFF]/.test(lines[j]);
        var yOffset = startY + j * lineHeight + (isEmoji ? fontSize * 0.05 : 0);
        ctx.fillText(lines[j], centerX, yOffset);
    }
    ctx.restore();
}

function drawImageLogo(canvas, imgData, opts) {
    return new Promise(function(resolve, reject) {
        var ctx = canvas.getContext('2d');
        var center = canvas.width / 2;
        var bgRadius = parseInt(opts.bgRadius) || Math.floor(canvas.width * 0.15);
var logoSize = parseInt(opts.logoSize) || Math.floor(canvas.width * 0.20);
        var themePrimary = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#B8A89A';
        var themeBg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#FFFFFF';
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.08)';
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 4;
        var grd = ctx.createLinearGradient(center - bgRadius, center - bgRadius, center + bgRadius, center + bgRadius);
        grd.addColorStop(0, '#FFFFFF');
        grd.addColorStop(1, themeBg);
        ctx.fillStyle = grd;
        var r = bgRadius * 0.35;
        ctx.beginPath();
        if (opts.shape === 'circle') {
            ctx.arc(center, center, bgRadius, 0, Math.PI * 2);
        } else {
            ctx.moveTo(center - bgRadius + r, center - bgRadius);
            ctx.lineTo(center + bgRadius - r, center - bgRadius);
            ctx.quadraticCurveTo(center + bgRadius, center - bgRadius, center + bgRadius, center - bgRadius + r);
            ctx.lineTo(center + bgRadius, center + bgRadius - r);
            ctx.quadraticCurveTo(center + bgRadius, center + bgRadius, center + bgRadius - r, center + bgRadius);
            ctx.lineTo(center - bgRadius + r, center + bgRadius);
            ctx.quadraticCurveTo(center - bgRadius, center + bgRadius, center - bgRadius, center + bgRadius - r);
            ctx.lineTo(center - bgRadius, center - bgRadius + r);
            ctx.quadraticCurveTo(center - bgRadius, center - bgRadius, center - bgRadius + r, center - bgRadius);
        }
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = themePrimary;
        ctx.globalAlpha = 0.3;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.globalAlpha = 1.0;
        ctx.restore();
        
        var img = new Image();
        img.onload = function() {
            ctx.save();
            var pad = 4;
            var clipR = opts.shape === 'circle' ? bgRadius - pad : (bgRadius - pad) * 0.35;
            ctx.beginPath();
            if (opts.shape === 'circle') {
                ctx.arc(center, center, bgRadius - pad, 0, Math.PI * 2);
            } else {
                var x2 = center - bgRadius + pad, y2 = center - bgRadius + pad;
                var w2 = (bgRadius - pad) * 2;
                var cr = clipR;
                ctx.moveTo(x2 + cr, y2);
                ctx.lineTo(x2 + w2 - cr, y2);
                ctx.quadraticCurveTo(x2 + w2, y2, x2 + w2, y2 + cr);
                ctx.lineTo(x2 + w2, y2 + w2 - cr);
                ctx.quadraticCurveTo(x2 + w2, y2 + w2, x2 + w2 - cr, y2 + w2);
                ctx.lineTo(x2 + cr, y2 + w2);
                ctx.quadraticCurveTo(x2, y2 + w2, x2, y2 + w2 - cr);
                ctx.lineTo(x2, y2 + cr);
                ctx.quadraticCurveTo(x2, y2, x2 + cr, y2);
            }
            ctx.clip();
            var imgAspect = img.width / img.height;
            var targetSize = (bgRadius - pad) * 2;
            var drawW, drawH, drawX, drawY;
            if (imgAspect > 1) { drawH = targetSize; drawW = drawH * imgAspect; }
            else { drawW = targetSize; drawH = drawW / imgAspect; }
            drawX = center - drawW / 2; drawY = center - drawH / 2;
            ctx.drawImage(img, drawX, drawY, drawW, drawH);
            ctx.restore();
            resolve();
        };
        img.onerror = function() { reject(new Error('Failed to load image')); };
        img.src = imgData;
    });
}

function apply(canvas) {
    return new Promise(function(resolve) {
        var logoType = TextQR.Config.get('logoType') || 'none';
        var themePrimary = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#B8A89A';
        if (logoType === 'text') {
            var text = TextQR.Config.get('logoText') || '✨';
            drawTextLogo(canvas, text, { textColor: themePrimary });
            resolve();
        } else if (logoType === 'image') {
            var imgData = TextQR.Config.get('logoImage');
            if (!imgData) { resolve(); return; }
            drawImageLogo(canvas, imgData, {
                logoSize: TextQR.Config.get('logoSize') || Math.floor(canvas.width * 0.20),
                bgRadius: TextQR.Config.get('logoBgRadius') || Math.floor(canvas.width * 0.15),
                shape: TextQR.Config.get('logoShape') || 'circle'
            }).then(resolve).catch(function() { resolve(); });
        } else {
            resolve();
        }
    });
}

return { apply: apply, drawTextLogo: drawTextLogo, drawImageLogo: drawImageLogo };
})();