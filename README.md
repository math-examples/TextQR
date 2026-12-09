# TextQR

A beautiful, privacy-first QR code generator and scanner. Designed for iPhone users, fully compatible with Android Chrome.

Privacy: 100 percent local
Modules: IIFE namespace
Dependencies: qrcode-generator (self-hosted), jsQR (self-hosted)

## Features

- 🔲 Generate QR: Turn any text or URL into a real, scannable QR code instantly (with proper quiet zone padding)
- 📷 Scan QR: Camera-based scanner with native API plus jsQR fallback
- 🖼 Upload QR: Decode QR codes from local images in your gallery
- 🕐 History: Toggle ON or OFF, saves generate and scan records locally
- 🎨 Themes: Three themes: Neutral (default), Blush, Sage
- 🔒 Privacy: Zero data leaves your device. No servers, no tracking, no CDN calls
- 📳 Haptic: Vibrates on successful scan (iOS and Android)
- 📤 Share: Native share sheet or save directly to photos
- 📱 PWA-ready: Add to home screen on iOS and Android

## File Structure

textqr/
  index.html
  css/
    themes.css
    main.css
    components.css
  js/
    lib/
      jsQR.min.js
      qrcode.min.js
    config.js
    generator.js
    history.js
    scanner.js
    settings.js
    ui.js
    app.js
  README.md

## Getting Started

1. Download dependencies (one-time setup):

   cd textqr/js/lib/
   curl -O https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js
   curl -O https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js

   Privacy note: Both libraries are downloaded once to your own server. After that, zero external requests are made.

2. Serve over HTTPS:

   Camera access requires HTTPS. Use any static host (Netlify, Vercel, GitHub Pages, Apache, Nginx).
   For local development: python3 -m http.server 8000

3. Open in browser:

   https://your-domain.com/textqr/

## Themes

- 🟤 Neutral: Warm taupe to Charcoal. Minimalist, editorial, sophisticated. (Default)
- 🩷 Blush: Pink to Lavender. Romantic, playful, feminine.
- 🌿 Sage: Eucalyptus green to Terracotta. Earthy, boho, organic.

Switch anytime from Settings. Theme preference persists via localStorage.

## Platform Support

| Platform | Generate | Scan | Upload | Share |
|----------|----------|------|--------|-------|
| iPhone Safari 17+ | ✅ | ✅ Native + jsQR | ✅ | ✅ |
| Android Chrome | ✅ | ✅ jsQR | ✅ | ✅ |
| Desktop Chrome | ✅ | ✅ Native/jsQR | ✅ | ✅ |
| Firefox | ✅ | ✅ jsQR | ✅ | ✅ |
| iPhone iOS 15/16 | ✅ | ✅ jsQR | ✅ | ✅ |

## Privacy

- 🚫 No analytics: zero tracking scripts
- 🚫 No external requests: after initial load, the app is fully offline
- 💾 No servers: all processing happens on-device
- 🔒 History stays local: stored in localStorage, never transmitted
- 📦 jsQR is self-hosted: lives on your server, not a CDN
- 📦 qrcode-generator is self-hosted: lives on your server, not a CDN

## Architecture

Module Pattern (No ESM)

TextQR uses the IIFE Namespace Pattern -- fully modular without ES modules.

Example:

var TextQR = TextQR || {};

TextQR.Config = (function() {
    // private scope
    return {
        // public API
    };
})();

Benefits:
- Works on every browser (no type="module" needed)
- No CORS issues with file:// or simple hosting
- Scripts load in order via script tags
- Easy to maintain -- each module has a single responsibility

Module Dependency Order:

config.js
ui.js
generator.js
scanner.js
history.js
settings.js
app.js

## Settings

- 🕐 Save History: Default OFF. Toggle to enable or disable history recording.
- 📳 Haptic Feedback: Default ON. Vibrate on successful scan.
- 🎨 Theme: Default Neutral. Choose from Neutral, Blush, Sage.

## Development

Adding a new theme:

1. Add CSS variables in css/themes.css:

[data-theme="ocean"] {
    --primary: #4A90B8;
    --primary-light: #A8C8E0;
    --primary-dark: #2E6A8E;
    --secondary: #5B7B8C;
    --bg: #EBF2F6;
    --text: #1A2B38;
    --text-light: #6B8B9E;
    --success: #4CAF7D;
    --danger: #E07A7A;
    --shadow: 0 10px 40px rgba(74, 144, 184, 0.18);
}

2. Add swatch in index.html:

<div class="theme-option theme-ocean" data-theme="ocean">
    <div class="theme-swatch"></div>
    Ocean
</div>

3. Add swatch gradient in css/components.css:

.theme-ocean .theme-swatch { background: linear-gradient(135deg, #4A90B8, #5B7B8C); }

Adding a new module:

1. Create js/mymodule.js
2. Wrap in IIFE:

var TextQR = TextQR || {};
TextQR.MyModule = (function() {
    function doSomething() { }
    return { doSomething: doSomething };
})();

3. Add script tag to index.html in dependency order
4. Call from app.js or other modules via TextQR.MyModule.doSomething()

## Browser Requirements

- 📷 Camera (Scan): HTTPS plus getUserMedia support
- 🔍 Native QR Detection: BarcodeDetector API (iOS Safari 17+, Chrome 83+)
- 🔄 jsQR Fallback: Works on any browser with Canvas support
- 🔄 qrcode-generator: Works on any browser with Canvas support
- 📤 Web Share: navigator.share (iOS 12+, Android Chrome)
- 💾 localStorage: Required for history and settings

## Roadmap

- PWA manifest plus service worker (offline install)
- Dark mode
- Custom logo overlay on QR codes
- Batch QR generation
- Export history as JSON
- QR code styling (colors, shapes, gradients)

## License

MIT -- feel free to use, modify, and distribute.

Made with care for privacy-conscious users who appreciate beautiful design.