TextQR.Frame = (function() {
    function applyFrame(canvas) {
        var opts = {
            bgColor: getComputedStyle(document.body).getPropertyValue('--card').trim() || '#FFFFFF',
            accentColor: getComputedStyle(document.body).getPropertyValue('--primary').trim() || '#B8A89A',
            label: TextQR.I18n ? TextQR.I18n.t('frame_label') : 'Scan me ↗'
        };
        
        var size = canvas.width;
        var out = document.createElement('canvas');
        out.width = size + 80;
        out.height = size + 100;
        var ctx = out.getContext('2d');
        
        // Draw soft shadow
        ctx.shadowColor = 'rgba(0,0,0,0.08)';
        ctx.shadowBlur = 20;
        ctx.shadowOffsetY = 10;
        
        // Draw rounded card background
        ctx.fillStyle = opts.bgColor;
        drawRoundedRect(ctx, 0, 0, out.width, out.height, 24);
        ctx.fill();
        ctx.shadowColor = 'transparent'; // Reset shadow
        
        // Draw accent line
        ctx.fillStyle = opts.accentColor;
        ctx.fillRect(out.width / 2 - 20, 16, 40, 4);
        
        // Center the original QR code
        var x = (out.width - size) / 2;
        var y = (out.height - size) / 2 - 10;
        ctx.drawImage(canvas, x, y, size, size);
        
        // Draw label
        ctx.fillStyle = '#2C2C2E';
        ctx.font = '600 16px -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(opts.label, out.width / 2, out.height - 20);
        
        // Replace the main canvas content with the framed version
        canvas.width = out.width;
        canvas.height = out.height;
        canvas.getContext('2d').drawImage(out, 0, 0);
    }

    function drawRoundedRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    }

    return { applyFrame: applyFrame };
})();