/* ===== js/logo.js ===== */
/* ============ LOGO SLOT MODULE ============ */
var TextQR = TextQR || {};
TextQR.Logo = (function() {

  var PRESETS = {
    none: null,
    heart: '❤️',
    star: '⭐',
    sparkle: '✨',
    link: '🔗',
    camera: '📷'
  };

  var currentLogo = 'none';
  var customImage = null;

  function setLogo(type, image) {
    currentLogo = type;
    if (type === 'custom' && image) customImage = image;
  }

  function getLogo() {
    return { type: currentLogo, image: customImage };
  }

  function applyLogo(canvas, options) {
    options = options || {};
    var type = options.type || currentLogo;
    if (type === 'none') return;

    var ctx = canvas.getContext('2d');
    var size = canvas.width;
    var logoRatio = 0.22;
    var bgSize = Math.round(size * logoRatio);
    var iconSize = Math.round(bgSize * 0.6);
    var x = Math.round((size - bgSize) / 2);
    var y = Math.round((size - bgSize) / 2);

    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.imageSmoothingEnabled = true;
    var radius = Math.round(bgSize * 0.22);
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, bgSize, bgSize, radius);
    } else {
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + bgSize - radius, y);
      ctx.arcTo(x + bgSize, y, x + bgSize, y + radius, radius);
      ctx.lineTo(x + bgSize, y + bgSize - radius);
      ctx.arcTo(x + bgSize, y + bgSize, x + bgSize - radius, y + bgSize, radius);
      ctx.lineTo(x + radius, y + bgSize);
      ctx.arcTo(x, y + bgSize, x, y + bgSize - radius, radius);
      ctx.lineTo(x, y + radius);
      ctx.arcTo(x, y, x + radius, y, radius);
    }
    ctx.closePath();
    ctx.fill();

    if (type === 'custom' && customImage) {
      var imgSize = Math.round(bgSize * 0.78);
      var imgX = Math.round((size - imgSize) / 2);
      var imgY = Math.round((size - imgSize) / 2);
      ctx.save();
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(imgX, imgY, imgSize, imgSize, Math.round(imgSize * 0.18));
      } else {
        ctx.arc(imgX + imgSize/2, imgY + imgSize/2, imgSize/2, 0, Math.PI*2);
      }
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(customImage, imgX, imgY, imgSize, imgSize);
      ctx.restore();
    } else {
      var emoji = PRESETS[type];
      if (emoji) {
        ctx.font = iconSize + 'px -apple-system, "SF Pro Display", "SF Pro Text", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(emoji, size / 2, size / 2 + Math.round(iconSize * 0.05));
      }
    }
    ctx.restore();
  }

  function initLogoPicker() {
    var logoRow = document.getElementById('logoRow');
    if (!logoRow) return;

    var uploadInput = document.getElementById('logoUpload');
    if (!uploadInput) {
      uploadInput = document.createElement('input');
      uploadInput.type = 'file';
      uploadInput.id = 'logoUpload';
      uploadInput.accept = 'image/*';
      uploadInput.style.display = 'none';
      logoRow.parentElement.appendChild(uploadInput);
    }

    logoRow.querySelectorAll('.logo-option').forEach(function(option) {
      option.addEventListener('click', function() {
        var logoType = this.getAttribute('data-logo');
        if (logoType === 'upload') {
          uploadInput.click();
        } else {
          logoRow.querySelectorAll('.logo-option').forEach(function(o) { o.classList.remove('active'); });
          this.classList.add('active');
          setLogo(logoType);
          var text = document.getElementById('textInput').value.trim();
          if (text && TextQR.Generator && TextQR.Generator.generate) {
            TextQR.Generator.generate();
          }
        }
      });
    });

    uploadInput.addEventListener('change', function(e) {
      var file = e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function(ev) {
        var img = new Image();
        img.onload = function() {
          logoRow.querySelectorAll('.logo-option').forEach(function(o) { o.classList.remove('active'); });
          logoRow.querySelector('.logo-option[data-logo="upload"]').classList.add('active');
          setLogo('custom', img);
          var text = document.getElementById('textInput').value.trim();
          if (text && TextQR.Generator && TextQR.Generator.generate) {
            TextQR.Generator.generate();
          }
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  return {
    applyLogo: applyLogo,
    setLogo: setLogo,
    getLogo: getLogo,
    initLogoPicker: initLogoPicker
  };
})();