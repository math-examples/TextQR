/* ===== js/sparkle.js ===== */
/* ============ SPARKLE MICRO-INTERACTION ============ */
var TextQR = TextQR || {};

/**
 * Bursts ✨ sparkles around a target element.
 * Designed for iPhone delight — triggers on generate & scan success.
 */
TextQR.Sparkle = (function() {

  function burst(target) {
    var el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;
    var rect = el.getBoundingClientRect();
    var centerX = rect.left + rect.width / 2;
    var centerY = rect.top + rect.height / 2;

    var count = 6 + Math.floor(Math.random() * 3); // 6–8 sparkles
    for (var i = 0; i < count; i++) {
      var particle = document.createElement('div');
      particle.className = 'sparkle-particle';
      particle.textContent = ['✨','⭐','💫','🌟'][Math.floor(Math.random() * 4)];
      particle.style.left = centerX + 'px';
      particle.style.top = centerY + 'px';

      // Random burst direction
      var angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      var distance = 40 + Math.random() * 50;
      var tx = Math.cos(angle) * distance;
      var ty = Math.sin(angle) * distance - 30; // slight upward bias
      particle.style.setProperty('--tx', tx + 'px');
      particle.style.setProperty('--ty', ty + 'px');

      // Random size variation
      particle.style.fontSize = (16 + Math.random() * 10) + 'px';

      document.body.appendChild(particle);

      // Cleanup after animation
      setTimeout(function(p) { return function() { if (p.parentNode) p.parentNode.removeChild(p); }; }(particle), 950);
    }
  }

  return { burst: burst };
})();