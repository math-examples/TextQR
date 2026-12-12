/* ===== js/i18n.js ===== */
var TextQR = TextQR || {};

TextQR.I18n = (function() {
    // ============ TRANSLATION DICTIONARIES ============
    var dict = {
        en: {
            // Header
            "app_title": "TextQR",
            "app_subtitle": "Create & Scan QR Codes Beautifully",
            "privacy_badge": "🔒 100% Private • No Data Leaves Your Device",
            // Tabs
            "tab_generate": "✨ Generate",
            "tab_scan": "📷 Scan",
            "tab_history": "🕐 History",
            // Generate Tab
            "create_qr": "Create QR Code",
            "text_placeholder": "Enter text, URL, or anything you want to turn into a QR code...",
            "center_logo": "Center Logo",
            "logo_none": "None",
            "logo_text": "Text",
            "logo_image": "Image",
            "logo_text_placeholder": "Enter text or emoji (use ↵ for new line)",
            "logo_text_hint": "Short text works best for scannability (emoji works great!)",
            "choose_image": "📁 Choose Image",
            "logo_shape": "Shape:",
            "shape_circle": "Circle",
            "shape_square": "Square",
            "style_soft": "Soft",
            "style_classic": "Classic",
            "style_dots": "Dots",
            "style_classy": "Classy",
            "frame_toggle_label": "🖼 Frame & Label",
            "frame_toggle_desc": "Add a decorative frame for sharing",
            "generate_btn": "✨ Generate QR Code",
            "save_btn": "💾 Save",
            "share_btn": "📤 Share",
            // Scan Tab
            "scan_qr": "Scan QR Code",
            "upload_image": "🖼 Upload Image",
            "start_scan": "📷 Start Scanning",
            "stop_scan": "⏹ Stop",
            "detected": "✓ Detected",
            "copy_btn": "📋 Copy",
            "open_btn": "🔗 Open",
            // History Tab
            "history_title": "History",
            "filter_all": "All",
            "filter_generate": "Generated",
            "filter_scan": "Scanned",
            "clear_all": "🗑 Clear All",
            "no_items": "No items yet",
            "enable_history_hint": "Enable history in settings",
            "item_count_singular": "1 item",
            "item_count_plural": "{n} items",
            // Settings Tab
            "appearance": "Appearance",
            "preferences": "Preferences",
            "save_history": "📝 Save History",
            "save_history_desc": "Keep a record of generated & scanned codes",
            "haptic_feedback": "📳 Haptic Feedback",
            "haptic_desc": "Vibrate on successful scan",
            "privacy": "Privacy",
            "privacy_desc": "TextQR processes everything on your device. No data is sent to any server. Your history is stored locally in your browser.",
            // History Modal
            "modal_close": "Close",
            "characters_singular": "1 character",
            "characters_plural": "{n} characters",
            "link_indicator": "🔗 Link",
            // Toasts
            "toast_enter_text": "Please enter some text first ✨",
            "toast_generated": "QR Code generated! ✨",
            "toast_verified": "✓ Verified scannable",
            "toast_not_scannable": "⚠️ QR may not scan — try Classic style",
            "toast_saved": "Saved to Photos! 📸",
            "toast_copied": "Copied! 📋",
            "toast_copy_failed": "Copy failed 😢",
            "toast_detected": "QR Code detected! ✨",
            "toast_no_qr": "No QR code found in image 😢",
            "toast_camera_needed": "Camera access needed 📷",
            "toast_scan_unsupported": "QR scanning not supported 😢",
            "toast_history_enabled": "History enabled 📝",
            "toast_history_disabled": "History disabled 🔒",
            "toast_history_cleared": "History cleared 🗑",
            "toast_clipboard_empty": "Clipboard is empty 📋",
            "toast_paste_hint": "Long-press the text box to paste 📋",
            "toast_content_too_long": "Content too long for QR code 😢",
            "toast_logo_too_long": "Text too long for logo — generated without ⚠️",
            "reset_data_title": "Data & Storage",
"reset_data_desc": "Clear all saved data including uploaded logos, QR history, and settings. The app will reset to factory defaults.",
"reset_data_btn": "🗑️ Clear All Data & Reset",
"reset_confirm": "This will permanently delete ALL saved data:\n• Uploaded logos\n• QR history\n• All settings\n\nThe page will reload. Are you sure?",
"reset_done": "All data cleared. The app will now reload.",
"confirm_yes": "Yes",
"confirm_no": "No", 
"confirm_cancel": "Cancel",
"clear_history_confirm": "Clear all history? This cannot be undone.",
"export_all": "Export",
"import_all": "Import",
"clear_all": "Clear",
"clear_history_confirm": "Clear all history? This cannot be undone.",
"toast_no_history_to_export": "No history to export 😢",
"toast_history_exported": "History exported! 📤",
"toast_history_imported": "History imported! 📥",
"toast_import_no_new": "No new items to import",
"toast_import_failed": "Import failed 😢",
"toast_import_invalid": "Invalid history file 😢",
"delete_item": "Delete",
"toast_item_deleted": "Item deleted 🗑",
            // Language selector
            "language": "Language",
            "lang_en": "English",
            "lang_zh": "中文",
            "frame_label": "Scan me ↗",
            "remove_logo": "Remove",
            // Theme names
            "theme_blush": "Blush",
            "theme_neutral": "Neutral",
            "theme_sage": "Sage",
            "theme_lavender": "Lavender",
            "theme_peach": "Peach",
            "theme_mauve": "Mauve",
            "theme_rosegold": "Rose Gold",
            // Time
            "just_now": "Just now",
            "time_minutes": "{n}m ago",
            "time_hours": "{n}h ago",
            "time_days": "{n}d ago"
        },
        zh: {
            // Header
            "app_title": "TextQR",
            "app_subtitle": "精美地创建和扫描二维码",
            "privacy_badge": "🔒 100% 隐私 • 数据不离设备",
            // Tabs
            "tab_generate": "✨ 生成",
            "tab_scan": "📷 扫描",
            "tab_history": "🕐 历史",
            // Generate Tab
            "create_qr": "创建二维码",
            "text_placeholder": "输入文字、网址或任何你想变成二维码的内容...",
            "center_logo": "中心图标",
            "logo_none": "无",
            "logo_text": "文字",
            "logo_image": "图片",
            "logo_text_placeholder": "输入文字或表情（用 ↵ 换行）",
            "logo_text_hint": "短文本更易扫描（表情符号效果很好！）",
            "choose_image": "📁 选择图片",
            "logo_shape": "形状：",
            "shape_circle": "圆形",
            "shape_square": "方形",
            "style_soft": "柔和",
            "style_classic": "经典",
            "style_dots": "圆点",
            "style_classy": "优雅",
            "frame_toggle_label": "🖼 边框和标签",
            "frame_toggle_desc": "添加装饰边框以便分享",
            "generate_btn": "✨ 生成二维码",
            "save_btn": "💾 保存",
            "share_btn": "📤 分享",
            // Scan Tab
            "scan_qr": "扫描二维码",
            "upload_image": "🖼 上传图片",
            "start_scan": "📷 开始扫描",
            "stop_scan": "⏹ 停止",
            "detected": "✓ 已识别",
            "copy_btn": "📋 复制",
            "open_btn": "🔗 打开",
            // History Tab
            "history_title": "历史记录",
            "filter_all": "全部",
            "filter_generate": "已生成",
            "filter_scan": "已扫描",
            "clear_all": "🗑 清除全部",
            "no_items": "暂无记录",
            "enable_history_hint": "请在设置中启用历史记录",
            "item_count_singular": "1 条记录",
            "item_count_plural": "{n} 条记录",
            // Settings Tab
            "appearance": "外观",
            "preferences": "偏好设置",
            "save_history": "📝 保存历史",
            "save_history_desc": "保留已生成和已扫描的记录",
            "haptic_feedback": "📳 触觉反馈",
            "haptic_desc": "扫描成功时振动",
            "privacy": "隐私",
            "privacy_desc": "TextQR 在您的设备上处理所有内容。不会向任何服务器发送数据。您的历史记录仅存储在浏览器本地。",
            // History Modal
            "modal_close": "关闭",
            "characters_singular": "1 个字符",
            "characters_plural": "{n} 个字符",
            "link_indicator": "🔗 链接",
            // Toasts
            "toast_enter_text": "请先输入一些文字 ✨",
            "toast_generated": "二维码已生成！ ✨",
            "toast_verified": "✓ 验证可扫描",
            "toast_not_scannable": "⚠️ 二维码可能无法扫描 — 试试经典样式",
            "toast_saved": "已保存到相册！ 📸",
            "toast_copied": "已复制！ 📋",
            "toast_copy_failed": "复制失败 😢",
            "toast_detected": "二维码已识别！ ✨",
            "toast_no_qr": "图片中未找到二维码 😢",
            "toast_camera_needed": "需要相机权限 📷",
            "toast_scan_unsupported": "不支持二维码扫描 😢",
            "toast_history_enabled": "历史记录已启用 📝",
            "toast_history_disabled": "历史记录已禁用 🔒",
            "toast_history_cleared": "历史记录已清除 🗑",
            "toast_clipboard_empty": "剪贴板为空 📋",
            "toast_paste_hint": "长按文本框粘贴 📋",
            "toast_content_too_long": "内容太长，无法生成二维码 😢",
            "toast_logo_too_long": "文字太长无法添加图标 — 已生成无图标版本 ⚠️",
"reset_data_title": "数据与存储",
"reset_data_desc": "清除所有已保存的数据，包括上传的图标、二维码历史和设置。应用将恢复出厂默认。",
"reset_data_btn": "🗑️ 清除所有数据并重置",
"reset_confirm": "这将永久删除所有已保存的数据：\n• 上传的图标\n• 二维码历史\n• 所有设置\n\n页面将重新加载。确定吗？",
"reset_done": "所有数据已清除。应用即将重新加载。",
"confirm_yes": "是",
"confirm_no": "否",
"confirm_cancel": "取消",
"clear_history_confirm": "清除所有历史记录？此操作无法撤销。",
"export_all": "导出",
"import_all": "导入",
"clear_all": "清除",
"clear_history_confirm": "清除所有历史记录？此操作无法撤销。",
"toast_no_history_to_export": "没有历史记录可导出 😢",
"toast_history_exported": "历史记录已导出！ 📤",
"toast_history_imported": "历史记录已导入！ 📥",
"toast_import_no_new": "没有新记录可导入",
"toast_import_failed": "导入失败 😢",
"toast_import_invalid": "无效的历史文件 😢",
"delete_item": "删除",
"toast_item_deleted": "已删除 🗑",
// Language selector
            "language": "语言",
            "lang_en": "English",
            "lang_zh": "中文",
            "frame_label": "扫描我 ↗",
            "remove_logo": "移除",
            // Theme names
            "theme_blush": "腮红",
            "theme_neutral": "中性",
            "theme_sage": "鼠尾草",
            "theme_lavender": "薰衣草",
            "theme_peach": "蜜桃",
            "theme_mauve": "紫红色",
            "theme_rosegold": "玫瑰金",
            // Time
            "just_now": "刚刚",
            "time_minutes": "{n}分钟前",
            "time_hours": "{n}小时前",
            "time_days": "{n}天前"
        }
    };

    var currentLang = 'en';

    // ============ CORE METHODS ============
    function init() {
        var saved = TextQR.Config.get('language');
        if (saved && dict[saved]) {
            currentLang = saved;
        } else {
            var browserLang = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
            if (browserLang.indexOf('zh') === 0) currentLang = 'zh';
            else currentLang = 'en';
        }
    }

    function t(key, params) {
        var str = (dict[currentLang] && dict[currentLang][key]) || (dict.en[key]) || key;
        if (params) {
            for (var k in params) {
                str = str.replace(new RegExp('\\{' + k + '\\}', 'g'), params[k]);
            }
        }
        return str;
    }

    function setLang(lang) {
        if (!dict[lang]) return;
        currentLang = lang;
        TextQR.Config.set('language', lang);
        applyDOM();
        if (TextQR.History && TextQR.History.render) TextQR.History.render();
    }

    function getLang() { return currentLang; }

    function applyDOM() {
        // Header
        var h1 = document.querySelector('header h1');
        if (h1) h1.textContent = t('app_title');
        var subtitle = document.querySelector('header p');
        if (subtitle) subtitle.textContent = t('app_subtitle');
        var privacy = document.querySelector('.privacy-badge');
        if (privacy) privacy.innerHTML = t('privacy_badge');

        // Tabs
        document.querySelectorAll('.tab-btn').forEach(function(btn) {
            var tab = btn.dataset.tab;
            if (tab === 'generate') btn.innerHTML = t('tab_generate');
            else if (tab === 'scan') btn.innerHTML = t('tab_scan');
            else if (tab === 'history') btn.innerHTML = t('tab_history');
            else if (tab === 'settings') btn.innerHTML = '⚙️';
        });

// Generate tab
var genCard = document.querySelector('#generate .card');
if (genCard) {
    var title = genCard.querySelector('.card-title');
    if (title) {
        var txtSpan = title.querySelector('.card-title-text');
        if (txtSpan) {
            txtSpan.textContent = t('create_qr');
        } else {
            // fallback for old structure
            var icon = title.querySelector('.icon');
            title.innerHTML = '';
            if (icon) title.appendChild(icon);
            title.appendChild(document.createTextNode(' ' + t('create_qr')));
        }
    }
    var ta = genCard.querySelector('#textInput');
    if (ta) ta.placeholder = t('text_placeholder');
}
        // Logo section
        var logoLabel = document.querySelector('.logo-section .section-label');
        if (logoLabel) logoLabel.textContent = t('center_logo');
        document.querySelectorAll('.logo-type-segment .segment-btn').forEach(function(b) {
            if (b.dataset.logoType === 'none') b.textContent = t('logo_none');
            if (b.dataset.logoType === 'text') b.textContent = t('logo_text');
            if (b.dataset.logoType === 'image') b.textContent = t('logo_image');
        });
        var logoTa = document.querySelector('#logoTextOptions .logo-text-input');
        if (logoTa) logoTa.placeholder = t('logo_text_placeholder');
        var logoHint = document.querySelector('.logo-text-hint');
        if (logoHint) logoHint.textContent = t('logo_text_hint');
        var uploadBtn = document.querySelector('.logo-upload-btn');
        if (uploadBtn) uploadBtn.innerHTML = t('choose_image');
        var shapeLabel = document.querySelector('.logo-shape-label');
        if (shapeLabel) shapeLabel.textContent = t('logo_shape');
        document.querySelectorAll('.logo-shape-row .segment-btn').forEach(function(b) {
            if (b.dataset.logoShape === 'circle') b.textContent = t('shape_circle');
            if (b.dataset.logoShape === 'rounded-square') b.textContent = t('shape_square');
        });
        // Style picker
        document.querySelectorAll('#stylePicker .segment-btn').forEach(function(b) {
            if (b.dataset.style === 'soft') b.textContent = t('style_soft');
            if (b.dataset.style === 'classic') b.textContent = t('style_classic');
            if (b.dataset.style === 'dots') b.textContent = t('style_dots');
            if (b.dataset.style === 'classy') b.textContent = t('style_classy');
        });
        // Frame toggle
        var frameRow = document.querySelector('#generate .toggle-row');
        if (frameRow) {
            var frameLbl = frameRow.querySelector('.toggle-label');
            if (frameLbl) {
                var spans = frameLbl.querySelectorAll('span');
                if (spans[0]) spans[0].textContent = t('frame_toggle_label');
                if (spans[1]) spans[1].textContent = t('frame_toggle_desc');
            }
        }
        var genBtn = document.getElementById('generateBtn');
        if (genBtn) genBtn.innerHTML = t('generate_btn');
        var saveBtn = document.getElementById('saveBtn');
        if (saveBtn) saveBtn.innerHTML = t('save_btn');
        var shareBtn = document.getElementById('shareBtn');
        if (shareBtn) shareBtn.innerHTML = t('share_btn');

        // Scan tab
        var scanCard = document.querySelector('#scan .card');
        if (scanCard) {
            var scanTitle = scanCard.querySelector('.card-title');
            if (scanTitle) {
                var icon2 = scanTitle.querySelector('.icon');
                scanTitle.innerHTML = '';
                if (icon2) scanTitle.appendChild(icon2);
                scanTitle.appendChild(document.createTextNode(' ' + t('scan_qr')));
            }
            var uploadBtn2 = scanCard.querySelector('#uploadBtn');
            if (uploadBtn2) uploadBtn2.innerHTML = t('upload_image');
            var scanBtn = scanCard.querySelector('#scanBtn');
            if (scanBtn) scanBtn.innerHTML = t('start_scan');
            var stopBtn = scanCard.querySelector('#stopScanBtn');
            if (stopBtn) stopBtn.innerHTML = t('stop_scan');
        }
        // History tab
        var histCard = document.querySelector('#history .card');
        if (histCard) {
            var histTitle = histCard.querySelector('.card-title');
            if (histTitle) {
                var icon3 = histTitle.querySelector('.icon');
                histTitle.innerHTML = '';
                if (icon3) histTitle.appendChild(icon3);
                histTitle.appendChild(document.createTextNode(' ' + t('history_title')));
            }
            document.querySelectorAll('#historyFilter .segment-btn').forEach(function(b) {
                if (b.dataset.filter === 'all') b.textContent = t('filter_all');
                if (b.dataset.filter === 'generate') b.textContent = t('filter_generate');
                if (b.dataset.filter === 'scan') b.textContent = t('filter_scan');
            });
            var clearBtn = document.getElementById('clearHistoryBtn');
            if (clearBtn) clearBtn.innerHTML = t('clear_all');
        }
// In applyDOM(), replace the card-title loop with:
var setCards = document.querySelectorAll('#settings .card');
setCards.forEach(function(card) {
    var ct = card.querySelector('.card-title');
    if (!ct) return;
    var icon = ct.querySelector('.icon');
    
    // Find or create the text span
    var titleText = ct.querySelector('.card-title-text');
    if (!titleText) {
        // First run: preserve icon, wrap text in span
        var textNode = Array.from(ct.childNodes).find(n => n.nodeType === 3 && n.textContent.trim());
        if (textNode) textNode.remove();
        titleText = document.createElement('span');
        titleText.className = 'card-title-text';
        ct.appendChild(titleText);
    }
    
    var txt = ct.textContent;
    if (icon && !ct.contains(icon)) ct.insertBefore(icon, ct.firstChild);
    
    // ✅ ADD THIS LINE HERE:
    titleText.style.opacity = '0';
    
    // ✅ WRAP THE IF/ELSE CHAIN IN A SETTIMEOUT:
    setTimeout(function() {
        if (txt.indexOf('Appearance') !== -1 || txt.indexOf('外观') !== -1 || txt.indexOf('🎨') !== -1) {
            titleText.textContent = t('appearance');
        } else if (txt.indexOf('Preferences') !== -1 || txt.indexOf('偏好') !== -1 || txt.indexOf('⚙️') !== -1) {
            titleText.textContent = t('preferences');
        } else if (txt.indexOf('Language') !== -1 || txt.indexOf('语言') !== -1 || txt.indexOf('🌐') !== -1) {
            titleText.textContent = t('language');
        } else if (txt.indexOf('Privacy') !== -1 || txt.indexOf('隐私') !== -1 || txt.indexOf('🔒') !== -1) {
            titleText.textContent = t('privacy');
        }
        // ✅ ADD THIS LINE INSIDE THE SETTIMEOUT, AFTER THE IF/ELSE:
        titleText.style.opacity = '1';
    }, 150);
});
        // Settings toggles
        var toggles = document.querySelectorAll('#settings .toggle-row');
        toggles.forEach(function(row) {
            var lbl = row.querySelector('.toggle-label');
            if (!lbl) return;
            var spans = lbl.querySelectorAll('span');
            if (!spans[0]) return;
            var t1 = spans[0].textContent.trim();
            if (t1.indexOf('Save History') !== -1 || t1.indexOf('保存历史') !== -1) {
                spans[0].textContent = t('save_history');
                if (spans[1]) spans[1].textContent = t('save_history_desc');
            }
            if (t1.indexOf('Haptic') !== -1 || t1.indexOf('触觉') !== -1) {
                spans[0].textContent = t('haptic_feedback');
                if (spans[1]) spans[1].textContent = t('haptic_desc');
            }
        });
var privacyDesc = document.querySelector('[data-i18n-key="privacy_desc"]');
if (privacyDesc) privacyDesc.textContent = t('privacy_desc');

        // Modal
        var modalClose1 = document.getElementById('modalCloseBtn2');
        if (modalClose1) modalClose1.textContent = t('modal_close');
        var modalCopy = document.getElementById('modalCopyBtn');
        if (modalCopy) modalCopy.innerHTML = t('copy_btn');

        // Theme names
        document.querySelectorAll('.theme-option [data-i18n-theme]').forEach(function(el) {
            var key = el.getAttribute('data-i18n-theme');
            el.textContent = t(key);
        });
        // Scan result detected text
var scanDetected = document.querySelector('#scanResult > div:first-child');
if (scanDetected) scanDetected.textContent = t('detected');

// Scan result buttons
var copyScanBtn = document.getElementById('copyScanBtn');
if (copyScanBtn) copyScanBtn.innerHTML = t('copy_btn');

var openLinkBtn = document.getElementById('openLinkBtn');
if (openLinkBtn) openLinkBtn.innerHTML = t('open_btn');
// Reset card translations
var resetTitle = document.querySelector('[data-i18n-key="reset_data_title"]');
if (resetTitle) resetTitle.textContent = t('reset_data_title');
var resetDesc = document.querySelector('[data-i18n-key="reset_data_desc"]');
if (resetDesc) resetDesc.textContent = t('reset_data_desc');
var resetBtn = document.querySelector('[data-i18n-key="reset_data_btn"]');
if (resetBtn) resetBtn.textContent = t('reset_data_btn');
    }

    return { init: init, t: t, setLang: setLang, getLang: getLang, applyDOM: applyDOM };
})();