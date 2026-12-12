/* ===== js/frame.js ===== */
TextQR.Frame = (function() {
function applyFrame(canvas) {
var opts = {
bgColor: getComputedStyle(document.body).getPropertyValue('--card').trim() || '#FFFFFF',
accentColor: getComputedStyle(document.body).getPropertyValue('--primary').trim() || '#B8A89A',
label: TextQR.I18n ? TextQR.I18n.t('frame_label') : 'Scan me ↗'
};
var size = canvas.width;

// Scale frame relative to QR size
var padX = Math.max(80, size * 0.05);
var padTop = Math.max(80, size * 0.05);
var padBottom = Math.max(100, size * 0.08);
var radius = Math.max(24, size * 0.02);
var shadowBlur = Math.max(20, size * 0.02);
var shadowOffset = Math.max(10, size * 0.01);

var out = document.createElement('canvas');
out.width = size + padX * 2;
out.height = size + padTop + padBottom;
var ctx = out.getContext('2d');

// Shadow
ctx.shadowColor = 'rgba(0,0,0,0.08)';
ctx.shadowBlur = shadowBlur;
ctx.shadowOffsetY = shadowOffset;

// Card background
ctx.fillStyle = opts.bgColor;
drawRoundedRect(ctx, 0, 0, out.width, out.height, radius);
ctx.fill();
ctx.shadowColor = 'transparent';

// Subtle border for definition on light backgrounds
ctx.strokeStyle = 'rgba(0,0,0,0.04)';
ctx.lineWidth = Math.max(1, size * 0.002);
ctx.stroke();

// Accent line
var accentWidth = Math.max(40, size * 0.05);
var accentHeight = Math.max(4, size * 0.005);
var accentY = Math.max(16, padTop * 0.2);
ctx.fillStyle = opts.accentColor;
ctx.fillRect(out.width / 2 - accentWidth / 2, accentY, accentWidth, accentHeight);

// Draw QR
var x = (out.width - size) / 2;
var y = padTop;
ctx.drawImage(canvas, x, y, size, size);

// Label with text fitting
var maxFontSize = Math.max(16, size * 0.04);
var minFontSize = Math.max(12, size * 0.02);
var labelY = out.height - Math.max(20, padBottom * 0.3);
ctx.fillStyle = '#2C2C2E';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';

// Measure and fit text to available width
var fontSize = maxFontSize;
ctx.font = '600 ' + fontSize + 'px -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif';
var textWidth = ctx.measureText(opts.label).width;
var maxTextWidth = out.width - padX; // keep within horizontal padding
while (textWidth > maxTextWidth && fontSize > minFontSize) {
fontSize -= 1;
ctx.font = '600 ' + fontSize + 'px -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif';
textWidth = ctx.measureText(opts.label).width;
}
ctx.fillText(opts.label, out.width / 2, labelY);

// Replace canvas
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