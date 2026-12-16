// KOPIA DO PODGLĄDU, BEZ SIECI. Nie wstawiać na stronę: niczego nie liczy i niczego nie wysyła. Na stronie działa adresometr.pl/widget/NAZWA.js
// Adresometr widget — v6.0 (24.11.2026: prowadzenie przez formularz, adres spoza listy, poprawka listy miast; flagi per widget: rodzaj nieruchomości, wycena indywidualna, ostrzeżenie o małej próbie)
(function() {
  var WIDGET_VERSION = "v6.1.1";
  var awRec = null;  // 24.11.2026: nagrania widgetu (modul na koncu pliku)
  if (window.__adresometrWidget_dolinski_demo) return;
  window.__adresometrWidget_dolinski_demo = true;

  var CFG = {"slug": "dolinski-demo", "brandColor": "#0e1b3d", "brandLogo": "", "brandName": "Mirosław Doliński", "contactPhone": "691 847 870", "allowedCities": ["Warszawa"], "ctaText": "Wycena mieszkania online", "apiBase": "", "clientPrivacyUrl": "https://sprzedaj-miroslawdolinski.pl/polityka-prywatnosci/", "clientTermsUrl": "", "widgetType": "sale", "clientLegalName": "Agencja Nieruchomości Mirosław Doliński", "clientNip": "", "hideBranding": false, "customCss": ".aw-card{border:0;border-radius:18px;padding:20px 18px 18px;max-width:none;box-shadow:none;font-family:\"League Spartan\",Inter,Arial,sans-serif;color:#1a2038}\n.aw-header{display:none}\n.aw-progress{margin-bottom:14px}\n.aw-progress-step{height:5px;background:#e2dbc6}\n.aw-progress-step.done,.aw-progress-step.active{background:#c9a24b}\n.aw-step-meta{font-family:inherit;font-size:15px;font-weight:500;letter-spacing:0;text-transform:none;color:#555c70;margin-bottom:4px}\n.aw-h,.aw-anim-title,.aw-success-h{font-family:inherit;font-size:23px;line-height:1.15;letter-spacing:-.01em;color:#0e1b3d}\n.aw-sub,.aw-anim-sub,.aw-success-sub{font-size:16px;color:#555c70;margin-bottom:16px}\n.aw-row{margin-bottom:14px}\n.aw-grid{grid-template-columns:1fr 1fr!important;gap:12px!important}\n.aw-grid>div{min-width:0}\n.aw-label{font-size:15px;color:#1a2038;margin-bottom:5px;letter-spacing:0}\n.aw-input,.aw-dd-trigger{min-height:50px;font-size:17px;border-color:#b9b7ab;font-family:inherit}\n.aw-input::placeholder,.aw-dd-placeholder{color:#767b8a}\n.aw-dd-opt,.aw-chip,.aw-radio-label,.aw-est-chip{font-size:16px;font-family:inherit}\n.aw-est-chip.active{color:#0e1b3d}\n.aw-btn{min-height:56px;font-family:inherit;font-size:19px;font-weight:700}\n.aw-btn-primary{background:#c9a24b;color:#0e1b3d}\n.aw-btn-primary:hover{background:#ddb85f;filter:none}\n.aw-btn-primary:disabled{opacity:1;background:#e2dbc6;color:#6a6552}\n.aw-consent-text,.aw-hint{font-size:14px;color:#555c70}\n.aw-info-mini,.aw-info-mini-links,.aw-footer{font-size:13px;color:#666c7e}\n.aw-footer{margin-top:14px}\n.aw-footer a{color:#555c70}\n.aw-anim-step{font-size:15px;color:#555c70}\n.aw-range-value{font-family:inherit}\n@media(min-width:900px){.aw-card{padding:28px 30px 24px}}\n", "smsVerification": false, "estateTypes": true, "manualFallback": true, "lowSampleWarning": false, "addrExamples": {"Warszawa": "Zagłoby 7"}, "recording": "off"};

  function escHTML(s) {
    if (s == null) return '';
    return String(s).replace(/[&<>"']/g, function(c) {
      return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];
    });
  }
  if (!/^#[0-9a-f]{6}$/i.test(CFG.brandColor)) CFG.brandColor = '#10b981';
  if (CFG.brandLogo && !/^https:\/\//i.test(CFG.brandLogo)) CFG.brandLogo = '';

  // === Lucide SVG icon set (inline, currentColor) ===
  var ICONS = {
    'map-pin':       '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    'home':          '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    'search':        '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    'check':         '<polyline points="20 6 9 17 4 12"/>',
    'check-circle':  '<path d="M21.801 10A10 10 0 1 1 17 3.335"/><path d="m9 11 3 3L22 4"/>',
    'arrow-right':   '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    'arrow-left':    '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
    'mail':          '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    'phone':         '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    'user':          '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    'shield-check':  '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    'tag':           '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
    'shopping-bag':  '<path d="M16 10a4 4 0 0 1-8 0"/><path d="M3.103 6.034h17.794"/><path d="M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z"/>',
    'landmark':      '<line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/>',
    'scroll-text':   '<path d="M15 12h-5"/><path d="M15 8h-5"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/><path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3"/>',
    'scissors':      '<circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/>',
    'lightbulb':     '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    'sparkles':      '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
    'building':      '<rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/>',
    'loader':        '<path d="M12 2v4"/><path d="m16.2 7.8 2.9-2.9"/><path d="M18 12h4"/><path d="m16.2 16.2 2.9 2.9"/><path d="M12 18v4"/><path d="m4.9 19.1 2.9-2.9"/><path d="M2 12h4"/><path d="m4.9 4.9 2.9 2.9"/>',
    'sliders':       '<line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/>',
    'ruler':         '<path d="M21.3 8.7 8.7 21.3a2.41 2.41 0 0 1-3.4 0l-2.6-2.6a2.41 2.41 0 0 1 0-3.4L15.3 2.7a2.41 2.41 0 0 1 3.4 0l2.6 2.6a2.41 2.41 0 0 1 0 3.4Z"/><path d="m7.5 10.5 2 2"/><path d="m10.5 7.5 2 2"/><path d="m13.5 4.5 2 2"/><path d="m4.5 13.5 2 2"/>',
    'door-closed':   '<path d="M18 20V6a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v14"/><path d="M2 20h20"/><path d="M14 12v.01"/>',
    'key':           '<path d="m21 2-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-2.5 2.5"/><path d="m18.5 4.5-2.5 2.5"/><path d="m16 7-2.5 2.5"/>',
    'layers':        '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
    'calendar':      '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
    'building-2':    '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
    'briefcase':     '<rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    'arrow-up-down': '<path d="m21 16-4 4-4-4"/><path d="M17 20V4"/><path d="m3 8 4-4 4 4"/><path d="M7 4v16"/>',
    'sun':           '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    'package':       '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><polyline points="3.29 7 12 12 20.71 7"/><path d="m7.5 4.27 9 5.15"/>',
    'car':           '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
    'trees':         '<path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z"/><path d="M7 16v6"/><path d="M13 19h6"/><path d="M12 19h.01"/><path d="M17 22v-6"/><path d="M14 16h.01"/><path d="M14 13a3 3 0 1 1 6 0"/><path d="M20 7v.01"/><path d="M20 13v.01"/><circle cx="17" cy="10" r="3"/>',
    'shield':        '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    'chevron-down':  '<path d="m6 9 6 6 6-6"/>',
    'wallet':        '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    'sticky-note':   '<path d="M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11l5-5V5a2 2 0 0 0-2-2z"/><path d="M15 3v6h6"/>',
    'split':         '<path d="M16 3h5v5"/><path d="M8 3H3v5"/><path d="M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3"/><path d="m15 9 6-6"/>',
    'help-circle':   '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    'wrench':        '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    'star':          '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    'file-text':     '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><polyline points="10 9 9 9 8 9"/>',
    'shield-alert':  '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
    'megaphone':     '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
    'alert-circle':  '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
    'x':             '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  };
  function ico(name, size) {
    var p = ICONS[name] || '';
    var s = size || 18;
    return '<svg class="aw-ico" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  }

  var mount = document.querySelector('[data-adresometr-widget="' + CFG.slug + '"]');
  if (!mount) {
    var thisScript = document.currentScript || document.querySelector('script[src*="' + CFG.slug + '.js"]');
    if (!thisScript) { console.warn('[Adresometr] Brak mount pointu'); return; }
    mount = document.createElement('div');
    thisScript.parentNode.insertBefore(mount, thisScript);
  }
  var shadow = mount.attachShadow({ mode: 'open' });

  var citiesOpts = (CFG.allowedCities.length > 0 ? CFG.allowedCities : ['Warszawa','Kraków','Wrocław','Poznań','Gdańsk'])
    .map(function(c) { return '<option value="' + c + '">' + c + '</option>'; }).join('');

  // === MINIMALIST STYLES (v4) ===
  shadow.innerHTML = ''
    + '<style>'
    + '@import url("https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap");'
    + ':host{all:initial;display:block;font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#0f172a;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}'
    + '*{box-sizing:border-box}'
    + '.aw-card{background:#fff;border:1px solid #e8edf2;border-top:3px solid ' + CFG.brandColor + ';border-radius:16px;padding:36px;max-width:560px;box-shadow:0 1px 3px rgba(15,23,42,0.04);position:relative}'
    + '.aw-header{display:flex;align-items:center;gap:14px;margin-bottom:28px}'
    + '.aw-logo{height:36px;width:auto;max-width:160px;object-fit:contain}'
    + '.aw-brand-fallback{font-family:Montserrat,Inter,sans-serif;font-size:16px;font-weight:700;color:#0f172a;letter-spacing:-0.2px}'
    + '.aw-tagline{font-size:11px;color:#94a3b8;font-weight:500;text-transform:uppercase;letter-spacing:1.2px;margin-top:3px}'
    // Progress: dots + step text
    + '.aw-progress{display:flex;align-items:center;gap:6px;margin-bottom:28px}'
    + '.aw-progress-step{flex:1;height:3px;background:#eef1f5;border-radius:2px;transition:background 0.4s}'
    + '.aw-progress-step.done{background:' + CFG.brandColor + '}'
    + '.aw-progress-step.active{background:' + CFG.brandColor + '}'
    + '.aw-step-meta{font-family:Inter;font-size:11px;font-weight:600;color:#94a3b8;letter-spacing:0.4px;text-transform:uppercase;margin-bottom:10px}'
    + '.aw-h{font-family:Montserrat,Inter,sans-serif;font-size:24px;font-weight:700;color:#0f172a;margin:0 0 8px;letter-spacing:-0.5px;line-height:1.25}'
    + '.aw-sub{font-size:14px;color:#64748b;margin:0 0 28px;line-height:1.5}'
    + '.aw-row{margin-bottom:18px;position:relative}'
    + '.aw-label{display:flex;align-items:center;gap:7px;font-size:12px;font-weight:600;color:#475569;margin-bottom:8px;letter-spacing:0.1px;min-height:18px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.aw-label-ico{display:inline-flex;color:#94a3b8;flex-shrink:0}'
    + '.aw-grid > div{display:flex;flex-direction:column}'
    + '.aw-grid > div > .aw-input,.aw-grid > div > .aw-dd,.aw-grid > div > .aw-tri,.aw-grid > div > .aw-input-wrap{margin-top:auto}'
    + '.aw-input-wrap{position:relative}'
    + '.aw-input-icon{position:absolute;left:14px;top:50%;transform:translateY(-50%);color:#94a3b8;pointer-events:none}'
    + '.aw-input{width:100%;padding:12px 14px;border:1.5px solid #e8edf2;border-radius:12px;font-size:14px;color:#0f172a;background:#fff;outline:none;font-family:inherit;transition:border-color 0.15s,box-shadow 0.15s}'
    + '.aw-input.aw-input-with-icon{padding-left:42px}'
    + '.aw-input:focus{border-color:' + CFG.brandColor + ';box-shadow:0 0 0 3px ' + CFG.brandColor + '20}'
    + '.aw-input::placeholder{color:#cbd5e1}'
    + 'select.aw-input{cursor:pointer;appearance:none;background-image:url("data:image/svg+xml;utf8,<svg xmlns=\\"http://www.w3.org/2000/svg\\" width=\\"12\\" height=\\"12\\" viewBox=\\"0 0 24 24\\" fill=\\"none\\" stroke=\\"%2394a3b8\\" stroke-width=\\"2.5\\" stroke-linecap=\\"round\\" stroke-linejoin=\\"round\\"><path d=\\"m6 9 6 6 6-6\\"/></svg>");background-repeat:no-repeat;background-position:right 14px center;padding-right:38px}'
    // === Custom dropdown (replaces native select) ===
    + '.aw-dd{position:relative}'
    + '.aw-combo .aw-input{padding-right:36px;width:100%;box-sizing:border-box}'
    + '.aw-combo-chevron{position:absolute;right:12px;top:50%;transform:translateY(-50%);pointer-events:none;color:#94a3b8;display:flex;align-items:center}'
    + '.aw-dd-trigger{width:100%;padding:12px 14px;padding-right:38px;border:1.5px solid #e8edf2;border-radius:12px;font-size:14px;color:#0f172a;background:#fff;cursor:pointer;font-family:inherit;text-align:left;display:flex;align-items:center;gap:10px;transition:border-color 0.15s,box-shadow 0.15s;position:relative;line-height:1.3}'
    + '.aw-dd-trigger:hover{border-color:#cbd5e1}'
    + '.aw-dd.open .aw-dd-trigger,.aw-dd-trigger:focus{border-color:' + CFG.brandColor + ';box-shadow:0 0 0 3px ' + CFG.brandColor + '20;outline:none}'
    + '.aw-dd-placeholder{color:#cbd5e1}'
    + '.aw-dd-value{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '.aw-dd-chevron{position:absolute;right:14px;top:50%;transform:translateY(-50%);color:#94a3b8;transition:transform 0.2s ease;display:inline-flex;pointer-events:none}'
    + '.aw-dd.open .aw-dd-chevron{transform:translateY(-50%) rotate(180deg)}'
    + '.aw-dd-menu{position:absolute;top:calc(100% + 6px);left:0;right:0;background:#fff;border:1px solid #e8edf2;border-radius:12px;box-shadow:0 12px 32px rgba(15,23,42,0.12),0 2px 6px rgba(15,23,42,0.04);max-height:280px;overflow-y:auto;z-index:1100;display:none;animation:aw-slideDown 0.15s ease-out;padding:6px}'
    + '.aw-dd.open .aw-dd-menu{display:block}'
    + '.aw-dd-opt{padding:10px 12px;font-size:13.5px;color:#475569;cursor:pointer;display:flex;align-items:center;gap:10px;border-radius:8px;transition:background 0.1s;font-weight:500}'
    + '.aw-dd-opt:hover,.aw-dd-opt.aw-dd-active{background:' + CFG.brandColor + '08;color:' + CFG.brandColor + '}'
    + '.aw-dd-opt.aw-dd-selected{background:' + CFG.brandColor + '12;color:' + CFG.brandColor + ';font-weight:600}'
    + '.aw-dd-opt-check{margin-left:auto;color:' + CFG.brandColor + ';display:none}'
    + '.aw-dd-opt.aw-dd-selected .aw-dd-opt-check{display:inline-flex}'
    + '.aw-dd-opt-ico{color:#94a3b8;flex-shrink:0;display:inline-flex}'
    + '.aw-dd-opt:hover .aw-dd-opt-ico,.aw-dd-opt.aw-dd-selected .aw-dd-opt-ico{color:' + CFG.brandColor + '}'
    + '.aw-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}'
    + '.aw-grid-3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px}'
    + '@media(max-width:480px){.aw-grid,.aw-grid-3{grid-template-columns:1fr}.aw-card{padding:24px;border-radius:14px}.aw-h{font-size:20px}}'
    + '.aw-hint{font-size:12px;color:#94a3b8;margin-top:6px;line-height:1.4}'
    + '.aw-hint b{color:#475569;font-weight:600}'
    + '.aw-field-error{font-size:11.5px;color:#dc2626;margin-top:5px;line-height:1.4;display:flex;align-items:center;gap:5px;font-weight:500}'
    + '.aw-input.aw-input-invalid{border-color:#fca5a5;background:#fef2f2}'
    + '.aw-input.aw-input-invalid:focus{border-color:#dc2626;box-shadow:0 0 0 3px #dc262620}'
    // Tri-state — clean segmented
    + '.aw-tri{display:flex;border:1.5px solid #e8edf2;border-radius:10px;overflow:hidden;background:#fff}'
    + '.aw-tri-btn{flex:1;padding:10px 6px;border:0;background:transparent;cursor:pointer;font-size:13px;color:#64748b;font-weight:500;font-family:inherit;transition:all 0.15s;border-right:1px solid #e8edf2}'
    + '.aw-tri-btn:last-child{border-right:0}'
    + '.aw-tri-btn:hover{background:#f8fafc;color:#0f172a}'
    + '.aw-tri-btn.aw-tri-active{background:' + CFG.brandColor + ';color:#fff;font-weight:600}'
    // === Chip-style features (krok 2 redesign) ===
    + '.aw-chips-intro{font-size:13px;color:#64748b;margin:0 0 14px;line-height:1.5}'
    + '.aw-chips{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:8px}'
    + '@media(max-width:480px){.aw-chips{grid-template-columns:1fr}}'
    + '.aw-chip{display:flex;align-items:center;gap:10px;padding:11px 14px;border:1.5px solid #e8edf2;border-radius:10px;background:#fff;cursor:pointer;font-size:13.5px;color:#475569;font-weight:500;font-family:inherit;transition:all 0.15s;text-align:left;width:100%}'
    + '.aw-chip:hover{border-color:#cbd5e1;background:#fafbfc}'
    + '.aw-chip-ico{flex-shrink:0;color:#94a3b8;display:inline-flex;transition:color 0.15s}'
    + '.aw-chip-label{flex:1;min-width:0}'
    + '.aw-chip-state{flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;border:1.5px solid #e2e8f0;color:#cbd5e1;transition:all 0.15s}'
    + '.aw-chip[data-v="true"]{border-color:' + CFG.brandColor + ';background:' + CFG.brandColor + '08;color:#0f172a;font-weight:600}'
    + '.aw-chip[data-v="true"] .aw-chip-ico,.aw-chip[data-v="true"] .aw-chip-state{color:#fff;background:' + CFG.brandColor + ';border-color:' + CFG.brandColor + '}'
    + '.aw-chip-hint{display:flex;align-items:center;gap:6px;font-size:11.5px;color:#94a3b8;margin-top:6px;padding:0 4px}'
    // === Label z helper button "?" (otwiera tooltip-modal) ===
    + '.aw-label-helper{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:50%;background:#eef1f5;color:#64748b;cursor:pointer;border:0;font-family:inherit;font-size:11px;font-weight:700;margin-left:4px;transition:all 0.15s}'
    + '.aw-label-helper:hover{background:' + CFG.brandColor + ';color:#fff}'
    // === Standard preview modal ===
    + '.aw-std-overlay{position:fixed;inset:0;background:rgba(15,23,42,0.65);backdrop-filter:blur(4px);z-index:9999;display:none;align-items:center;justify-content:center;padding:20px;animation:aw-fadeIn 0.2s ease}'
    + '.aw-std-overlay.open{display:flex}'
    + '@keyframes aw-fadeIn{from{opacity:0}to{opacity:1}}'
    + '.aw-std-modal{background:#fff;border-radius:16px;max-width:560px;width:100%;max-height:85vh;overflow-y:auto;padding:24px;box-shadow:0 20px 60px rgba(0,0,0,0.3)}'
    + '.aw-std-modal-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px}'
    + '.aw-std-modal-title{font-family:Montserrat,Inter,sans-serif;font-size:18px;font-weight:700;color:#0f172a;margin:0}'
    + '.aw-std-modal-close{width:32px;height:32px;border-radius:50%;border:0;background:#f1f5f9;color:#64748b;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;transition:all 0.15s}'
    + '.aw-std-modal-close:hover{background:#e2e8f0;color:#0f172a}'
    + '.aw-std-modal-sub{font-size:13px;color:#64748b;margin:0 0 18px;line-height:1.5}'
    + '.aw-std-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}'
    + '@media(max-width:480px){.aw-std-grid{grid-template-columns:1fr}}'
    + '.aw-std-card{border:1.5px solid #e8edf2;border-radius:12px;overflow:hidden;cursor:pointer;background:#fff;transition:all 0.15s;font-family:inherit;text-align:left;padding:0}'
    + '.aw-std-card:hover{border-color:' + CFG.brandColor + ';transform:translateY(-2px);box-shadow:0 4px 12px rgba(15,23,42,0.08)}'
    + '.aw-std-card.selected{border-color:' + CFG.brandColor + ';background:' + CFG.brandColor + '08}'
    + '.aw-std-card-img{width:100%;aspect-ratio:4/3;object-fit:cover;display:block;background:#f1f5f9}'
    + '.aw-std-card-body{padding:10px 12px}'
    + '.aw-std-card-name{font-size:13px;font-weight:700;color:#0f172a;margin:0 0 2px;font-family:Montserrat,Inter,sans-serif}'
    + '.aw-std-card-desc{font-size:11px;color:#64748b;line-height:1.4;margin:0}'
    // === Radio cards (krok 3) ===
    + '.aw-radio-list{display:flex;flex-direction:column;gap:10px}'
    + '.aw-radio-card{display:flex;align-items:center;gap:14px;padding:16px 18px;border:1.5px solid #e8edf2;border-radius:12px;background:#fff;cursor:pointer;font-family:inherit;text-align:left;width:100%;transition:all 0.15s;color:#475569}'
    + '.aw-radio-card:hover{border-color:#cbd5e1;background:#fafbfc}'
    + '.aw-radio-card.active{border-color:' + CFG.brandColor + ';background:' + CFG.brandColor + '08}'
    + '.aw-radio-ico{flex-shrink:0;color:#94a3b8;display:inline-flex;transition:color 0.15s}'
    + '.aw-radio-card.active .aw-radio-ico{color:' + CFG.brandColor + '}'
    + '.aw-radio-label{flex:1;min-width:0;font-size:14px;font-weight:600;color:#0f172a;line-height:1.3}'
    + '.aw-radio-card.active .aw-radio-label{color:' + CFG.brandColor + '}'
    + '.aw-radio-dot{position:relative;width:20px;height:20px;border-radius:50%;border:2px solid #e2e8f0;flex-shrink:0;transition:all 0.15s;background:#fff}'
    + '.aw-radio-card.active .aw-radio-dot{border-color:' + CFG.brandColor + ';background:' + CFG.brandColor + ';box-shadow:inset 0 0 0 3px #fff}'
    // Autocomplete dropdown
    + '.aw-suggestions{position:absolute;top:100%;left:0;right:0;background:#fff;border:1px solid #e8edf2;border-radius:12px;box-shadow:0 12px 32px rgba(15,23,42,0.12),0 2px 6px rgba(15,23,42,0.04);max-height:300px;overflow-y:auto;z-index:1000;margin-top:6px;animation:aw-slideDown 0.15s ease-out;overflow-x:hidden}'
    + '@keyframes aw-slideDown{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:translateY(0)}}'
    + '.aw-suggestion-item{padding:11px 14px;cursor:pointer;display:flex;align-items:center;gap:12px;transition:background 0.12s;border-bottom:1px solid #f1f5f9}'
    + '.aw-suggestion-item:last-child{border-bottom:0}'
    + '.aw-suggestion-item:hover,.aw-suggestion-item.active{background:' + CFG.brandColor + '08}'
    + '.aw-suggestion-item:hover .aw-sugg-ico,.aw-suggestion-item.active .aw-sugg-ico{color:' + CFG.brandColor + '}'
    + '.aw-sugg-ico{display:inline-flex;color:#cbd5e1;flex-shrink:0;transition:color 0.12s}'
    + '.aw-sugg-body{flex:1;min-width:0;display:flex;justify-content:space-between;align-items:baseline;gap:10px}'
    + '.aw-sugg-name{font-size:13.5px;color:#0f172a;font-weight:600;line-height:1.3;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '.aw-sugg-meta{font-size:11px;color:#94a3b8;font-weight:500;font-variant-numeric:tabular-nums;flex-shrink:0;letter-spacing:0.2px}'
    + '.aw-sugg-empty{padding:16px;font-size:13px;color:#94a3b8;text-align:center;display:flex;align-items:center;justify-content:center;gap:8px}'
    + '.aw-sugg-empty .aw-ico{color:#cbd5e1}'
    // Purpose buttons
    // 22.05.2026: Rent breakdown (czynsz najmu + admin = total dla najemcy)
    + '.aw-rent-breakdown{margin-top:14px;padding:14px 16px;background:#f8fafc;border-radius:12px;border:1px solid #e2e8f0}'
    + '.aw-rent-row{display:flex;justify-content:space-between;align-items:baseline;padding:5px 0;font-size:13.5px;color:#475569}'
    + '.aw-rent-row b{color:#0f172a;font-weight:600;font-feature-settings:"tnum"}'
    + '.aw-rent-row-admin{color:#64748b;font-size:12.5px}'
    + '.aw-rent-row-admin small{font-size:10.5px;font-weight:400;opacity:0.7}'
    + '.aw-rent-row-total{margin-top:8px;padding-top:10px;border-top:1.5px solid #e2e8f0;font-size:14.5px;color:#0f172a}'
    + '.aw-rent-row-total b{color:' + CFG.brandColor + ';font-size:15.5px;font-weight:700}'
    // 22.05.2026: Toggle wynajem/sprzedaż na samej górze formularza
    + '.aw-tx-toggle{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:20px;padding:4px;background:#f1f5f9;border-radius:12px}'
    + '.aw-tx-chip{padding:12px 14px;border:none;border-radius:9px;background:transparent;cursor:pointer;font-family:inherit;font-size:13.5px;font-weight:600;color:#64748b;display:flex;align-items:center;justify-content:center;gap:8px;transition:all 0.18s}'
    + '.aw-tx-chip:hover{color:#0f172a;background:rgba(255,255,255,0.5)}'
    + '.aw-tx-chip.active{background:#fff;color:' + CFG.brandColor + ';box-shadow:0 1px 3px rgba(15,23,42,0.08)}'
    + '.aw-tx-chip .aw-tx-ico{flex-shrink:0;display:inline-flex}'
    + '@media(max-width:480px){.aw-tx-chip{padding:10px 8px;font-size:12.5px}.aw-tx-chip .aw-tx-label{font-size:12px}}'
    + '.aw-purpose-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}'
    + '@media(max-width:480px){.aw-purpose-grid{grid-template-columns:1fr}}'
    + '.aw-purpose-btn{padding:16px;border:1.5px solid #e8edf2;border-radius:12px;background:#fff;cursor:pointer;text-align:left;transition:all 0.15s;font-family:inherit;display:flex;align-items:flex-start;gap:12px;color:#0f172a}'
    + '.aw-purpose-btn:hover{border-color:#cbd5e1;background:#fafbfc}'
    + '.aw-purpose-btn.active{border-color:' + CFG.brandColor + ';background:' + CFG.brandColor + '08;color:' + CFG.brandColor + '}'
    + '.aw-purpose-btn .aw-ico{flex-shrink:0;margin-top:1px;color:#64748b}'
    + '.aw-purpose-btn.active .aw-ico{color:' + CFG.brandColor + '}'
    + '.aw-purpose-content{flex:1;min-width:0}'
    + '.aw-purpose-title{font-size:13.5px;font-weight:600;color:#0f172a;margin-bottom:2px;line-height:1.25}'
    + '.aw-purpose-btn.active .aw-purpose-title{color:' + CFG.brandColor + '}'
    + '.aw-purpose-sub{font-size:11.5px;color:#94a3b8;line-height:1.35;font-weight:400}'
    + '.aw-honey{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}'
    // Consents
    + '.aw-info-mini{font-size:10.5px;color:#94a3b8;line-height:1.5;margin:14px 0 0;padding:10px 0 0;border-top:1px solid #f1f5f9;text-align:left}'
    + '.aw-info-mini b{color:#475569;font-weight:600}'
    + '.aw-info-mini a{color:' + CFG.brandColor + ';font-weight:500;text-decoration:none;white-space:nowrap}'
    + '.aw-info-mini a:hover{text-decoration:underline}'
    + '.aw-info-mini-links{margin-top:6px;display:flex;flex-wrap:wrap;gap:4px 8px;font-size:10.5px}'
    + '.aw-info-mini-links span{color:#cbd5e1}'
    + '.aw-consent-box{background:#fff;border:1px solid #eef1f5;border-radius:12px;padding:18px;margin:0 0 18px}'
    + '.aw-consent{display:flex;align-items:flex-start;gap:11px;cursor:pointer}'
    + '.aw-consent + .aw-consent{margin-top:14px;padding-top:14px;border-top:1px solid #f1f5f9}'
    + '.aw-consent input{margin:0;width:18px;height:18px;cursor:pointer;accent-color:' + CFG.brandColor + ';flex-shrink:0;margin-top:1px}'
    + '.aw-consent-text{font-size:12px;color:#64748b;line-height:1.55}'
    + '.aw-consent-text b{color:#0f172a;font-weight:600}'
    + '.aw-req{color:#dc2626;font-size:11px;font-weight:600;margin-left:2px}'
    + '.aw-opt{color:#94a3b8;font-size:11px;font-weight:500;margin-left:2px}'
    // CTA
    + '.aw-actions{display:flex;gap:10px;margin-top:28px}'
    + '.aw-btn{padding:13px 18px;border:0;border-radius:12px;font-size:14px;font-weight:600;cursor:pointer;transition:all 0.15s;font-family:inherit;display:inline-flex;align-items:center;justify-content:center;gap:8px;line-height:1}'
    + '.aw-btn-primary{flex:1;background:' + CFG.brandColor + ';color:#fff}'
    + '.aw-btn-primary:hover{filter:brightness(0.95)}'
    + '.aw-btn-primary:disabled{opacity:0.4;cursor:not-allowed;filter:none}'
    + '.aw-btn-back{background:#f1f5f9;color:#475569;flex:0 0 auto;padding:13px 16px}'
    + '.aw-btn-back:hover{background:#e8edf2;color:#0f172a}'
    + '.aw-error{color:#dc2626;font-size:13px;padding:11px 14px;background:#fef2f2;border:1px solid #fecaca;border-radius:10px;margin-bottom:14px;display:flex;align-items:center;gap:8px}'
    // === Animation ===
    + '.aw-anim{padding:24px 8px;text-align:center}'
    + '.aw-anim-spin{display:inline-flex;color:' + CFG.brandColor + ';margin-bottom:14px;animation:aw-spin 1s linear infinite}'
    + '@keyframes aw-spin{to{transform:rotate(360deg)}}'
    + '.aw-anim-title{font-family:Montserrat,Inter,sans-serif;font-size:18px;font-weight:700;color:#0f172a;margin:0 0 6px}'
    + '.aw-anim-sub{font-size:13px;color:#64748b;margin:0 0 24px}'
    + '.aw-anim-progress{height:4px;background:#eef1f5;border-radius:2px;overflow:hidden;margin-bottom:18px}'
    + '.aw-anim-progress-bar{height:100%;background:' + CFG.brandColor + ';width:0%;transition:width 0.4s ease;border-radius:2px}'
    + '.aw-anim-step{display:flex;align-items:center;gap:11px;padding:11px 14px;background:#fff;border:1px solid #eef1f5;border-radius:10px;margin-bottom:6px;text-align:left;font-size:13px;color:#94a3b8;transition:all 0.3s;font-weight:500}'
    + '.aw-anim-step.active{border-color:' + CFG.brandColor + '40;background:' + CFG.brandColor + '06;color:#0f172a;font-weight:600}'
    + '.aw-anim-step.done{background:#fff;border-color:#eef1f5;color:#475569}'
    + '.aw-anim-step.done .aw-anim-icon{background:' + CFG.brandColor + ';color:#fff;border-color:' + CFG.brandColor + '}'
    + '.aw-anim-icon{width:22px;height:22px;border-radius:50%;background:#fff;border:1.5px solid #e8edf2;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:#94a3b8;flex-shrink:0;transition:all 0.3s;font-family:Inter}'
    + '.aw-anim-step.active .aw-anim-icon{background:' + CFG.brandColor + ';color:#fff;border-color:' + CFG.brandColor + '}'
    // === Success ===
    + '.aw-success{padding:24px 8px;text-align:center}'
    + '.aw-success-icon{display:inline-flex;color:' + CFG.brandColor + ';margin-bottom:14px;animation:aw-pop 0.5s cubic-bezier(.34,1.56,.64,1)}'
    + '@keyframes aw-pop{0%{transform:scale(0)}100%{transform:scale(1)}}'
    + '.aw-success-h{font-family:Montserrat,Inter,sans-serif;font-size:22px;font-weight:700;color:#0f172a;margin:0 0 8px;letter-spacing:-0.4px}'
    + '.aw-success-sub{font-size:13.5px;color:#64748b;margin:0 0 24px;line-height:1.55}'
    + '.aw-success-sub b{color:#0f172a;font-weight:600}'
    + '.aw-disclaimer{margin-top:18px;padding:11px 13px;background:#fffbeb;border:1px solid #fde68a;border-radius:8px;font-size:11px;line-height:1.55;color:#78350f;text-align:left}'
    + '.aw-disclaimer-h{display:flex;align-items:center;gap:6px;font-weight:700;color:#92400e;font-size:11.5px;margin-bottom:5px;text-transform:uppercase;letter-spacing:0.3px}'
    + '.aw-disclaimer-body{color:#78350f}'
    + '.aw-disclaimer-body b{color:#451a03}'
    + '.aw-range-card{background:' + CFG.brandColor + '08;border:1px solid ' + CFG.brandColor + '25;border-radius:14px;padding:24px;margin-bottom:18px}'
    + '.aw-range-label{font-size:11px;text-transform:uppercase;letter-spacing:1.2px;font-weight:700;color:' + CFG.brandColor + ';margin-bottom:10px}'
    + '.aw-range-value{font-family:Montserrat,Inter,sans-serif;font-size:26px;font-weight:700;color:#0f172a;letter-spacing:-0.7px;line-height:1.2}'
    + '.aw-cta-box{background:#f8fafc;border-radius:12px;padding:18px;text-align:left;border:1px solid #eef1f5}'
    + '.aw-cta-h{font-family:Montserrat,Inter,sans-serif;font-size:14px;font-weight:700;color:#0f172a;margin:0 0 6px;display:flex;align-items:center;gap:8px}'
    + '.aw-cta-h .aw-ico{color:' + CFG.brandColor + '}'
    + '.aw-cta-text{font-size:13px;color:#64748b;line-height:1.55;margin:0}'
    + '.aw-cta-text a{color:' + CFG.brandColor + ';font-weight:600;text-decoration:none;display:inline-flex;align-items:center;gap:6px;margin-top:8px}'
    + '.aw-footer{font-size:10.5px;color:#cbd5e1;text-align:center;margin-top:24px;letter-spacing:0.3px}'
    + '.aw-footer a{color:#94a3b8;text-decoration:none;font-weight:600}'
    // 25.09.2026: rodzaj nieruchomości (3 kafle) + ostrzeżenie o małej próbie + wycena indywidualna
    // Osobne klasy (NIE .aw-tx-chip): handler przełącznika sprzedaż/wynajem łapie wszystkie .aw-tx-chip
    + '.aw-est-toggle{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:20px;padding:4px;background:#f1f5f9;border-radius:12px}'
    + '.aw-est-chip{padding:12px 10px;border:none;border-radius:9px;background:transparent;cursor:pointer;font-family:inherit;font-size:13.5px;font-weight:600;color:#64748b;display:flex;align-items:center;justify-content:center;gap:8px;transition:all 0.18s}'
    + '.aw-est-chip:hover{color:#0f172a;background:rgba(255,255,255,0.5)}'
    + '.aw-est-chip.active{background:#fff;color:' + CFG.brandColor + ';box-shadow:0 1px 3px rgba(15,23,42,0.08)}'
    + '.aw-est-chip .aw-est-ico{flex-shrink:0;display:inline-flex}'
    + '@media(max-width:480px){.aw-est-chip{padding:10px 6px;font-size:12.5px;gap:6px}}'
    + '.aw-warn{margin:0 0 18px;padding:12px 14px;background:#fffbeb;border:1px solid #fde68a;border-radius:10px;font-size:12.5px;line-height:1.55;color:#78350f;text-align:left;display:flex;gap:10px;align-items:flex-start}'
    + '.aw-warn .aw-ico{color:#d97706;flex-shrink:0;margin-top:1px}'
    + '.aw-warn b{color:#92400e}'
    + '.aw-warn a{color:#92400e;font-weight:700;text-decoration:none;white-space:nowrap}'
    + '.aw-hint-soft{font-size:11.5px;color:#64748b;margin-top:5px;line-height:1.4}'
    + '.aw-manual-box{background:' + CFG.brandColor + '08;border:1px solid ' + CFG.brandColor + '25;border-radius:14px;padding:18px 20px;margin-bottom:18px;text-align:left;font-size:13.5px;line-height:1.6;color:#334155}'
    // === 24.11.2026 PROPOZYCJA: prowadzenie przez formularz ===
    + '@keyframes aw-guide{0%,100%{box-shadow:0 0 0 3px ' + CFG.brandColor + '1f}50%{box-shadow:0 0 0 6px ' + CFG.brandColor + '12}}'
    + '.aw-input.aw-next-field,.aw-dd.aw-next-field .aw-dd-trigger{border-color:' + CFG.brandColor + '8c;animation:aw-guide 2.6s ease-in-out infinite}'
    + '.aw-input.aw-next-field:focus{animation:none}'
    + '.aw-guide-dot{width:6px;height:6px;border-radius:50%;background:' + CFG.brandColor + ';display:inline-block;margin-left:3px;flex-shrink:0;animation:aw-dot 1.6s ease-in-out infinite}'
    + '@keyframes aw-dot{0%,100%{opacity:.35;transform:scale(.8)}50%{opacity:1;transform:scale(1.15)}}'
    + '.aw-input.aw-valid{background-image:url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'16\' height=\'16\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'' + CFG.brandColor.replace('#', '%23') + '\' stroke-width=\'2.4\' stroke-linecap=\'round\' stroke-linejoin=\'round\'><polyline points=\'20 6 9 17 4 12\'/></svg>");background-repeat:no-repeat;background-position:right 13px center;background-size:15px;padding-right:38px}'
    + '.aw-btn-primary{transition:opacity .25s,box-shadow .25s,transform .15s}'
    + '.aw-btn-primary.aw-ready{animation:aw-pulse 1.9s ease-out 3}'
    + '.aw-btn-primary.aw-ready:hover{transform:translateY(-1px)}'
    + '@keyframes aw-pulse{0%{box-shadow:0 0 0 0 ' + CFG.brandColor + '66}70%{box-shadow:0 0 0 12px ' + CFG.brandColor + '00}100%{box-shadow:0 0 0 0 ' + CFG.brandColor + '00}}'
    + '.aw-btn-primary.aw-ready .aw-ico{animation:aw-nudge 1.3s ease-in-out 3}'
    + '@keyframes aw-nudge{0%,100%{transform:translateX(0)}50%{transform:translateX(4px)}}'
    + '.aw-missing{margin-top:12px;font-size:12px;color:#94a3b8;text-align:center;line-height:1.5}'
    + '.aw-missing b{color:#64748b;font-weight:600}'
    + '.aw-addr-ok{font-size:11.5px;color:#64748b;margin-top:6px;line-height:1.4;display:flex;align-items:center;gap:6px}'
    + '.aw-addr-ok .aw-ico{color:' + CFG.brandColor + ';flex-shrink:0}'
    + '.aw-suggestions{padding:6px}'
    + '.aw-suggestion-item{border-bottom:0;border-radius:9px;padding:9px 10px;gap:11px}'
    + '.aw-sugg-body{flex-direction:column;align-items:flex-start;justify-content:center;gap:2px}'
    + '.aw-sugg-name{font-weight:500;font-size:14px;color:#334155;white-space:normal}'
    + '.aw-sugg-name mark{background:none;color:#0f172a;font-weight:700}'
    + '.aw-sugg-meta{font-size:11.5px}'
    + '.aw-sugg-typed .aw-sugg-meta{color:' + CFG.brandColor + ';font-weight:600}'
    + '.aw-sugg-foot{margin-top:4px;padding:10px;border-top:1px solid #f1f5f9;font-size:12.5px;color:#64748b;cursor:pointer;display:flex;align-items:center;gap:10px;border-radius:0 0 9px 9px;line-height:1.4}'
    + '.aw-sugg-foot .aw-ico{color:#94a3b8;flex-shrink:0}'
    + '.aw-sugg-foot:hover,.aw-sugg-foot.active{background:' + CFG.brandColor + '0d;color:#334155}'
    + '.aw-sugg-foot b{color:#0f172a;font-weight:600}'
    + '.aw-sugg-empty{justify-content:flex-start;padding:10px;text-align:left}'
    + '.aw-dd-menu{padding:6px}'
    + '.aw-dd-opt{padding:9px 10px}'
    + '@keyframes aw-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}'
    + '.aw-step-meta,.aw-h,.aw-sub,.aw-row,.aw-actions{animation:aw-in .4s cubic-bezier(.2,.7,.2,1) backwards}'
    + '.aw-grid > div{position:relative}'
    + '.aw-row:focus-within,.aw-grid > div:focus-within,.aw-row:has(.aw-dd.open),.aw-grid > div:has(.aw-dd.open){z-index:30}'
    + '.aw-h{animation-delay:.03s}.aw-sub{animation-delay:.06s}.aw-row{animation-delay:.09s}.aw-actions{animation-delay:.14s}'
    + 'input[type=number]::-webkit-outer-spin-button,input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}'
    + 'input[type=number]{-moz-appearance:textfield}'
    + '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}'
    + '@media (max-width:640px){.aw-input{font-size:16px}}'
    + '</style>'
    + '<div class="aw-card">'
    + (CFG.brandLogo
        ? '<div class="aw-header"><img class="aw-logo" src="' + escHTML(CFG.brandLogo) + '" alt="' + escHTML(CFG.brandName) + '"></div>'
        : '')
    + '  <div class="aw-progress" id="aw-prog"></div>'
    + '  <div id="aw-step-content"></div>'
    // 2026-05-24: white-label per klient — gdy CFG.hideBranding=true, ukryj stopke "Powered by"
    // 29.10.2026 (Adam): stopka "Powered by Leady Nieruchomości" zamiast Adresometr.pl
    + (CFG.hideBranding ? '' : '  <div class="aw-footer">Powered by <a href="https://leadynieruchomosci.pl" target="_blank" rel="noopener">Leady Nieruchomości</a></div>')
    + '</div>';

  // === F66 14.06.2026: per-widget custom CSS klienta (config_json.custom_css) ===
  // Osobny <style> przez textContent (DOM, BEZ parsowania HTML -> </style>/<script>
  // martwe) wewnatrz shadow root (scoped). Dodany OSTATNI => nadpisuje style bazowe.
  if (CFG.customCss) {
    try {
      var _awCustomStyle = document.createElement('style');
      _awCustomStyle.setAttribute('data-aw-custom', '1');
      _awCustomStyle.textContent = CFG.customCss;
      shadow.appendChild(_awCustomStyle);
    } catch (_e) { /* nieprawidlowy CSS nie moze zepsuc widgetu */ }
  }

  // === STATE ===
  // 15.05.2026: tytuł kroku 1 = CFG.ctaText (z config widget, np. "Wycena mieszkania online w 3 minuty")
  // Jeśli klient nie ustawił → fallback "Twoje mieszkanie"
  var _step1Title = (CFG.ctaText && CFG.ctaText.trim()) ? CFG.ctaText.trim() : "Twoje mieszkanie";
  var STEPS = [
    { meta: "Krok 1 z 5",  title: _step1Title,                        sub: "Podstawowe dane do wyceny" },
    { meta: "Krok 2 z 5",  title: "Co jeszcze warto wiedzieć?",       sub: "Wszystkie pola opcjonalne — zwiększają dokładność" },
    { meta: "Krok 3 z 5",  title: "W jakim celu wyceniasz mieszkanie?", sub: "Pomoże nam dopasować raport i kontakt" },
    { meta: "Krok 4 z 5",  title: "Ostatni krok",                     sub: "Podaj dane, na które prześlemy raport PDF" },
    { meta: "", title: "", sub: "" },
  ];

  var state = {
    step: 0,
    city: "", address: "", lat: null, lng: null, postcode: "", teryt: "",
    area_m2: "", rooms: "", floor: "", total_floors: "", year_built: "",
    standard: "", market: "",
    building_type: "", has_elevator: null, has_basement: null, has_balcony: null,
    has_parking: null, has_garden: null, is_secured: null,
    // FAZA_L 2026-05-23: rent-specific fields (null = nie podane, ignorowane dla sprzedaży)
    furnished: null, has_aircon: null, media_included: null, monthly_fee: null,
    purpose: "",
    transaction: "sprzedaz",  // 22.05.2026: toggle wynajem/sprzedaż na górze formularza
    valuation: null,
    lead_name: "", lead_email: "", lead_phone: "",
    sms_token: "",
    rodo_consent: false, marketing_consent: false, marketing_adresometr: false,
    // 25.09.2026 (flagi estateTypes/manualFallback): rodzaj nieruchomości + wycena indywidualna
    estate: "flat", estate_subtype: "", plot_area_m2: "", street: "",
    manual: false, manual_reason: "",
    submitStatus: "",  // "" | "pending" | "ok" | "error" (manualFallback: lead nie może przepaść po cichu)
  };

  // Dom i działka nie są wyceniane online -> zgłoszenie do wyceny indywidualnej
  function isManualEstate() { return !!CFG.estateTypes && state.estate !== 'flat'; }
  function manualReasonText(reason) {
    if (reason === 'estate_house' || reason === 'estate_plot') {
      return 'Ze względu na charakter tej nieruchomości jakościowa wycena online nie jest możliwa, dlatego skontaktujemy się z Tobą indywidualnie z wyceną.';
    }
    if (reason === 'no_address') {
      return 'Nie udało się precyzyjnie ustalić lokalizacji podanego adresu, dlatego przygotujemy wycenę indywidualnie i skontaktujemy się z Tobą.';
    }
    return 'W okolicy tej nieruchomości jest zbyt mało ofert i transakcji, aby rzetelnie wycenić ją online, dlatego skontaktujemy się z Tobą indywidualnie z wyceną.';
  }
  function phoneLinkHTML() {
    var pc = CFG.contactPhone ? CFG.contactPhone.replace(/[^0-9+]/g, '') : '';
    if (pc && /^\+?\d{6,15}$/.test(pc)) {
      return '<a href="tel:' + escHTML(pc) + '">' + escHTML(CFG.contactPhone) + '</a>';
    }
    return '';
  }

  var content = shadow.querySelector('#aw-step-content');
  var prog = shadow.querySelector('#aw-prog');

  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function plMobileOk(raw) {
    var d = (raw || '').replace(/\D/g, '');
    if (d.indexOf('0048') === 0) d = d.slice(4);
    if (d.length === 9 && '456789'.indexOf(d.charAt(0)) >= 0) return true;
    if (d.length === 11 && d.slice(0, 2) === '48') return true;
    return false;
  }
  function getUTM() {
    var p = new URLSearchParams(window.location.search);
    return { utm_source: p.get('utm_source') || null, utm_medium: p.get('utm_medium') || null, utm_campaign: p.get('utm_campaign') || null };
  }

  function renderProgress() {
    var html = "";
    var n = 5, cur = state.step;
    // Dom/działka: 3 kroki (dane -> cel -> kontakt), bez kroku z typem budynku/standardem
    if (isManualEstate()) { n = 3; cur = ({ 0: 0, 2: 1, 3: 2 })[state.step]; if (cur === undefined) cur = 3; }
    for (var i = 0; i < n; i++) {
      var cls = i < cur ? "done" : (i === cur ? "active" : "");
      html += '<div class="aw-progress-step ' + cls + '"></div>';
    }
    prog.innerHTML = html;
    prog.style.display = state.step >= 4 ? "none" : "flex";
  }

  function header() {
    var s = STEPS[state.step];
    if (!s.meta) return "";
    var meta = s.meta, title = s.title, sub = s.sub;
    if (isManualEstate()) {
      var mIdx = ({ 0: 1, 2: 2, 3: 3 })[state.step];
      if (mIdx) meta = 'Krok ' + mIdx + ' z 3';
      if (state.step === 0) {
        title = state.estate === 'house' ? 'Twój dom' : 'Twoja działka';
        sub = 'Podstawowe dane — wycenę przygotujemy indywidualnie';
      }
      if (state.step === 2) { title = 'W jakim celu wyceniasz nieruchomość?'; sub = 'Pomoże nam przygotować wycenę i dopasować kontakt'; }
    }
    if (state.step === 3 && state.manual) {
      title = 'Wycena indywidualna';
      sub = manualReasonText(state.manual_reason);
    }
    return '<div class="aw-step-meta">' + escHTML(meta) + '</div>'
      + '<h3 class="aw-h">' + escHTML(title) + '</h3>'
      + '<p class="aw-sub">' + escHTML(sub) + '</p>';
  }

  function lab(text, iconName, optional, helperKey) {
    var suffix;
    if (optional) {
      suffix = ' <span style="color:#cbd5e1;font-weight:500">(opcjonalne)</span>';
    } else {
      suffix = ' <span style="color:' + CFG.brandColor + ';font-weight:600" aria-label="wymagane">*</span>';
    }
    var helper = helperKey ? '<button type="button" class="aw-label-helper" data-helper="' + helperKey + '" title="Jak określić?">?</button>' : '';
    return '<label class="aw-label"><span class="aw-label-ico">' + ico(iconName, 14) + '</span><span>' + escHTML(text) + suffix + '</span>' + helper + '</label>';
  }
  function fld(text, iconName, optional, body) {
    return '<div class="aw-row">' + lab(text, iconName, optional) + body + '</div>';
  }

  function actions(opts) {
    opts = opts || {};
    var canBack = opts.canBack !== false && state.step > 0 && state.step < 4;
    var nextLabel = opts.nextLabel || "Dalej";
    var nextDisabled = opts.nextDisabled ? "disabled" : "";
    var nextIco = opts.nextIco === false ? '' : ico('arrow-right', 16);
    var backHtml = canBack ? '<button type="button" class="aw-btn aw-btn-back" id="aw-back">' + ico('arrow-left', 16) + '</button>' : '';
    return '<div class="aw-actions">'
      + backHtml
      + '<button type="button" class="aw-btn aw-btn-primary" id="aw-next" ' + nextDisabled + '>'
      + '<span>' + escHTML(nextLabel) + '</span>' + nextIco
      + '</button>'
      + '</div>';
  }

  function triHTML(name, val) {
    function cls(v) { return val === v ? 'aw-tri-btn aw-tri-active' : 'aw-tri-btn'; }
    return '<div class="aw-tri" data-tri="' + name + '">'
      + '<button type="button" class="' + cls(null) + '" data-v="null">Brak info</button>'
      + '<button type="button" class="' + cls(true) + '" data-v="true">Tak</button>'
      + '<button type="button" class="' + cls(false) + '" data-v="false">Nie</button>'
      + '</div>';
  }
  function attachTri(name, onChange) {
    shadow.querySelectorAll('.aw-tri[data-tri="' + name + '"] .aw-tri-btn').forEach(function(b) {
      b.addEventListener('click', function() {
        var v = b.getAttribute('data-v');
        var newVal = v === 'null' ? null : (v === 'true');
        onChange(newVal);
        b.parentNode.querySelectorAll('.aw-tri-btn').forEach(function(x) { x.classList.remove('aw-tri-active'); });
        b.classList.add('aw-tri-active');
      });
    });
  }

  // === Chip 3-state helper (krok 2 redesign) ===
  // val: null = brak info, true = tak, false = nie. Click cycle: null → true → false → null
  function chipHTML(name, iconName, label, val) {
    var dataV = val === null ? 'null' : String(val);
    var stateIco = val === true ? ico('check', 13) : (val === false ? ico('x', 13) : '');
    return '<button type="button" class="aw-chip" data-chip="' + name + '" data-v="' + dataV + '">'
      + '<span class="aw-chip-ico">' + ico(iconName, 16) + '</span>'
      + '<span class="aw-chip-label">' + escHTML(label) + '</span>'
      + '<span class="aw-chip-state">' + stateIco + '</span>'
      + '</button>';
  }
  // Mały info-box ze współadministratorami + linki polityki/regulaminu (klienta + Adresometr)
  function buildInfoBox(manual) {
    var links = [];
    if (CFG.clientTermsUrl) {
      links.push('<a href="' + escHTML(CFG.clientTermsUrl) + '" target="_blank" rel="noopener">Regulamin ' + escHTML(CFG.brandName) + '</a>');
    }
    if (CFG.clientPrivacyUrl) {
      links.push('<a href="' + escHTML(CFG.clientPrivacyUrl) + '" target="_blank" rel="noopener">Polityka ' + escHTML(CFG.brandName) + '</a>');
    }
    // TODO 15.05.2026: dodać linki gdy adresometr.pl/regulamin + adresometr.pl/polityka-prywatnosci powstaną
    // links.push('<a href="https://adresometr.pl/regulamin" target="_blank" rel="noopener">Regulamin Adresometr</a>');
    // links.push('<a href="https://adresometr.pl/polityka-prywatnosci" target="_blank" rel="noopener">Polityka Adresometr</a>');
    var linksHtml = links.join('<span> · </span>');
    // 15.05.2026: jeśli klient ma legal_name + NIP w DB, pokaz pełną nazwę prawną zamiast handlowej
    // 15.05.2026 v2: Adresometr (bez "Sp. z o.o." — TODO: gdy spółka zarejestrowana, dodać formę prawną)
    var clientLegal = (CFG.clientLegalName || '').trim();
    var clientNip = (CFG.clientNip || '').trim();
    var clientFull = clientLegal || CFG.brandName;
    var nipSuffix = clientNip ? (' (NIP ' + escHTML(clientNip) + ')') : '';
    return '<div class="aw-info-mini">'
      + '<b>Współadministratorzy:</b> ' + escHTML(clientFull) + nipSuffix + ' oraz <b>Adresometr</b> (technologia wyceny). '
      + 'Dane wykorzystamy <b>tylko</b> do przygotowania ' + (manual ? 'wyceny' : 'raportu PDF') + ' i kontaktu w sprawie nieruchomości.'
      + '<div class="aw-info-mini-links">' + linksHtml + '</div>'
      + '</div>';
  }

  function attachChip(name, onChange) {
    var b = shadow.querySelector('.aw-chip[data-chip="' + name + '"]');
    if (!b) return;
    b.addEventListener('click', function() {
      var cur = b.getAttribute('data-v');
      // Binary toggle: null/false → true ↔ true → null
      var next = cur === 'true' ? 'null' : 'true';
      var newVal = next === 'true' ? true : null;
      b.setAttribute('data-v', next);
      var stateEl = b.querySelector('.aw-chip-state');
      stateEl.innerHTML = newVal === true ? ico('check', 13) : '';
      onChange(newVal);
    });
  }

  // === Custom dropdown (replaces native select) ===
  // opts = [{ v: "value", label: "Display text", ico: "icon-name" (optional) }]
  function ddHTML(id, placeholder, opts, currentVal) {
    var current = opts.filter(function(o) { return o.v === currentVal; })[0];
    var triggerLabel = current
      ? '<span class="aw-dd-value">' + (current.ico ? '<span class="aw-dd-opt-ico" style="margin-right:8px">' + ico(current.ico, 14) + '</span>' : '') + escHTML(current.label) + '</span>'
      : '<span class="aw-dd-value aw-dd-placeholder">' + escHTML(placeholder) + '</span>';
    var menuHTML = opts.map(function(o) {
      var sel = o.v === currentVal ? ' aw-dd-selected' : '';
      var icoHTML = o.ico ? '<span class="aw-dd-opt-ico">' + ico(o.ico, 14) + '</span>' : '';
      return '<div class="aw-dd-opt' + sel + '" data-v="' + escHTML(o.v) + '">'
        + icoHTML
        + '<span>' + escHTML(o.label) + '</span>'
        + '<span class="aw-dd-opt-check">' + ico('check', 14) + '</span>'
        + '</div>';
    }).join('');
    return '<div class="aw-dd" id="' + id + '" data-current="' + escHTML(currentVal || '') + '">'
      + '<button type="button" class="aw-dd-trigger">' + triggerLabel
      + '<span class="aw-dd-chevron">' + ico('chevron-down', 14) + '</span>'
      + '</button>'
      + '<div class="aw-dd-menu">' + menuHTML + '</div>'
      + '</div>';
  }
  // Attach event handlers to a custom dropdown
  function attachDD(id, opts, onChange) {
    var dd = shadow.querySelector('#' + id);
    if (!dd) return;
    var trigger = dd.querySelector('.aw-dd-trigger');
    var menu = dd.querySelector('.aw-dd-menu');
    function close() { dd.classList.remove('open'); }
    function open() {
      // Close other open dropdowns first
      shadow.querySelectorAll('.aw-dd.open').forEach(function(x) { if (x !== dd) x.classList.remove('open'); });
      dd.classList.add('open');
    }
    trigger.addEventListener('click', function(e) {
      e.stopPropagation();
      if (dd.classList.contains('open')) close(); else open();
    });
    menu.querySelectorAll('.aw-dd-opt').forEach(function(o) {
      o.addEventListener('click', function(e) {
        e.stopPropagation();
        var v = o.getAttribute('data-v');
        var picked = opts.filter(function(x) { return x.v === v; })[0];
        // Update trigger label
        var valEl = dd.querySelector('.aw-dd-value');
        if (picked) {
          valEl.classList.remove('aw-dd-placeholder');
          valEl.innerHTML = (picked.ico ? '<span class="aw-dd-opt-ico" style="margin-right:8px">' + ico(picked.ico, 14) + '</span>' : '') + escHTML(picked.label);
        }
        // Update selected state
        menu.querySelectorAll('.aw-dd-opt').forEach(function(x) { x.classList.remove('aw-dd-selected'); });
        o.classList.add('aw-dd-selected');
        dd.setAttribute('data-current', v);
        close();
        if (onChange) onChange(v);
      });
    });
    // Close on outside click
    document.addEventListener('click', function(e) {
      // 24.11.2026: Shadow DOM — na poziomie document e.target to host widgetu; sciezka zdarzenia mowi, czy klik byl w liscie
      var path = e.composedPath ? e.composedPath() : [];
      if (path.indexOf(dd) === -1 && !dd.contains(e.target)) close();
    });
    // Esc closes
    trigger.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') close();
    });
  }

  // === F61 10.06.2026: COMBOBOX dla miasta (96+ miast — dropdown nieuzywalny) ===
  // Wpisujesz -> filtruje liste (bez polskich znakow tez dziala), klik wybiera.
  // Wartosc MUSI byc wybrana z listy (blur bez wyboru -> revert do poprzedniej).
  function awNorm(s) {
    return (s || '').toLowerCase()
      .replace(/ą/g, 'a').replace(/ć/g, 'c').replace(/ę/g, 'e').replace(/ł/g, 'l')
      .replace(/ń/g, 'n').replace(/ó/g, 'o').replace(/ś/g, 's').replace(/ż/g, 'z').replace(/ź/g, 'z');
  }
  function comboHTML(id, placeholder, opts, currentVal) {
    var menuHTML = opts.map(function(o) {
      var sel = o.v === currentVal ? ' aw-dd-selected' : '';
      return '<div class="aw-dd-opt' + sel + '" data-v="' + escHTML(o.v) + '">'
        + '<span class="aw-dd-opt-ico">' + ico('map-pin', 14) + '</span>'
        + '<span>' + escHTML(o.label) + '</span>'
        + '<span class="aw-dd-opt-check">' + ico('check', 14) + '</span>'
        + '</div>';
    }).join('');
    return '<div class="aw-dd aw-combo" id="' + id + '" data-current="' + escHTML(currentVal || '') + '">'
      + '<input class="aw-input" id="' + id + '-input" placeholder="' + escHTML(placeholder) + '" autocomplete="off" value="' + escHTML(currentVal || '') + '">'
      + '<span class="aw-combo-chevron">' + ico('chevron-down', 14) + '</span>'
      + '<div class="aw-dd-menu">' + menuHTML + '</div>'
      + '</div>';
  }
  function attachCombo(id, opts, onChange) {
    var dd = shadow.querySelector('#' + id);
    if (!dd) return;
    var input = dd.querySelector('input');
    var menu = dd.querySelector('.aw-dd-menu');
    function close() { dd.classList.remove('open'); }
    function open() {
      shadow.querySelectorAll('.aw-dd.open').forEach(function(x) { if (x !== dd) x.classList.remove('open'); });
      dd.classList.add('open');
    }
    function visibleOpts() {
      return Array.prototype.filter.call(menu.querySelectorAll('.aw-dd-opt'), function(o) {
        return o.style.display !== 'none';
      });
    }
    function applyFilter() {
      var q = awNorm(input.value.trim());
      menu.querySelectorAll('.aw-dd-opt').forEach(function(o) {
        var label = awNorm(o.getAttribute('data-v'));
        o.style.display = (!q || label.indexOf(q) !== -1) ? '' : 'none';
      });
    }
    function pick(o) {
      var v = o.getAttribute('data-v');
      menu.querySelectorAll('.aw-dd-opt').forEach(function(x) { x.classList.remove('aw-dd-selected'); });
      o.classList.add('aw-dd-selected');
      dd.setAttribute('data-current', v);
      input.value = v;
      close();
      if (onChange) onChange(v);
    }
    input.addEventListener('focus', function() {
      input.select();
      menu.querySelectorAll('.aw-dd-opt').forEach(function(o) { o.style.display = ''; });
      open();
    });
    input.addEventListener('input', function() { applyFilter(); open(); });
    input.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') { close(); input.blur(); }
      if (e.key === 'Enter') {
        e.preventDefault();
        var vis = visibleOpts();
        if (vis.length === 1) pick(vis[0]);
        else {
          // exact match (np. wpisal cale "Szczecin")
          var exact = vis.filter(function(o) { return awNorm(o.getAttribute('data-v')) === awNorm(input.value.trim()); })[0];
          if (exact) pick(exact);
        }
      }
    });
    // mousedown (nie click) — wybor opcji zanim blur inputa zamknie menu
    menu.querySelectorAll('.aw-dd-opt').forEach(function(o) {
      o.addEventListener('mousedown', function(e) { e.preventDefault(); e.stopPropagation(); pick(o); });
    });
    input.addEventListener('blur', function() {
      // wartosc MUSI byc z listy — revert do ostatnio wybranej
      setTimeout(function() {
        var cur = dd.getAttribute('data-current') || '';
        if (input.value.trim() !== cur) input.value = cur;
        close();
      }, 150);
    });
    document.addEventListener('click', function(e) {
      // 24.11.2026 BUG: lista miast migala i znikala po kliknieciu (Shadow DOM: e.target = host widgetu)
      var path = e.composedPath ? e.composedPath() : [];
      if (path.indexOf(dd) === -1 && !dd.contains(e.target)) close();
    });
  }

  // === Standard helper modal (galeria 5 obrazów - jak na adresometr.pl/wyceniarka) ===
  // Mapping engine standard → preview image key (z /standards/{key}_salon.jpg)
  var STD_PREVIEW = {
    'do_remontu':      { img: 'renovation', name: 'Do remontu',                 desc: 'Wymaga generalnego remontu — stare instalacje, podłogi, łazienka.' },
    'do_wykonczenia':  { img: 'developer',  name: 'Do wykończenia',             desc: 'Stan deweloperski — białe ściany, brak kuchni, podłóg, łazienki.' },
    'do_zamieszkania': { img: 'ready',      name: 'Do zamieszkania',            desc: 'Wykończone i można wprowadzić się od razu. Standard "z drugiej ręki".' },
    'po_remoncie':     { img: 'high',       name: 'Po remoncie / wysoki',       desc: 'Niedawno wyremontowane, dobre materiały, nowoczesny design.' },
    'premium':         { img: 'premium',    name: 'Premium / luksusowy',        desc: 'Najwyższa jakość: marki premium, projektant, wykończenie hotelowe.' },
  };

  function buildStandardModal() {
    var cardsHtml = Object.keys(STD_PREVIEW).map(function(key) {
      var s = STD_PREVIEW[key];
      var sel = state.standard === key ? ' selected' : '';
      return '<button type="button" class="aw-std-card' + sel + '" data-std="' + key + '">'
        + '<img class="aw-std-card-img" src="https://adresometr.pl/standards/' + s.img + '_salon.jpg" alt="' + escHTML(s.name) + '" loading="lazy">'
        + '<div class="aw-std-card-body">'
        + '  <div class="aw-std-card-name">' + escHTML(s.name) + '</div>'
        + '  <div class="aw-std-card-desc">' + escHTML(s.desc) + '</div>'
        + '</div>'
        + '</button>';
    }).join('');
    return '<div class="aw-std-overlay" id="aw-std-overlay">'
      + '<div class="aw-std-modal" role="dialog" aria-modal="true">'
      + '  <div class="aw-std-modal-h">'
      + '    <h3 class="aw-std-modal-title">Wybierz standard</h3>'
      + '    <button type="button" class="aw-std-modal-close" id="aw-std-close" aria-label="Zamknij">' + ico('x', 16) + '</button>'
      + '  </div>'
      + '  <p class="aw-std-modal-sub">Najbliższy standard Twojego mieszkania. Kliknij kartę żeby wybrać.</p>'
      + '  <div class="aw-std-grid">' + cardsHtml + '</div>'
      + '</div>'
      + '</div>';
  }

  function openStandardModal(onSelect) {
    // Usuń stary modal jeśli był
    var old = shadow.querySelector('#aw-std-overlay');
    if (old) old.remove();
    // Dorzuć nowy do shadow
    var wrap = document.createElement('div');
    wrap.innerHTML = buildStandardModal();
    var modal = wrap.firstElementChild;
    shadow.appendChild(modal);
    setTimeout(function() { modal.classList.add('open'); }, 10);

    function close() {
      modal.classList.remove('open');
      setTimeout(function() { modal.remove(); }, 200);
    }
    modal.querySelector('#aw-std-close').addEventListener('click', close);
    modal.addEventListener('click', function(e) { if (e.target === modal) close(); });
    modal.querySelectorAll('.aw-std-card').forEach(function(card) {
      card.addEventListener('click', function() {
        var v = card.getAttribute('data-std');
        if (onSelect) onSelect(v);
        close();
      });
    });
  }

  // === AUTOCOMPLETE ===
  var autocompleteTimer = null;
  function shortStreet(s) {
    if (!s) return '';
    return s.replace(/^ulica\s+/i, 'ul. ')
            .replace(/^aleja\s+/i, 'al. ')
            .replace(/^plac\s+/i, 'pl. ')
            .replace(/^osiedle\s+/i, 'os. ');
  }
  // === 24.11.2026 PROPOZYCJA: adres — numer wpisany przez uzytkownika, klawiatura, adres wpisany recznie ===
  var ADDR_EX = {"Rzeszów":"Hetmańska 10","Warszawa":"Marszałkowska 100","Kraków":"Długa 12","Wrocław":"Legnicka 25","Poznań":"Głogowska 50",
    "Gdańsk":"Grunwaldzka 100","Łódź":"Piotrkowska 120","Szczecin":"Wojska Polskiego 20","Białystok":"Lipowa 10","Lublin":"Narutowicza 20",
    "Katowice":"Mikołowska 30","Gdynia":"Świętojańska 50","Bydgoszcz":"Gdańska 50","Kielce":"Sienkiewicza 20","Olsztyn":"Partyzantów 10",
    "Mielec":"Kościuszki 10","Krosno":"Lwowska 10","Stalowa Wola":"Popiełuszki 7"};
  function addrExample(city) {
    var ex = ADDR_EX[city] || (CFG.addrExamples && CFG.addrExamples[city]);
    return ex ? 'Ulica i numer, np. ' + ex : 'Ulica i numer budynku';
  }
  // Miasto ze strony: atrybut data-city na kontenerze albo nazwa miasta w adresie podstrony
  // (np. /biuro-nieruchomosci-stalowa-wola). Tylko gdy pasuje dokladnie jedno miasto z listy widgetu.
  function pageCity(opts) {
    try {
      var vals = (opts || []).map(function(o) { return o.v; });
      if (vals.length < 2) return '';
      var want = awNorm((mount.getAttribute && mount.getAttribute('data-city')) || '').trim();
      if (want) { for (var i = 0; i < vals.length; i++) if (awNorm(vals[i]) === want) return vals[i]; }
      var path = '-' + awNorm(decodeURIComponent(location.pathname || '')).replace(/[^a-z0-9]+/g, '-') + '-';
      var hit = '';
      for (var j = 0; j < vals.length; j++) {
        var sl = awNorm(vals[j]).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
        if (sl && path.indexOf('-' + sl + '-') !== -1) { if (hit && hit !== vals[j]) return ''; hit = vals[j]; }
      }
      return hit;
    } catch (e) { return ''; }
  }
  // Strona klienta spoza dozwolonych domen widgetu: serwer odpowiada 403 — czytelny komunikat zamiast pustej listy
  var originBlocked = false;
  function blockedMsg() {
    return 'Formularz wyceny nie jest jeszcze włączony na tej stronie. ' + (CFG.contactPhone ? 'Zadzwoń: ' + CFG.contactPhone : 'Skontaktuj się z biurem.');
  }
  function typedNumber(q) {
    var m = (q || '').match(/\s(\d+[a-zA-Z]?(?:\s*\/\s*\d+[a-zA-Z]?)?)\s*$/);
    return m ? m[1].replace(/\s+/g, '') : '';
  }
  function streetQuery(q) {
    return (q || '').replace(/\s\d+[a-zA-Z]?(?:\s*\/\s*\d+[a-zA-Z]?)?\s*$/, '')
      .replace(/^(ul\.?|ulica|al\.?|aleja|pl\.?|plac|os\.?|osiedle)\s+/i, '').trim();
  }
  function hlMatch(name, q) {
    var sq = streetQuery(q);
    if (sq.length < 2) return escHTML(name);
    var i = awNorm(name).indexOf(awNorm(sq));
    if (i < 0) return escHTML(name);
    return escHTML(name.slice(0, i)) + '<mark>' + escHTML(name.slice(i, i + sq.length)) + '</mark>' + escHTML(name.slice(i + sq.length));
  }
  function setupAutocomplete(inputEl, suggBox, onPicked) {
    var items = [], activeIdx = -1;
    function hide() { suggBox.style.display = 'none'; activeIdx = -1; }
    function rows() { return suggBox.querySelectorAll('.aw-suggestion-item, .aw-sugg-foot'); }
    function setActive(i) {
      var r = rows();
      if (!r.length) return;
      activeIdx = (i + r.length) % r.length;
      r.forEach(function(el, k) { el.classList.toggle('active', k === activeIdx); });
    }
    function pick(it) {
      try { if (awRec) awRec.ev('pk', it.manual ? 'reczny' : (it.typed ? 'numer' : 'lista')); } catch (eRec) {}
      state.address = it.name;
      state.lat = it.lat; state.lng = it.lng;
      state.postcode = it.postcode || ''; state.teryt = it.teryt || '';
      state.addressManual = !!it.manual;
      if (it.city) {
        var cityDD = shadow.querySelector('#aw-city-dd');
        var menuOpt = cityDD && cityDD.querySelector('.aw-dd-opt[data-v="' + it.city + '"]');
        if (menuOpt) {
          cityDD.querySelectorAll('.aw-dd-opt').forEach(function(x) { x.classList.remove('aw-dd-selected'); });
          menuOpt.classList.add('aw-dd-selected');
          cityDD.setAttribute('data-current', it.city);
          var cityInput = cityDD.querySelector('input');
          if (cityInput) cityInput.value = it.city;
          state.city = it.city;
        }
      }
      inputEl.value = state.address;
      hide();
      inputEl.dispatchEvent(new Event('change', { bubbles: true }));
      if (onPicked) onPicked(it);
    }
    function useTyped() {
      var q = inputEl.value.trim();
      if (q.length < 3) return false;
      pick({ name: q, lat: null, lng: null, manual: true });
      return true;
    }
    function footHTML(q) {
      if (!CFG.manualFallback || q.length < 3) return '';
      return '<div class="aw-sugg-foot" data-foot="1">' + ico('home', 14)
        + '<span>Nie ma Twojego adresu na liście? Użyj wpisanego: <b>' + escHTML(q) + '</b></span></div>';
    }
    function draw(q) {
      if (originBlocked) {
        suggBox.innerHTML = '<div class="aw-sugg-empty">' + ico('search', 14) + '<span>' + escHTML(blockedMsg()) + '</span></div>';
        suggBox.style.display = 'block'; activeIdx = -1;
        return;
      }
      if (!items.length) {
        suggBox.innerHTML = '<div class="aw-sugg-empty">' + ico('search', 14) + '<span>'
          + (CFG.manualFallback ? 'Nie znaleźliśmy tego adresu w bazie adresowej.' : 'Brak wyników. Wpisz samą nazwę ulicy i wybierz ją z listy.')
          + '</span></div>' + footHTML(q);
      } else {
        suggBox.innerHTML = items.map(function(it, i) {
          var meta = it.typed ? 'Twój numer · ' + (it.city || '') : ((it.postcode ? it.postcode + ' · ' : '') + (it.city || ''));
          return '<div class="aw-suggestion-item' + (it.typed ? ' aw-sugg-typed' : '') + '" data-i="' + i + '">'
            + '<span class="aw-sugg-ico">' + ico('map-pin', 16) + '</span>'
            + '<span class="aw-sugg-body">'
            + '<span class="aw-sugg-name">' + hlMatch(it.name, q) + '</span>'
            + '<span class="aw-sugg-meta">' + escHTML(meta) + '</span>'
            + '</span></div>';
        }).join('') + footHTML(q);
      }
      suggBox.style.display = 'block';
      try { if (awRec) awRec.ev('sg', items.length); } catch (eRec) {}
      suggBox.querySelectorAll('.aw-suggestion-item').forEach(function(el) {
        el.addEventListener('mousedown', function(e) { e.preventDefault(); pick(items[parseInt(el.getAttribute('data-i'), 10)]); });
      });
      var f = suggBox.querySelector('.aw-sugg-foot');
      if (f) f.addEventListener('mousedown', function(e) { e.preventDefault(); useTyped(); });
      activeIdx = -1;
      if (items.length) setActive(0);
    }
    inputEl.addEventListener('input', function() {
      var q = inputEl.value.trim();
      clearTimeout(autocompleteTimer);
      if (q.length < 2) { hide(); suggBox.innerHTML = ''; items = []; return; }
      autocompleteTimer = setTimeout(function() {
        // 15.05.2026: backend proxy /api/widget/{slug}/geo (CF whitelistuje /api/widget/* path)
        var url = CFG.apiBase + '/api/widget/' + CFG.slug + '/geo?input=' + encodeURIComponent(q);
        if (state.city) url += '&city=' + encodeURIComponent(state.city);
        awFetch(url)
          .then(function(r) { if (r.status === 403) originBlocked = true; return r.json(); })
          .then(function(raw) {
            if (inputEl.value.trim() !== q) return;   // uzytkownik pisze dalej — starsza odpowiedz
            var tn = typedNumber(q), seen = {}, list = [];
            (Array.isArray(raw) ? raw : []).slice(0, 8).forEach(function(it) {
              var addr = it.address || {};
              var street = shortStreet(addr.street || '');
              var houseNo = addr.houseNumber || '';
              var name = (street + (houseNo ? ' ' + houseNo : '')).trim() || (it.label || '').split(',')[0];
              var c = addr.city || state.city || '';
              var key = awNorm(name) + '|' + awNorm(c);
              if (!name || seen[key]) return;
              seen[key] = 1;
              list.push({ name: name, street: street, streetLevel: !houseNo, city: c, postcode: addr.postcode || '', teryt: addr.teryt || '',
                          lat: it.point ? it.point.coordinates[1] : null, lng: it.point ? it.point.coordinates[0] : null });
            });
            // Baza zna ulice, ale nie ten numer: podpowiedz "ulica + wpisany numer" na poczatku listy
            if (tn) {
              var tnn = ' ' + awNorm(tn);
              var exact = list.some(function(x) { return !x.streetLevel && awNorm(x.name).slice(-tnn.length) === tnn; });
              var st = list.filter(function(x) { return x.streetLevel && x.lat !== null && x.street; })[0];
              if (!exact && st) list.unshift({ name: st.street + ' ' + tn, city: st.city, postcode: '', teryt: st.teryt, lat: st.lat, lng: st.lng, typed: true });
            }
            items = list;
            draw(q);
          })
          .catch(function() { items = []; if (CFG.manualFallback) draw(q); else hide(); });
      }, 250);
    });
    inputEl.addEventListener('keydown', function(e) {
      var open = suggBox.style.display !== 'none';
      if (e.key === 'ArrowDown' && open) { e.preventDefault(); setActive(activeIdx + 1); }
      else if (e.key === 'ArrowUp' && open) { e.preventDefault(); setActive(activeIdx - 1); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        if (open && activeIdx >= 0) {
          var r = rows()[activeIdx];
          if (r && r.getAttribute('data-foot')) useTyped(); else if (items[activeIdx]) pick(items[activeIdx]);
        } else if (CFG.manualFallback) { useTyped(); }
      } else if (e.key === 'Escape') { hide(); }
    });
    inputEl.addEventListener('blur', function() {
      setTimeout(function() {
        hide();
        // Wpisany, ale niewybrany z listy: najpierw "ulica + wpisany numer", a przy widgetach z wycena indywidualna
        // adres wpisany recznie (serwer ustali lokalizacje po nazwie ulicy, a gdy sie nie uda — zgloszenie do wyceny indywidualnej).
        var q = inputEl.value.trim();
        if (q.length >= 3 && q === state.address && state.lat === null && !state.addressManual) {
          if (items[0] && items[0].typed) pick(items[0]);
          else if (CFG.manualFallback) useTyped();
          else inputEl.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }, 200);
    });
  }

  // === 25.09.2026 (CFG.estateTypes): wybór rodzaju nieruchomości ===
  function estateToggleHTML() {
    if (!CFG.estateTypes) return '';
    var opts = [
      { v: 'flat',  label: 'Mieszkanie', ico: 'building-2' },
      { v: 'house', label: 'Dom',        ico: 'home' },
      { v: 'plot',  label: 'Działka',    ico: 'trees' },
    ];
    return '<div class="aw-est-toggle">' + opts.map(function(o) {
      return '<button type="button" class="aw-est-chip' + (state.estate === o.v ? ' active' : '') + '" data-est="' + o.v + '">'
        + '<span class="aw-est-ico">' + ico(o.ico, 18) + '</span>'
        + '<span>' + escHTML(o.label) + '</span>'
        + '</button>';
    }).join('') + '</div>';
  }
  function attachEstateToggle() {
    shadow.querySelectorAll('.aw-est-chip').forEach(function(c) {
      c.addEventListener('click', function() {
        var v = c.getAttribute('data-est');
        if (v === state.estate) return;
        // Miasto z listy mieszkań (domyślnie pierwsze) nie przechodzi do domu/działki — tam wpisuje się miejscowość
        if (state.estate === 'flat') state.city = '';
        state.estate = v;
        state.estate_subtype = '';
        state.manual = false; state.manual_reason = '';
        render();
      });
    });
  }

  // Krok 1 dla domu / działki: bez wyceny online, zbieramy dane do wyceny indywidualnej
  function renderEstateStep0() {
    var isHouse = state.estate === 'house';
    var subOpts = isHouse ? [
      { v: 'wolnostojacy', label: 'Wolnostojący' },
      { v: 'blizniak',     label: 'Bliźniak' },
      { v: 'szeregowiec',  label: 'Szeregowiec' },
      { v: 'inny',         label: 'Inny' },
    ] : [
      { v: 'budowlana',    label: 'Budowlana' },
      { v: 'rolna',        label: 'Rolna' },
      { v: 'rekreacyjna',  label: 'Rekreacyjna' },
      { v: 'inwestycyjna', label: 'Inwestycyjna' },
      { v: 'lesna',        label: 'Leśna' },
      { v: 'inna',         label: 'Inna' },
    ];
    var maxYear = new Date().getFullYear() + 1;
    var areaFields = isHouse
      ? '<div class="aw-row aw-grid">'
        + '  <div>' + lab('Powierzchnia domu (m²)', 'ruler', false)
        + '    <input class="aw-input" id="aw-m-area" type="number" min="20" max="2000" step="1" placeholder="np. 140" value="' + escHTML(state.area_m2) + '">'
        + '    <div class="aw-field-error" id="aw-m-area-err" style="display:none"></div></div>'
        + '  <div>' + lab('Powierzchnia działki (m²)', 'trees', true)
        + '    <input class="aw-input" id="aw-m-plot" type="number" min="50" max="2000000" step="1" placeholder="np. 800" value="' + escHTML(state.plot_area_m2) + '">'
        + '    <div class="aw-field-error" id="aw-m-plot-err" style="display:none"></div></div>'
        + '</div>'
        + '<div class="aw-row aw-grid">'
        + '  <div>' + lab('Liczba pokoi', 'door-closed', true)
        + '    <input class="aw-input" id="aw-m-rooms" type="number" min="1" max="30" placeholder="np. 5" value="' + escHTML(state.rooms) + '"></div>'
        + '  <div>' + lab('Rok budowy', 'calendar', true)
        + '    <input class="aw-input" id="aw-m-year" type="number" min="1850" max="' + maxYear + '" placeholder="np. 2005" value="' + escHTML(state.year_built) + '"></div>'
        + '</div>'
      : '<div class="aw-row">' + lab('Powierzchnia działki (m²)', 'ruler', false)
        + '  <input class="aw-input" id="aw-m-area" type="number" min="50" max="2000000" step="1" placeholder="np. 1000" value="' + escHTML(state.area_m2) + '">'
        + '  <div class="aw-field-error" id="aw-m-area-err" style="display:none"></div>'
        + '</div>';

    content.innerHTML = header()
      + estateToggleHTML()
      + '<div class="aw-row">' + lab('Miejscowość', 'map-pin', false)
      + '  <input class="aw-input" id="aw-m-city" placeholder="np. Oborniki" maxlength="64" autocomplete="off" value="' + escHTML(state.city) + '">'
      + '</div>'
      + '<div class="aw-row">' + lab(isHouse ? 'Ulica i numer' : 'Ulica / obręb / nr działki', 'home', true)
      + '  <input class="aw-input" id="aw-m-street" placeholder="' + (isHouse ? 'np. ul. Polna 5' : 'np. ul. Leśna, dz. 123/4') + '" maxlength="180" autocomplete="off" value="' + escHTML(state.street) + '">'
      + '</div>'
      + '<div class="aw-row">' + lab(isHouse ? 'Rodzaj domu' : 'Rodzaj działki', isHouse ? 'home' : 'trees', true)
      + ddHTML('aw-sub-dd', 'Wybierz', subOpts, state.estate_subtype) + '</div>'
      + areaFields
      + actions({ canBack: false, nextDisabled: true });

    attachEstateToggle();
    attachDD('aw-sub-dd', subOpts, function(v) { state.estate_subtype = v; });
    var cityEl = shadow.querySelector('#aw-m-city');
    var streetEl = shadow.querySelector('#aw-m-street');
    var areaEl = shadow.querySelector('#aw-m-area');
    var plotEl = shadow.querySelector('#aw-m-plot');
    var roomsEl = shadow.querySelector('#aw-m-rooms');
    var yearEl = shadow.querySelector('#aw-m-year');
    function showErr(inputEl, errEl, msg) {
      if (!errEl) return;
      if (msg) {
        inputEl.classList.add('aw-input-invalid');
        errEl.innerHTML = ico('alert-circle', 12) + '<span>' + escHTML(msg) + '</span>';
        errEl.style.display = 'flex';
      } else {
        inputEl.classList.remove('aw-input-invalid');
        errEl.style.display = 'none';
      }
    }
    function checkM() {
      state.city = cityEl.value.trim();
      state.street = streetEl.value.trim();
      state.area_m2 = areaEl.value;
      state.plot_area_m2 = plotEl ? plotEl.value : '';
      state.rooms = roomsEl ? roomsEl.value : '';
      state.year_built = yearEl ? yearEl.value : '';
      var aMin = isHouse ? 20 : 50, aMax = isHouse ? 2000 : 2000000;
      var a = parseFloat(areaEl.value);
      var areaOk = areaEl.value === '' ? null : (a >= aMin && a <= aMax);
      showErr(areaEl, shadow.querySelector('#aw-m-area-err'), areaOk === false ? ('Powierzchnia: ' + aMin + '–' + fmt(aMax) + ' m²') : null);
      var plotOk = true;
      if (plotEl) {
        var p = parseFloat(plotEl.value);
        plotOk = plotEl.value === '' || (p >= 50 && p <= 2000000);
        showErr(plotEl, shadow.querySelector('#aw-m-plot-err'), plotOk ? null : 'Działka: 50–2 000 000 m²');
      }
      var roomsOk = !roomsEl || roomsEl.value === '' || (parseInt(roomsEl.value, 10) >= 1 && parseInt(roomsEl.value, 10) <= 30);
      var yearOk = !yearEl || yearEl.value === '' || (parseInt(yearEl.value, 10) >= 1850 && parseInt(yearEl.value, 10) <= maxYear);
      var ok = state.city.length >= 2 && areaOk === true && plotOk && roomsOk && yearOk;
      shadow.querySelector('#aw-next').disabled = !ok;
    }
    [cityEl, streetEl, areaEl, plotEl, roomsEl, yearEl].forEach(function(el) {
      if (el) { el.addEventListener('input', checkM); el.addEventListener('change', checkM); }
    });
    checkM();
    shadow.querySelector('#aw-next').addEventListener('click', function() {
      checkM();
      if (shadow.querySelector('#aw-next').disabled) return;
      state.manual = true;
      state.manual_reason = 'estate_' + state.estate;
      state.step = 2; render();
    });
  }

  function render() {
    try { if (awRec) awRec.step(); } catch (eRec) {}
    renderProgress();

    if (state.step === 0 && isManualEstate()) {
      renderEstateStep0();
      return;
    }

    if (state.step === 0) {
      // KROK 1: Dane podstawowe
      var cityOpts = (CFG.allowedCities.length > 0 ? CFG.allowedCities : ['Warszawa','Kraków','Wrocław','Poznań','Gdańsk'])
        .map(function(c) { return { v: c, label: c, ico: 'map-pin' }; });
      // STANDARD enum - MUSI matchować engine.py STD_TO_NUM
      var stdOpts = [
        { v: 'do_remontu',      label: 'Do remontu',                       ico: 'wrench' },
        { v: 'do_wykonczenia',  label: 'Do wykończenia (deweloperski)',    ico: 'home' },
        { v: 'do_zamieszkania', label: 'Do zamieszkania',                  ico: 'home' },
        { v: 'po_remoncie',     label: 'Po remoncie',                      ico: 'sparkles' },
        { v: 'premium',         label: 'Premium / luksusowy',              ico: 'star' },
      ];
      var mktOpts = [
        { v: 'wtorny',     label: 'Wtórny (z drugiej ręki)',   ico: 'building' },
        { v: 'pierwotny',  label: 'Pierwotny (od dewelopera)', ico: 'building-2' },
      ];

      // 22.05.2026: Toggle wynajem/sprzedaż na samej górze formularza.
      // ZAD_B 2026-05-23: render TYLKO gdy widgetType='both'. Dla 'sale' / 'rent' wymuszamy
      // transaction bez UI toggle (klient wybrał typ widgetu w panelu).
      var widgetType = CFG.widgetType || 'both';
      if (widgetType === 'sale') {
        state.transaction = 'sprzedaz';  // wymuszone
      } else if (widgetType === 'rent') {
        state.transaction = 'wynajem';
      }
      var txToggleHTML = '';
      if (widgetType === 'both') {
        txToggleHTML = ''
          + '<div class="aw-tx-toggle">'
          + '  <button type="button" class="aw-tx-chip ' + (state.transaction === 'sprzedaz' ? 'active' : '') + '" data-tx="sprzedaz">'
          + '    <span class="aw-tx-ico">' + ico('tag', 18) + '</span>'
          + '    <span class="aw-tx-label">Wycena pod sprzedaż</span>'
          + '  </button>'
          + '  <button type="button" class="aw-tx-chip ' + (state.transaction === 'wynajem' ? 'active' : '') + '" data-tx="wynajem">'
          + '    <span class="aw-tx-ico">' + ico('key', 18) + '</span>'
          + '    <span class="aw-tx-label">Wycena pod wynajem</span>'
          + '  </button>'
          + '</div>';
      }

      // 25.09.2026: po powrocie z formularza domu/działki miasto mogło zostać wpisane ręcznie — mieszkanie wymaga miasta z listy
      if (CFG.estateTypes && state.city && cityOpts.every(function(o) { return o.v !== state.city; })) state.city = '';
      // 24.11.2026 PROPOZYCJA: miasto domyslne widoczne od razu w polu (wczesniej ustawiane po zbudowaniu formularza — pole wygladalo na puste)
      if (!state.city && cityOpts.length) state.city = pageCity(cityOpts) || cityOpts[0].v;

      content.innerHTML = header()
        + estateToggleHTML()
        + txToggleHTML
        + fld('Miasto', 'map-pin', false,
            comboHTML('aw-city-dd', 'Wpisz lub wybierz miasto', cityOpts, state.city))
        + '<div class="aw-row">'
        + lab('Adres', 'home', false)
        + '  <div class="aw-input-wrap">'
        + '    <span class="aw-input-icon">' + ico('search', 16) + '</span>'
        + '    <input class="aw-input aw-input-with-icon" id="aw-address" maxlength="120" spellcheck="false" placeholder="' + escHTML(addrExample(state.city || cityOpts[0].v)) + '" autocomplete="off" value="' + escHTML(state.address) + '">'
        + '  </div>'
        + '  <div class="aw-suggestions" id="aw-sugg" style="display:none"></div>'
        + '  <div class="aw-field-error" id="aw-addr-err" style="display:none"></div>'
        + '</div>'
        + '<div class="aw-row aw-grid">'
        + '  <div>' + lab('Powierzchnia (m²)', 'ruler', false)
        + '    <input class="aw-input" id="aw-area" type="number" inputmode="decimal" min="15" max="300" step="0.5" placeholder="65" value="' + escHTML(state.area_m2) + '">'
        + '    <div class="aw-field-error" id="aw-area-err" style="display:none"></div></div>'
        + '  <div>' + lab('Liczba pokoi', 'door-closed', false)
        + '    <input class="aw-input" id="aw-rooms" type="number" inputmode="numeric" min="1" max="8" placeholder="3" value="' + escHTML(state.rooms) + '">'
        + '    <div class="aw-field-error" id="aw-rooms-err" style="display:none"></div></div>'
        + '</div>'
        + '<div class="aw-row aw-grid">'
        + '  <div>' + lab('Piętro', 'layers', false)
        + '    <input class="aw-input" id="aw-floor" type="number" inputmode="numeric" min="0" max="30" placeholder="np. 5" value="' + escHTML(state.floor) + '">'
        + '    <div class="aw-field-error" id="aw-floor-err" style="display:none"></div></div>'
        + '  <div>' + lab('Łącznie pięter', 'building', true)
        + '    <input class="aw-input" id="aw-tfloors" type="number" inputmode="numeric" min="1" max="50" placeholder="np. 10" value="' + escHTML(state.total_floors) + '">'
        + '    <div class="aw-field-error" id="aw-tfloors-err" style="display:none"></div></div>'
        + '</div>'
        + '<div class="aw-row aw-grid">'
        + '  <div>' + lab('Rok budowy', 'calendar', false)
        + '    <input class="aw-input" id="aw-year" type="number" inputmode="numeric" min="1850" max="' + (new Date().getFullYear() + 1) + '" placeholder="np. 2010" value="' + escHTML(state.year_built) + '">'
        + '    <div class="aw-field-error" id="aw-year-err" style="display:none"></div></div>'
        + '  <div>' + lab('Rynek', 'building-2', false)
        + ddHTML('aw-mkt-dd', 'Wybierz rynek', mktOpts, state.market) + '</div>'
        + '</div>'
        + actions({ canBack: false, nextDisabled: true })
        + '<div class="aw-missing" id="aw-missing" style="display:none"></div>';

      // Default city if not set
      if (!state.city) state.city = cityOpts[0].v;
      var addr = shadow.querySelector('#aw-address');
      var suggBox = shadow.querySelector('#aw-sugg');
      var area = shadow.querySelector('#aw-area');
      var rooms = shadow.querySelector('#aw-rooms');
      var floor = shadow.querySelector('#aw-floor');
      var tfloors = shadow.querySelector('#aw-tfloors');
      var year = shadow.querySelector('#aw-year');

      setupAutocomplete(addr, suggBox, function() { if (area && !area.value) { try { area.focus({ preventScroll: true }); } catch (e) { area.focus(); } } });

      var maxYear = new Date().getFullYear() + 1;
      function setFieldError(inputEl, errEl, msg) {
        if (msg) {
          inputEl.classList.add('aw-input-invalid');
          errEl.innerHTML = ico('alert-circle', 12) + '<span>' + escHTML(msg) + '</span>';
          errEl.style.display = 'flex';
          return false;
        } else {
          inputEl.classList.remove('aw-input-invalid');
          errEl.style.display = 'none';
          return true;
        }
      }
      function check1() {
        // Jesli user recznie zmienil adres po wybraniu z listy → resetujemy lat/lng
        // (musi ponownie wybrac z dropdownu zeby submitowac)
        if (addr.value !== state.address) {
          state.lat = null;
          state.lng = null;
          state.addressManual = false;
        }
        state.address = addr.value; state.area_m2 = area.value; state.rooms = rooms.value;
        state.floor = floor.value; state.total_floors = tfloors.value; state.year_built = year.value;

        var areaErr = shadow.querySelector('#aw-area-err');
        var roomsErr = shadow.querySelector('#aw-rooms-err');
        var floorErr = shadow.querySelector('#aw-floor-err');
        var tfloorsErr = shadow.querySelector('#aw-tfloors-err');
        var yearErr = shadow.querySelector('#aw-year-err');

        // Required fields validation
        var areaNum = parseFloat(area.value);
        var roomsNum = parseInt(rooms.value, 10);
        var floorNum = floor.value !== '' ? parseInt(floor.value, 10) : null;
        var tfloorsNum = tfloors.value !== '' ? parseInt(tfloors.value, 10) : null;
        var yearNum = year.value !== '' ? parseInt(year.value, 10) : null;

        var areaOk = !area.value ? null : (areaNum >= 15 && areaNum <= 300);
        var roomsOk = !rooms.value ? null : (roomsNum >= 1 && roomsNum <= 8);
        // 10.05.2026: floor + year_built REQUIRED (kluczowe dla AVM accuracy)
        var floorOk = floorNum === null ? null : (floorNum >= 0 && floorNum <= 30);
        var tfloorsOk = tfloorsNum === null ? true : (tfloorsNum >= 1 && tfloorsNum <= 50);
        // Cross-validation: piętro nie może być wyższe niż total_floors
        var crossOk = (floorNum === null || tfloorsNum === null) ? true : (floorNum <= tfloorsNum);
        var yearOk = yearNum === null ? null : (yearNum >= 1850 && yearNum <= maxYear);

        // Show errors only when user typed something invalid (not on empty)
        setFieldError(area, areaErr, areaOk === false ? 'Powierzchnia: 15–300 m²' : null);
        setFieldError(rooms, roomsErr, roomsOk === false ? 'Liczba pokoi: 1–8' : null);
        setFieldError(floor, floorErr, floorOk === false ? 'Piętro: 0–30' : (!crossOk ? 'Piętro > liczby pięter' : null));
        setFieldError(tfloors, tfloorsErr, !tfloorsOk ? 'Łącznie pięter: 1–50' : null);
        setFieldError(year, yearErr, yearOk === false ? 'Rok budowy: 1850–' + maxYear : null);

        // 10.05.2026: city/address/area/rooms/floor/year/market WSZYSTKIE wymagane
        // FIX: adres MUSI byc wybrany z listy autocomplete (lat/lng z OnGeo) -
        //      bez tego confidence wycen jest ~68% zamiast 80-90%
        // 25.09.2026 (decyzja Adama): adres TYLKO z listy podpowiedzi — także dla MBH (lista ma zapasowe
        // zrodla GUGiK/Photon dla mniejszych miejscowosci, patrz _geo_fallback w public_router.py).
        var addrOk = !!(state.city && state.address.length >= 2
                     && ((state.lat !== null && state.lng !== null)
                         || (CFG.manualFallback && state.addressManual && state.address.length >= 3)));
        var ok = addrOk
          && areaOk === true && roomsOk === true
          && floorOk === true && yearOk === true
          && tfloorsOk && crossOk
          && state.market;  // market też wymagany (kluczowe dla NBP factor)
        // Komunikat dla usera gdy adres nie jest z listy
        var addrErrEl = shadow.querySelector('#aw-addr-err');
        if (addrErrEl) {
          if (CFG.manualFallback && state.addressManual) {
            addrErrEl.className = 'aw-addr-ok';
            addrErrEl.innerHTML = ico('map-pin', 12) + '<span>Adres spoza listy — lokalizację ustalimy po nazwie ulicy.</span>';
            addrErrEl.style.display = 'flex';
          } else if (!CFG.manualFallback && state.address.length >= 2 && (state.lat === null || state.lng === null) && shadow.activeElement !== addr) {
            addrErrEl.className = 'aw-field-error';
            addrErrEl.textContent = 'Wybierz adres z listy podpowiedzi (potrzebujemy precyzyjnej lokalizacji).';
            addrErrEl.style.display = 'block';
          } else {
            addrErrEl.style.display = 'none';
          }
        }
        // 24.11.2026 PROPOZYCJA: prowadzenie — nastepne pole, ptaszki, lista brakow, puls przycisku
        var guide = [
          { ok: addrOk, el: addr, name: 'adres' },
          { ok: areaOk === true, el: area, name: 'powierzchnia' },
          { ok: roomsOk === true, el: rooms, name: 'liczba pokoi' },
          { ok: floorOk === true && crossOk, el: floor, name: 'piętro' },
          { ok: yearOk === true, el: year, name: 'rok budowy' },
          { ok: !!state.market, el: shadow.querySelector('#aw-mkt-dd'), name: 'rynek' }
        ];
        shadow.querySelectorAll('.aw-next-field').forEach(function(x) { x.classList.remove('aw-next-field'); });
        shadow.querySelectorAll('.aw-guide-dot').forEach(function(x) { x.parentNode.removeChild(x); });
        guide.forEach(function(g) { if (g.el && g.el.tagName === 'INPUT') g.el.classList.toggle('aw-valid', g.ok); });
        var nextF = guide.filter(function(g) { return !g.ok; })[0];
        if (nextF && nextF.el) {
          nextF.el.classList.add('aw-next-field');
          var host = nextF.el.closest('.aw-grid > div') || nextF.el.closest('.aw-row');
          var lb = host && host.querySelector('.aw-label');
          if (lb) lb.insertAdjacentHTML('beforeend', '<span class="aw-guide-dot" aria-hidden="true"></span>');
        }
        var missing = guide.filter(function(g) { return !g.ok; }).map(function(g) { return g.name; });
        var mEl = shadow.querySelector('#aw-missing');
        if (mEl) {
          var html = (!ok && guide.length - missing.length >= 2) ? 'Zostało jeszcze: <b>' + escHTML(missing.join(', ')) + '</b>' : '';
          mEl.innerHTML = html; mEl.style.display = html ? 'block' : 'none';
        }
        var nb = shadow.querySelector('#aw-next');
        nb.disabled = !ok;
        if (ok) { if (!nb.classList.contains('aw-ready')) nb.classList.add('aw-ready'); } else { nb.classList.remove('aw-ready'); }
      }
      attachCombo('aw-city-dd', cityOpts, function(v) { state.city = v; addr.placeholder = addrExample(v); check1(); });
      attachEstateToggle();

      // 22.05.2026: Toggle handler — wybór sprzedaż / wynajem
      shadow.querySelectorAll('.aw-tx-chip').forEach(function(c) {
        c.addEventListener('click', function() {
          var newTx = c.getAttribute('data-tx');
          // F64: zmiana transakcji -> wyczysc cel (opcje celu zalezne od tx)
          if (newTx !== state.transaction) state.purpose = "";
          state.transaction = newTx;
          shadow.querySelectorAll('.aw-tx-chip').forEach(function(x) { x.classList.remove('active'); });
          c.classList.add('active');
        });
      });
      attachDD('aw-mkt-dd', mktOpts, function(v) { state.market = v; check1(); });
      [addr, area, rooms, floor, tfloors, year].forEach(function(el) {
        el.addEventListener('input', check1); el.addEventListener('change', check1);
      });
      check1();
      shadow.querySelector('#aw-next').addEventListener('click', function() { check1(); if (!shadow.querySelector('#aw-next').disabled) { state.step = 1; render(); } });

    } else if (state.step === 1) {
      // KROK 2: Dane dodatkowe
      // Na razie tylko mieszkania — dom_wielorodzinny celowo usunięty
      var bldgOpts = [
        { v: 'blok',                label: 'Blok / wieżowiec',     ico: 'building-2' },
        { v: 'apartamentowiec',     label: 'Apartamentowiec',       ico: 'building' },
        { v: 'kamienica',           label: 'Kamienica',             ico: 'home' },
      ];
      // Standard opcje (engine-compatible, MUSI matchować STD_TO_NUM)
      var stdOpts = [
        { v: 'do_remontu',      label: 'Do remontu',                       ico: 'wrench' },
        { v: 'do_wykonczenia',  label: 'Do wykończenia (deweloperski)',    ico: 'home' },
        { v: 'do_zamieszkania', label: 'Do zamieszkania',                  ico: 'home' },
        { v: 'po_remoncie',     label: 'Po remoncie',                      ico: 'sparkles' },
        { v: 'premium',         label: 'Premium / luksusowy',              ico: 'star' },
      ];
      content.innerHTML = header()
        + '<div class="aw-row aw-grid">'
        + '  <div>' + lab('Typ budynku', 'building', false)
        + ddHTML('aw-bldg-dd', 'Wybierz typ', bldgOpts, state.building_type) + '</div>'
        + '  <div>' + lab('Standard', 'sparkles', false, 'standard')
        + ddHTML('aw-std-dd', 'Wybierz standard', stdOpts, state.standard) + '</div>'
        + '</div>'
        + '<div class="aw-row">'
        + lab('Zaznacz udogodnienia Twojego mieszkania', 'sparkles', true)
        + '<div class="aw-chips">'
        + chipHTML('elev', 'arrow-up-down',   'Winda',                state.has_elevator)
        + chipHTML('balc', 'sun',             'Balkon',               state.has_balcony)
        + chipHTML('base', 'package',         'Piwnica / komórka',    state.has_basement)
        + chipHTML('park', 'car',             'Miejsce parkingowe',   state.has_parking)
        + chipHTML('grdn', 'trees',           'Taras / ogród',        state.has_garden)
        + chipHTML('sec',  'shield',          'Strzeżone osiedle',    state.is_secured)
        + '</div>'
        + '</div>'
        // FAZA_L 2026-05-23: rent-specific fields — pokazuj TYLKO gdy transaction=wynajem
        + (state.transaction === 'wynajem' ? (
            '<div class="aw-row">'
            + lab('Informacje istotne dla wynajmu', 'home', true)
            + '<div class="aw-chips">'
            + chipHTML('furn',  'sofa',     'Umeblowane',                  state.furnished)
            // 2026-05-24 REMOVED — Adam: klimatyzacja nie jest kluczowa, mało kto ma, nie pytamy
            // ROLLBACK 2026-05-23 ~01:00: usunięte media_included chip (pokrycie 0.6% + ODWROTNY signal)
            + '</div>'
            + '</div>'
            + '<div class="aw-row aw-grid">'
            + '  <div>' + lab('Czynsz administracyjny (PLN/mc, opcjonalne)', 'wallet', true)
            + '<input class="aw-input" id="aw-fee" type="number" min="0" max="5000" step="50" placeholder="np. 800" value="' + escHTML(state.monthly_fee || '') + '"></div>'
            + '</div>'
        ) : '')
        + actions({ nextDisabled: true });

      // 10.05.2026: building_type + standard REQUIRED — Next disabled dopóki nie wybrane
      function check2() {
        var ok = state.building_type && state.standard;
        var nextBtn = shadow.querySelector('#aw-next');
        if (nextBtn) nextBtn.disabled = !ok;
      }
      attachDD('aw-bldg-dd', bldgOpts, function(v) { state.building_type = v; check2(); });
      attachDD('aw-std-dd', stdOpts, function(v) { state.standard = v; check2(); });
      check2();
      // Helper button "?" dla Standard - otwiera modal z 5 obrazami
      var stdHelper = shadow.querySelector('.aw-label-helper[data-helper="standard"]');
      if (stdHelper) {
        stdHelper.addEventListener('click', function(e) {
          e.preventDefault();
          openStandardModal(function(picked) {
            state.standard = picked;
            // Update dropdown UI w aw-std-dd
            var dd = shadow.querySelector('#aw-std-dd');
            if (dd) {
              var pickedOpt = stdOpts.filter(function(x) { return x.v === picked; })[0];
              if (pickedOpt) {
                dd.querySelectorAll('.aw-dd-opt').forEach(function(x) { x.classList.remove('aw-dd-selected'); });
                var menuOpt = dd.querySelector('.aw-dd-opt[data-v="' + picked + '"]');
                if (menuOpt) menuOpt.classList.add('aw-dd-selected');
                dd.setAttribute('data-current', picked);
                var valEl = dd.querySelector('.aw-dd-value');
                valEl.classList.remove('aw-dd-placeholder');
                valEl.innerHTML = (pickedOpt.ico ? '<span class="aw-dd-opt-ico" style="margin-right:8px">' + ico(pickedOpt.ico, 14) + '</span>' : '') + escHTML(pickedOpt.label);
              }
            }
          });
        });
      }
      attachChip('elev', function(v) { state.has_elevator = v; });
      attachChip('balc', function(v) { state.has_balcony = v; });
      attachChip('base', function(v) { state.has_basement = v; });
      attachChip('park', function(v) { state.has_parking = v; });
      attachChip('grdn', function(v) { state.has_garden = v; });
      attachChip('sec',  function(v) { state.is_secured = v; });
      // FAZA_L 2026-05-23: rent-specific chips (renderują się tylko dla transaction=wynajem).
      // 2026-05-24 BUG FIX: poprzedni `if (shadow.querySelector('#aw-furn-chip'))` ZAWSZE był false
      // bo chipHTML generuje `data-chip="furn"` NIE `id="aw-furn-chip"`. attachChip ma własny `if (!b) return;`
      // więc warunek był zbędny i POWODOWAŁ że klik nic nie robił. Adam zgłosił 24.05.
      attachChip('furn', function(v) { state.furnished = v; });
      attachChip('ac',   function(v) { state.has_aircon = v; });
      attachChip('media', function(v) { state.media_included = v; });  // chip usunięty z DOM (rollback 23.05), attachChip noop
      // Monthly fee input (gdy istnieje)
      var feeInput = shadow.querySelector('#aw-fee');
      if (feeInput) {
        feeInput.addEventListener('input', function(e) {
          var v = parseFloat(e.target.value);
          state.monthly_fee = (!isNaN(v) && v > 0) ? v : null;
        });
      }
      shadow.querySelector('#aw-back').addEventListener('click', function() { state.step = 0; render(); });
      shadow.querySelector('#aw-next').addEventListener('click', function() { state.step = 2; render(); });

    } else if (state.step === 2) {
      // KROK 3: Powód wyceny — 3 stacked radio cards (lead-friendly)
      // F64 12.06.2026: opcje zalezne od transakcji (state.transaction wymuszony dla
      // widgetow sale/rent, z toggle dla 'both') — dla wynajmu "Chce sprzedac" jest bez sensu.
      var purposeOpts = state.transaction === "wynajem" ? [
        { v: "wynajem",       label: "Chcę wynająć",            ico: "tag" },
        { v: "najem_szukam",  label: "Szukam mieszkania do wynajęcia", ico: "shopping-bag" },
        { v: "ciekawosc",     label: "Z ciekawości",            ico: "lightbulb" },
      ] : [
        { v: "sprzedaz",   label: "Chcę sprzedać",  ico: "tag" },
        { v: "zakup",      label: "Chcę kupić",     ico: "shopping-bag" },
        { v: "ciekawosc",  label: "Z ciekawości",   ico: "lightbulb" },
      ];
      var radioHTML = '<div class="aw-radio-list">';
      purposeOpts.forEach(function(p) {
        var cls = state.purpose === p.v ? 'aw-radio-card active' : 'aw-radio-card';
        radioHTML += '<button type="button" class="' + cls + '" data-purpose="' + p.v + '">'
          + '<span class="aw-radio-ico">' + ico(p.ico, 20) + '</span>'
          + '<span class="aw-radio-label">' + escHTML(p.label) + '</span>'
          + '<span class="aw-radio-dot"></span>'
          + '</button>';
      });
      radioHTML += '</div>';

      content.innerHTML = header() + radioHTML
        + actions({ nextLabel: isManualEstate() ? "Dalej" : "Wyceń teraz", nextDisabled: !state.purpose });

      shadow.querySelectorAll('.aw-radio-card').forEach(function(b) {
        b.addEventListener('click', function() {
          state.purpose = b.getAttribute('data-purpose');
          shadow.querySelectorAll('.aw-radio-card').forEach(function(x) { x.classList.remove('active'); });
          b.classList.add('active');
          shadow.querySelector('#aw-next').disabled = false;
        });
      });
      // Dom/działka: bez kroku 2 (typ budynku/standard) i bez wyceny online -> prosto do kontaktu
      shadow.querySelector('#aw-back').addEventListener('click', function() { state.step = isManualEstate() ? 0 : 1; render(); });
      shadow.querySelector('#aw-next').addEventListener('click', function() {
        if (isManualEstate()) { state.step = 3; render(); } else { runPreview(); }
      });

    } else if (state.step === 3) {
      // KROK 4: Kontakt + RODO
      content.innerHTML = header()
        + '<div class="aw-row">'
        + lab('Imię i nazwisko', 'user', false)
        + '  <div class="aw-input-wrap">'
        + '    <span class="aw-input-icon">' + ico('user', 16) + '</span>'
        + '    <input class="aw-input aw-input-with-icon" id="aw-name" autocomplete="name" autocapitalize="words" placeholder="Anna Nowak" value="' + escHTML(state.lead_name) + '">'
        + '  </div>'
        + '</div>'
        + '<div class="aw-row">'
        + lab('Adres email', 'mail', false)
        + '  <div class="aw-input-wrap">'
        + '    <span class="aw-input-icon">' + ico('mail', 16) + '</span>'
        + '    <input class="aw-input aw-input-with-icon" id="aw-email" type="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" placeholder="anna@example.pl" value="' + escHTML(state.lead_email) + '">'
        + '  </div>'
        + '  <div class="aw-hint">' + (state.manual ? 'Na ten email wyślemy potwierdzenie zgłoszenia' : 'Na ten email wyślemy raport PDF z dokładną wyceną') + '</div>'
        + '</div>'
        + '<div class="aw-row">'
        + lab('Telefon', 'phone', false)
        + '  <div class="aw-input-wrap">'
        + '    <span class="aw-input-icon">' + ico('phone', 16) + '</span>'
        + '    <input class="aw-input aw-input-with-icon" id="aw-phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="+48 600 123 456" value="' + escHTML(state.lead_phone) + '">'
        + '  </div>'
        + (CFG.smsVerification ? '<div class="aw-hint" id="aw-phone-hint" style="color:#dc2626;margin-top:4px"></div>' : '')
        + '</div>'
        + '<div class="aw-consent-box">'
        + '  <label class="aw-consent"><input type="checkbox" id="aw-rodo" ' + (state.rodo_consent ? 'checked' : '') + '>'
        + '    <span class="aw-consent-text"><b>Zgoda na wycenę i kontakt</b> <span class="aw-req">(wymagana)</span><br>'
        // 15.05.2026: nazwa pełna klienta z DB legal_name + NIP, "Adresometr" bez Sp. z o.o.
        + '    Wyrażam zgodę na przetwarzanie moich danych osobowych przez <b>Adresometr</b> (technologia wyceny) oraz przekazanie ich do <b>' + escHTML((CFG.clientLegalName || '').trim() || CFG.brandName) + '</b>' + ((CFG.clientNip || '').trim() ? ' (NIP ' + escHTML(CFG.clientNip.trim()) + ')' : '') + ' w celu wykonania wyceny nieruchomości oraz kontaktu w jej sprawie (e-mail i telefonicznie). Mogę wycofać zgodę w każdej chwili (art. 7 ust. 3 RODO).</span>'
        + '  </label>'
        + '</div>'
        + '<input class="aw-honey" id="aw-honey" name="website_url" tabindex="-1" autocomplete="off" aria-hidden="true">'
        + '<div id="aw-err"></div>'
        + buildInfoBox(state.manual)
        + actions({ nextLabel: state.manual ? "Wyślij zgłoszenie" : "Wyślij raport PDF", nextDisabled: true });

      var name = shadow.querySelector('#aw-name');
      var email = shadow.querySelector('#aw-email');
      var phone = shadow.querySelector('#aw-phone');
      var rodo = shadow.querySelector('#aw-rodo');
      function checkContact() {
        state.lead_name = name.value; state.lead_email = email.value; state.lead_phone = phone.value;
        state.rodo_consent = rodo.checked;
        // 15.05.2026: telefon WYMAGANY (klienci B2B chcieli telefoniczny kontakt z leadem)
        // Walidacja: min 6 cyfr (po usunięciu spacji/myślników/+) — pozwala na PL i format międzynarodowy
        var phoneDigits = (state.lead_phone || '').replace(/[^0-9]/g, '');
        var phoneOk = CFG.smsVerification
          ? plMobileOk(state.lead_phone)
          : (phoneDigits.length >= 6 && phoneDigits.length <= 16);
        var _phHint = shadow.querySelector('#aw-phone-hint');
        if (_phHint) { _phHint.textContent = (phoneDigits.length > 0 && !phoneOk) ? 'Podaj polski numer komórkowy (9 cyfr) — na niego wyślemy kod SMS.' : ''; }
        var ok = state.lead_name.length >= 2
          && /\S+@\S+\.\S+/.test(state.lead_email)
          && phoneOk
          && state.rodo_consent;
        shadow.querySelector('#aw-next').disabled = !ok;
      }
      [name, email, phone].forEach(function(el) { el.addEventListener('input', checkContact); });
      rodo.addEventListener('change', checkContact);
      name.focus();
      checkContact();
      shadow.querySelector('#aw-back').addEventListener('click', function() { state.step = 2; render(); });
      shadow.querySelector('#aw-next').addEventListener('click', function() {
        if (shadow.querySelector('#aw-honey').value) { console.warn('[Adresometr] Honeypot triggered'); return; }
        checkContact();
        if (!shadow.querySelector('#aw-next').disabled) {
          if (CFG.smsVerification) { runSmsStep(); } else if (state.manual) { submitManual(); } else { runAnimation(); }
        }
      });

    } else if (state.step === 4) {
      // KROK 5: Animation handled by runAnimation()
    }
  }

  function runAnimation() {
    state.step = 4;
    renderProgress();

    var animSteps = [
      { txt: "Lokalizujemy nieruchomość na mapie",            ms: 700 },
      { txt: "Analizujemy 60 000+ aktualnych ofert",          ms: 1100 },
      { txt: "Sprawdzamy 80+ cech Twojego mieszkania",        ms: 900 },
      { txt: "Porównujemy z 240+ transakcjami notarialnymi",  ms: 1100 },
      { txt: "Ważymy 45 najpodobniejszych mieszkań w okolicy", ms: 900 },
      { txt: "Dodajemy korektę inflacyjną i trend rynkowy",   ms: 800 },
      { txt: "Generujemy raport PDF z analizą",                ms: 1000 },
      { txt: "Wysyłamy raport na Twój email",                  ms: 800 },
    ];

    var html = '<div class="aw-anim">'
      + '  <div class="aw-anim-spin">' + ico('loader', 32) + '</div>'
      + '  <h3 class="aw-anim-title">Tworzymy Twój raport</h3>'
      + '  <p class="aw-anim-sub">To zajmie kilka sekund</p>'
      + '  <div class="aw-anim-progress"><div class="aw-anim-progress-bar" id="aw-anim-bar"></div></div>'
      + '  <div id="aw-anim-list">';
    animSteps.forEach(function(s, i) {
      html += '<div class="aw-anim-step" data-i="' + i + '"><span class="aw-anim-icon">' + (i + 1) + '</span><span>' + escHTML(s.txt) + '</span></div>';
    });
    html += '</div></div>';
    content.innerHTML = html;

    var bar = shadow.querySelector('#aw-anim-bar');
    var stepsEls = shadow.querySelectorAll('.aw-anim-step');
    var totalMs = animSteps.reduce(function(s, x) { return s + x.ms; }, 0);
    var elapsed = 0;

    submitLead();

    animSteps.forEach(function(s, i) {
      setTimeout(function() {
        if (i > 0) {
          stepsEls[i - 1].classList.remove('active');
          stepsEls[i - 1].classList.add('done');
          stepsEls[i - 1].querySelector('.aw-anim-icon').innerHTML = ico('check', 12);
        }
        stepsEls[i].classList.add('active');
        elapsed += s.ms;
        bar.style.width = Math.min(100, (elapsed / totalMs) * 100) + '%';
      }, animSteps.slice(0, i).reduce(function(a, x) { return a + x.ms; }, 0));
    });

    setTimeout(function() {
      stepsEls[animSteps.length - 1].classList.remove('active');
      stepsEls[animSteps.length - 1].classList.add('done');
      stepsEls[animSteps.length - 1].querySelector('.aw-anim-icon').innerHTML = ico('check', 12);
      bar.style.width = '100%';
      setTimeout(finishAfterSubmit, 600);
    }, totalMs);
  }

  // Bez flagi manualFallback: dotychczasowe zachowanie (ekran sukcesu po animacji).
  // Z flagą: czekamy na potwierdzenie zapisu leada — błąd nie może udawać "Raport wysłany".
  function finishAfterSubmit() {
    if (!CFG.manualFallback) { showSuccess(); return; }
    var waited = 0;
    (function waitLoop() {
      if (state.submitStatus === 'pending' && waited < 15000) { waited += 300; setTimeout(waitLoop, 300); return; }
      if (state.submitStatus !== 'ok') { showSubmitError(); return; }
      if (state.manual) { showManualSuccess(); return; }
      showSuccess();
    })();
  }

  function showSubmitError() {
    state.step = 4;
    renderProgress();
    var ph = phoneLinkHTML();
    content.innerHTML = ''
      + '<div class="aw-error">' + ico('alert-circle', 16)
      + '<span>Nie udało się wysłać zgłoszenia. Spróbuj ponownie za chwilę' + (ph ? ' albo zadzwoń: ' + ph : '') + '.</span></div>'
      + '<div class="aw-actions"><button type="button" class="aw-btn aw-btn-primary" id="aw-retry"><span>Spróbuj ponownie</span></button></div>';
    shadow.querySelector('#aw-retry').addEventListener('click', function() { state.step = 3; render(); });
  }

  function showManualSuccess() {
    state.step = 4;
    renderProgress();
    var ph = phoneLinkHTML();
    content.innerHTML = ''
      + '<div class="aw-success">'
      + '  <div class="aw-success-icon">' + ico('check-circle', 56) + '</div>'
      + '  <h3 class="aw-success-h">Dziękujemy za zgłoszenie</h3><p class="aw-success-sub"><b>(podgląd: nic nie zostało wysłane)</b></p>'
      + '  <p class="aw-success-sub">Potwierdzenie wysłaliśmy na <b>' + escHTML(state.lead_email) + '</b><br>(sprawdź także folder Spam)</p>'
      + '  <div class="aw-manual-box">' + escHTML(manualReasonText(state.manual_reason))
      + ' <b>' + escHTML(CFG.brandName) + '</b> odezwie się wkrótce.</div>'
      + (ph ? '  <div class="aw-cta-box">'
          + '    <h4 class="aw-cta-h">' + ico('phone', 16) + 'Nie chcesz czekać?</h4>'
          + '    <p class="aw-cta-text">Zadzwoń do nas: ' + ph + '</p>'
          + '  </div>' : '')
      + '</div>';
  }

  function showSuccess() {
    var v = state.valuation;
    var phoneClean = CFG.contactPhone ? CFG.contactPhone.replace(/[^0-9+]/g, '') : '';
    var phoneHtml = '';
    if (phoneClean && /^\+?\d{6,15}$/.test(phoneClean)) {
      phoneHtml = '<a href="tel:' + escHTML(phoneClean) + '">' + ico('phone', 14) + escHTML(CFG.contactPhone) + '</a>';
    }

    // 22.05.2026: różny suffix + label dla wynajem vs sprzedaż
    var isRent = state.transaction === 'wynajem';
    var unitSuffix = isRent ? ' PLN/mc' : ' PLN';
    var rangeLabel = isRent ? 'Wstępny przedział czynszu (miesięcznie)' : 'PODGLĄD: kwota przykładowa, nie wycena';
    var rangeStr = v ? (fmt(v.valuation_low_pln) + ' – ' + fmt(v.valuation_high_pln) + unitSuffix) : 'Wkrótce na email';

    // 22.05.2026: dla wynajmu pokazujemy też czynsz administracyjny + total cost (estymacja, jak inni AVM)
    var rentExtraHTML = '';
    if (isRent && v && v.estimated_admin_fee_pln) {
      rentExtraHTML = ''
        + '<div class="aw-rent-breakdown">'
        + '  <div class="aw-rent-row"><span>Czynsz najmu (właściciel)</span><b>' + fmt(v.valuation_pln) + ' PLN/mc</b></div>'
        + '  <div class="aw-rent-row aw-rent-row-admin"><span>+ Czynsz administracyjny <small>(estymacja)</small></span><b>~' + fmt(v.estimated_admin_fee_pln) + ' PLN/mc</b></div>'
        + '  <div class="aw-rent-row aw-rent-row-total"><span>Łącznie dla najemcy</span><b>' + fmt(v.total_monthly_cost_pln) + ' PLN/mc</b></div>'
        + '</div>';
    }

    // 25.09.2026 (CFG.lowSampleWarning): mało porównywalnych danych -> ostrzeżenie + zachęta do telefonu
    var lowSampleHTML = '';
    if (CFG.lowSampleWarning && v && v.low_sample) {
      var phLs = phoneLinkHTML();
      lowSampleHTML = '<div class="aw-warn">' + ico('alert-circle', 16) + '<div><b>Uwaga:</b> wycena oparta na niewielkiej liczbie porównywalnych ofert i transakcji z okolicy — może być obarczona dużym błędem. '
        + 'Po precyzyjną wycenę ' + (phLs ? 'zadzwoń: ' + phLs : 'skontaktuj się z ' + escHTML(CFG.brandName)) + '.</div></div>';
    }

    content.innerHTML = ''
      + '<div class="aw-success">'
      + '  <div class="aw-success-icon">' + ico('check-circle', 56) + '</div>'
      + '  <h3 class="aw-success-h">Raport wysłany</h3><p class="aw-success-sub"><b>(podgląd: nic nie zostało wysłane)</b></p>'
      + '  <p class="aw-success-sub">Sprawdź skrzynkę <b>' + escHTML(state.lead_email) + '</b><br>(także folder Spam)</p>'
      + '  <div class="aw-range-card">'
      + '    <div class="aw-range-label">' + rangeLabel + '</div>'
      + '    <div class="aw-range-value">' + rangeStr + '</div>'
      + '  </div>'
      + lowSampleHTML
      + rentExtraHTML
      + '  <p class="aw-success-sub" style="margin-bottom:18px"><b>Pełny raport PDF</b> z dokładną wyceną, analizą 80+ czynników i mapą okolicy znajdziesz na swoim emailu.</p>'
      + '  <div class="aw-cta-box">'
      + '    <h4 class="aw-cta-h">' + ico('home', 16) + escHTML(CFG.brandName) + ' się odezwie</h4>'
      + '    <p class="aw-cta-text">Otrzymasz wkrótce ofertę współpracy.' + (phoneHtml ? '<br>' + phoneHtml : '') + '</p>'
      + '  </div>'
      // 2026-05-24: disclaimer prawny — wycena AVM nie zastępuje operatu szacunkowego (zabezpieczenie RODO/UoNieruchomościach)
      + '  <div class="aw-disclaimer">'
      + '    <div class="aw-disclaimer-h">' + ico('info', 12) + ' Ważna informacja</div>'
      + '    <div class="aw-disclaimer-body">'
      + '      Wycena ma charakter <b>informacyjny i edukacyjny</b> — opiera się o aktualne dane rynkowe.'
      + '      <b>Nie stanowi operatu szacunkowego</b> w rozumieniu ustawy o gospodarce nieruchomościami i nie zastępuje wyceny rzeczoznawcy majątkowego.'
      + '      Przy decyzjach transakcyjnych (kredyt hipoteczny, postępowania sądowe, podatki) zalecamy konsultację z licencjonowanym rzeczoznawcą.'
      + '    </div>'
      + '  </div>'
      + '</div>';
  }

  function runPreview() {
    var btn = shadow.querySelector('#aw-next'); btn.disabled = true; btn.innerHTML = '<span>Liczę wycenę…</span>';
    var payload = {
      city: state.city,
      lat: state.lat,  // z OnGeo autocomplete (precyzyjna lokalizacja zamiast city center)
      lng: state.lng,
      area_m2: parseFloat(state.area_m2),
      rooms: parseInt(state.rooms, 10),
      year_built: state.year_built ? parseInt(state.year_built, 10) : null,
      floor: state.floor ? parseInt(state.floor, 10) : null,
      total_floors: state.total_floors ? parseInt(state.total_floors, 10) : null,
      standard: state.standard || null,
      market: state.market || null,
      building_type: state.building_type || null,
      has_balcony: state.has_balcony, has_elevator: state.has_elevator,
      has_parking: state.has_parking, has_basement: state.has_basement,
      has_garden: state.has_garden, is_secured: state.is_secured,
      purpose: state.purpose || null,
      transaction: state.transaction || 'sprzedaz',  // 22.05.2026: wynajem|sprzedaz toggle
      // FAZA_L 2026-05-23: rent-specific (null dla sprzedaży = ignorowane przez engine)
      furnished: state.furnished, has_aircon: state.has_aircon,
      media_included: state.media_included, monthly_fee: state.monthly_fee,
    };
    // 25.09.2026: tylko widgety z flagą — adres do geokodowania awaryjnego + zgoda na odpowiedź "manual"
    if (CFG.manualFallback) {
      payload.address = state.address || null;
      payload.manual_ok = true;
    }
    state.manual = false; state.manual_reason = '';
    function goManual(reason) {
      try { if (awRec) awRec.ev('man', reason || 'no_data'); } catch (eRec) {}
      state.manual = true; state.manual_reason = reason || 'no_data';
      state.valuation = null;
      state.step = 3; render();
    }
    awFetch(CFG.apiBase + '/api/widget/' + CFG.slug + '/preview', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
    })
    .then(function(r) { return r.json().then(function(d) { return { status: r.status, data: d }; }); })
    .then(function(res) {
      if (CFG.manualFallback && res.status === 200 && res.data && res.data.manual) { goManual(res.data.manual_reason); return; }
      if (CFG.manualFallback && res.status >= 500) { goManual('no_data'); return; }
      if (res.status !== 200) {
        content.innerHTML = '<div class="aw-error">' + escHTML(res.status === 403 ? blockedMsg() : ((res.data && typeof res.data.detail === 'string' && res.data.detail) || 'Nie udało się obliczyć wyceny')) + '</div>'
          + actions({ nextLabel: "Wstecz" });
        shadow.querySelector('#aw-next').addEventListener('click', function() { state.step = 2; render(); });
        return;
      }
      state.valuation = res.data;
      // Serwer ustalił lokalizację adresu wpisanego ręcznie — /valuate nie musi geokodować ponownie
      if (CFG.manualFallback && res.data && res.data.geo) { state.lat = res.data.geo.lat; state.lng = res.data.geo.lng; }
      state.step = 3; render();
    })
    .catch(function() {
      content.innerHTML = '<div class="aw-error">Błąd połączenia. Sprawdź internet.</div>' + actions({ nextLabel: "Wstecz" });
      shadow.querySelector('#aw-next').addEventListener('click', function() { state.step = 2; render(); });
    });
  }

  function runSmsStep() {
    content.innerHTML = ''
      + '<div class="aw-card-inner aw-sms">'
      + '  <h3 class="aw-h">' + ico('phone', 20) + ' Weryfikacja numeru telefonu</h3>'
      + '  <p class="aw-hint" style="margin:6px 0 14px">Aby odebrać wycenę, potwierdź numer <b>' + escHTML(state.lead_phone) + '</b> kodem SMS.</p>'
      + '  <div id="aw-sms-send-box">'
      + '    <button type="button" class="aw-btn aw-btn-primary" id="aw-sms-send"><span>Wyślij kod SMS</span></button>'
      + '  </div>'
      + '  <div id="aw-sms-code-box" style="display:none">'
      + '    <label class="aw-hint" style="display:block;margin-bottom:6px">Wpisz 6-cyfrowy kod z SMS</label>'
      + '    <input class="aw-input" id="aw-sms-code" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="000000" style="letter-spacing:6px;text-align:center;font-size:20px">'
      + '    <button type="button" class="aw-btn aw-btn-primary" id="aw-sms-verify" style="margin-top:10px" disabled><span>Zweryfikuj i odbierz wycenę</span></button>'
      + '    <div id="aw-sms-resend" class="aw-hint" style="margin-top:10px;min-height:18px"></div>'
      + '  </div>'
      + '  <div id="aw-sms-err" style="color:#dc2626;font-size:13px;margin-top:10px"></div>'
      + '  <button type="button" class="aw-btn aw-btn-back" id="aw-sms-back" style="margin-top:14px">' + ico('arrow-left', 16) + '<span>Wróć</span></button>'
      + '</div>';

    var sendBox = shadow.querySelector('#aw-sms-send-box');
    var codeBox = shadow.querySelector('#aw-sms-code-box');
    var errEl = shadow.querySelector('#aw-sms-err');
    var resendEl = shadow.querySelector('#aw-sms-resend');
    var sendBtn = shadow.querySelector('#aw-sms-send');
    var verifyBtn = shadow.querySelector('#aw-sms-verify');
    var codeInput = shadow.querySelector('#aw-sms-code');
    var cooldownTimer = null;

    function smsApi(path, body) {
      return awFetch(CFG.apiBase + '/api/widget/' + CFG.slug + path, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      }).then(function(r) {
        return r.json().then(function(d) { return { status: r.status, data: d }; })
                       .catch(function() { return { status: r.status, data: {} }; });
      });
    }

    function startCooldown(sec) {
      var left = sec;
      function tick() {
        if (left <= 0) {
          if (cooldownTimer) { clearInterval(cooldownTimer); cooldownTimer = null; }
          resendEl.innerHTML = '';
          var rb = document.createElement('button');
          rb.type = 'button'; rb.textContent = 'Wyślij kod ponownie';
          rb.style.cssText = 'background:none;border:none;color:' + CFG.brandColor + ';cursor:pointer;text-decoration:underline;font:inherit;padding:0';
          rb.addEventListener('click', doSend);
          resendEl.appendChild(rb);
          return;
        }
        resendEl.textContent = 'Wyślij ponownie za ' + left + 's';
        left -= 1;
      }
      tick(); cooldownTimer = setInterval(tick, 1000);
    }

    function doSend() {
      errEl.textContent = '';
      sendBtn.disabled = true; sendBtn.querySelector('span').textContent = 'Wysyłam...';
      smsApi('/send-code', { phone: state.lead_phone, website_url: '' }).then(function(res) {
        if (res.status === 200 && res.data && res.data.success) {
          sendBox.style.display = 'none';
          codeBox.style.display = 'block';
          codeInput.focus();
          startCooldown(45);
        } else {
          sendBtn.disabled = false; sendBtn.querySelector('span').textContent = 'Wyślij kod SMS';
          errEl.textContent = (res.data && res.data.detail) ? res.data.detail : 'Nie udało się wysłać kodu. Spróbuj ponownie.';
        }
      }).catch(function() {
        sendBtn.disabled = false; sendBtn.querySelector('span').textContent = 'Wyślij kod SMS';
        errEl.textContent = 'Błąd połączenia. Spróbuj ponownie.';
      });
    }

    function doVerify() {
      errEl.textContent = '';
      var code = (codeInput.value || '').replace(/[^0-9]/g, '');
      if (code.length !== 6) { errEl.textContent = 'Wpisz 6-cyfrowy kod.'; return; }
      verifyBtn.disabled = true; verifyBtn.querySelector('span').textContent = 'Weryfikuję...';
      smsApi('/verify-code', { phone: state.lead_phone, code: code }).then(function(res) {
        if (res.status === 200 && res.data && res.data.verified && res.data.token) {
          state.sms_token = res.data.token;
          if (cooldownTimer) { clearInterval(cooldownTimer); cooldownTimer = null; }
          if (state.manual) { submitManual(); } else { runAnimation(); }
        } else {
          verifyBtn.disabled = false; verifyBtn.querySelector('span').textContent = 'Zweryfikuj i odbierz wycenę';
          errEl.textContent = (res.data && res.data.detail) ? res.data.detail : 'Nieprawidłowy kod.';
        }
      }).catch(function() {
        verifyBtn.disabled = false; verifyBtn.querySelector('span').textContent = 'Zweryfikuj i odbierz wycenę';
        errEl.textContent = 'Błąd połączenia. Spróbuj ponownie.';
      });
    }

    sendBtn.addEventListener('click', doSend);
    verifyBtn.addEventListener('click', doVerify);
    codeInput.addEventListener('input', function() {
      var c = (codeInput.value || '').replace(/[^0-9]/g, '');
      if (c !== codeInput.value) codeInput.value = c;
      verifyBtn.disabled = c.length !== 6;
    });
    shadow.querySelector('#aw-sms-back').addEventListener('click', function() {
      if (cooldownTimer) { clearInterval(cooldownTimer); cooldownTimer = null; }
      state.step = 3; render();
    });
  }

  // Wycena indywidualna (dom/działka/za mało danych): bez animacji "analizy", czekamy na zapis leada
  function submitManual() {
    var btn = shadow.querySelector('#aw-next');
    if (btn) { btn.disabled = true; btn.innerHTML = '<span>Wysyłam zgłoszenie…</span>'; }
    submitLead(function() {
      if (state.submitStatus !== 'ok') { showSubmitError(); return; }
      if (state.manual) { showManualSuccess(); } else { showSuccess(); }
    });
  }

  function submitLead(done) {
    var utm = getUTM();
    var payload = {
      city: state.city, address: state.address,
      lat: state.lat, lng: state.lng,  // z OnGeo autocomplete (precyzyjna lokalizacja)
      area_m2: parseFloat(state.area_m2), rooms: parseInt(state.rooms, 10),
      year_built: state.year_built ? parseInt(state.year_built, 10) : null,
      floor: state.floor ? parseInt(state.floor, 10) : null,
      total_floors: state.total_floors ? parseInt(state.total_floors, 10) : null,
      standard: state.standard || null, market: state.market || null,
      building_type: state.building_type || null,
      has_balcony: state.has_balcony, has_elevator: state.has_elevator,
      has_parking: state.has_parking, has_basement: state.has_basement,
      has_garden: state.has_garden, is_secured: state.is_secured,
      purpose: state.purpose || null,
      transaction: state.transaction || 'sprzedaz',  // 22.05.2026: wynajem|sprzedaz toggle
      // FAZA_L 2026-05-23: rent-specific (null dla sprzedaży = ignorowane przez engine)
      furnished: state.furnished, has_aircon: state.has_aircon,
      media_included: state.media_included, monthly_fee: state.monthly_fee,
      lead_name: state.lead_name, lead_email: state.lead_email,
      lead_phone: state.lead_phone || null,
      rodo_consent: state.rodo_consent,
      sms_token: state.sms_token || null,
      marketing_consent: state.marketing_consent,
      marketing_adresometr: state.marketing_adresometr,
      // Audit trail RODO (art. 7.1 + EROD 05/2020 + ISO 27560:2023)
      widget_version: WIDGET_VERSION,
      page_url: window.location.href.substring(0, 2048),
      utm_source: utm.utm_source, utm_medium: utm.utm_medium, utm_campaign: utm.utm_campaign,
      referer: document.referrer || null,
    };
    // 25.09.2026: pola tylko dla widgetów z flagami (pozostali klienci wysyłają dokładnie to co wcześniej)
    if (CFG.estateTypes || CFG.manualFallback) {
      payload.manual_ok = true;
      if (isManualEstate()) {
        payload.estate = state.estate;
        payload.estate_subtype = state.estate_subtype || null;
        payload.plot_area_m2 = state.plot_area_m2 ? parseFloat(state.plot_area_m2) : null;
        payload.city = state.city;
        payload.address = state.street ? (state.street + ', ' + state.city) : state.city;
        payload.lat = null; payload.lng = null;
        payload.rooms = state.rooms ? parseInt(state.rooms, 10) : null;
        if (state.estate === 'plot') payload.year_built = null;
        payload.floor = null; payload.total_floors = null;
        payload.standard = null; payload.market = null; payload.building_type = null;
        payload.has_balcony = null; payload.has_elevator = null; payload.has_parking = null;
        payload.has_basement = null; payload.has_garden = null; payload.is_secured = null;
      }
    }
    state.submitStatus = 'pending';
    awFetch(CFG.apiBase + '/api/widget/' + CFG.slug + '/valuate', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
    })
    .then(function(r) { return r.json().then(function(d) { return { status: r.status, data: d }; }); })
    .then(function(res) {
      state.submitStatus = res.status === 200 ? 'ok' : 'error';
      if (res.status === 200) {
        if (res.data && res.data.manual) {
          // Serwer zapisał lead do wyceny indywidualnej (np. brak danych w okolicy) — to też konwersja
          state.manual = true;
          state.manual_reason = res.data.manual_reason || state.manual_reason || 'no_data';
        } else {
          state.valuation = res.data;
        }
        // GTM/GA4: ZAWSZE kolejkuj (||[]) - nie gub eventu gdy dataLayer jeszcze nieready
        // (consent mode / GTM ladowany pozno). Minimalist payload: fakt konwersji + slug
        // (privacy-friendly, brak danych klienta/wyceny). GTM trigger = Custom Event 'adresometr_valuation'.
        // GTM trigger = Custom Event 'adresometr_valuation'. Gdy widget jest w iframe (klient
        // osadza przez <iframe>), GTM zwykle siedzi na stronie-rodzicu — celujemy w najwyzszy
        // DOSTEPNY (same-origin) dataLayer; fallback: lokalny + postMessage do rodzica (cross-origin).
        var _awEvt = { event: 'adresometr_valuation', adresometr_widget: CFG.slug };
        try {
          var _awWin = (window.top && window.top !== window && window.top.document) ? window.top : window;
          _awWin.dataLayer = _awWin.dataLayer || [];
          _awWin.dataLayer.push(_awEvt);
        } catch (e) {
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push(_awEvt);
          try { window.parent.postMessage({ source: 'adresometr-widget', event: 'adresometr_valuation', slug: CFG.slug }, '*'); } catch (e2) {}
        }
      }
      if (done) done();
    })
    .catch(function() {
      /* network err - silent (bez flagi manualFallback ekran sukcesu jak dotychczas) */
      state.submitStatus = 'error';
      if (done) done();
    });
  }

  // === 24.11.2026 v6.1: przycisk glowny, ktory wlasnie sie odblokowal (Dalej / Wycen teraz / Wyslij raport), pulsuje 3 razy ===
  // Pamieta, czy glowny przycisk byl zablokowany — dziala takze, gdy krok rysuje sie od nowa (nowy przycisk od razu aktywny).
  try {
    var awPrimDis = null;
    var awPulseCheck = function() {
      var b = shadow.querySelector('#aw-next') || shadow.querySelector('.aw-btn-primary');
      if (!b || !b.classList) { awPrimDis = null; return; }
      var dis = !!b.disabled;
      if (awPrimDis === true && !dis) { b.classList.remove('aw-ready'); void b.offsetWidth; b.classList.add('aw-ready'); }
      if (dis) b.classList.remove('aw-ready');
      awPrimDis = dis;
    };
    new MutationObserver(function() { try { awPulseCheck(); } catch (eP) {} })
      .observe(shadow, { subtree: true, childList: true, attributes: true, attributeFilter: ['disabled'] });
  } catch (ePulse) {}

  // === 24.11.2026 v6.1: nagrania widgetu ===
  // Lejek (zawsze, anonimowo): kroki, pola (czas, wypelnione tak/nie — bez tresci), klikniecia w elementy widgetu,
  // podpowiedzi adresu, odpowiedzi serwera, wycena indywidualna. Pelne nagranie (wyglad widgetu + kursor) TYLKO gdy
  // strona ma zgode na analityke (Consent Mode / popularne banery / window.adresometrConsent). Imie, e-mail, telefon,
  // kod SMS zamazane; numer domu zamazany. Bez ciasteczek i bez zapisu w przegladarce. Blad rejestratora = rejestrator off.
  function demo(u) {
    var d = {};
    if (/\/geo/.test(u)) {
      var t = decodeURIComponent(u.split('input=')[1].split('&')[0]), m = t.match(/^(.*?)\s+(\d+\w*)$/);
      d = [{ address: { street: m ? m[1] : t, houseNumber: m ? m[2] : '', city: 'Warszawa' }, point: { coordinates: [21, 52.2] } }];
    }
    if (/\/(preview|valuate)/.test(u)) d = { valuation_low_pln: 700000, valuation_high_pln: 800000, valuation_pln: 750000 };
    if (state.estate !== 'flat') d = { manual: true, manual_reason: 'estate_' + state.estate };
    return new Promise(function(ok) { setTimeout(function() { ok({ status: 200, json: function() { return Promise.resolve(d); } }); }, 250); });
  }
  function awFetch(u, o) {
    var t0 = Date.now();
    return demo(u).then(function(r) {
      try { if (awRec) awRec.api(u, r.status, Date.now() - t0); } catch (eRec) {}
      return r;
    }, function(err) {
      try { if (awRec) awRec.api(u, 0, Date.now() - t0); } catch (eRec) {}
      throw err;
    });
  }
  function awConsent() {
    try {
      var w = window, res = null, dl = w.dataLayer;
      if (w.adresometrConsent === true) return true;
      if (dl && dl.length) {
        for (var i = 0; i < dl.length; i++) {
          var e = dl[i];
          if (e && e[0] === 'consent' && e[2] && typeof e[2].analytics_storage === 'string') res = e[2].analytics_storage === 'granted';
          if (e && e.event === 'adresometr_consent' && typeof e.analytics === 'boolean') res = e.analytics;
        }
      }
      if (res !== null) return res;
      if (w.Cookiebot && w.Cookiebot.consent) return !!w.Cookiebot.consent.statistics;
      if (typeof w.getCkyConsent === 'function') { var ck = w.getCkyConsent(); if (ck && ck.categories) return !!ck.categories.analytics; }
      if (typeof w.cmplz_has_consent === 'function') return !!w.cmplz_has_consent('statistics');
      if (w._iub && w._iub.cs && w._iub.cs.consent && w._iub.cs.consent.purposes) return !!w._iub.cs.consent.purposes[4];
      if (typeof w.OnetrustActiveGroups === 'string') return w.OnetrustActiveGroups.indexOf('C0002') !== -1;
    } catch (eC) {}
    return false;
  }
  (function() {
    try {
      var mode = CFG.recording || 'off';
      if (mode === 'off' || !window.JSON || !window.MutationObserver) return;
      var rnd = '';
      try { var a = new Uint32Array(3); (window.crypto || window.msCrypto).getRandomValues(a); rnd = a[0].toString(36) + a[1].toString(36) + a[2].toString(36); } catch (eR) { rnd = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2); }
      var sid = (Date.now().toString(36) + rnd).replace(/[^a-z0-9]/g, '').slice(0, 30);
      var url = CFG.apiBase + '/api/widget/' + CFG.slug + '/rec';
      var t0 = Date.now(), seq = 0, q = [], snaps = [], sent = 0, dead = false, started = false, seen = false, replay = false;
      var lastSnap = '', nSnap = 0, cssSent = false, maxStep = 0, lastStep = -1, lastErr = '', snapT = null, errT = null, lastM = 0, lastVp = '';
      var PII = { 'aw-name': 1, 'aw-email': 1, 'aw-phone': 1, 'aw-sms-code': 1, 'aw-honey': 1 };
      var focusT = {};
      function now() { return Date.now() - t0; }
      function ev(type, data) { if (!dead && q.length < 3000) q.push([now(), type, data === undefined ? null : data]); }
      function desc(el) {
        if (!el || !el.getAttribute) return '';
        var cls = (typeof el.className === 'string' && el.className) ? '.' + el.className.split(' ')[0] : (el.tagName ? el.tagName.toLowerCase() : '');
        var d = el.id ? '#' + el.id : cls;
        var v = el.getAttribute('data-v') || el.getAttribute('data-std') || el.getAttribute('data-estate') || el.getAttribute('data-tx');
        return v ? d + '=' + String(v).slice(0, 40) : d;
      }
      function target(e) {
        var p = e.composedPath ? e.composedPath() : [e.target];
        for (var i = 0; i < p.length && i < 7; i++) {
          var el = p[i];
          if (el === mount) break;
          if (el && el.getAttribute && (el.id || el.getAttribute('data-v') || el.getAttribute('data-std') || el.getAttribute('data-estate')
              || /aw-(btn|suggestion-item|sugg-foot|dd-opt|dd-trigger|chip|tx-chip|std)/.test(typeof el.className === 'string' ? el.className : ''))) return el;
        }
        return p[0];
      }
      function start() { if (!started) { started = true; ev('start'); } }
      function maskVal(el) {
        var id = el.id || '', v = String(el.value || '');
        if (PII[id] || el.type === 'email' || el.type === 'tel' || el.type === 'password') return v.replace(/./g, '•');
        if (id === 'aw-address' || id === 'aw-m-street') return v.replace(/\d/g, '#');
        return v.slice(0, 60);
      }
      function scrub(html) {
        var s2 = html, pii = [state.lead_name, state.lead_email, state.lead_phone];
        for (var i = 0; i < pii.length; i++) {
          var p = String(pii[i] || '').trim();
          if (p.length >= 3) { s2 = s2.split(p).join('•••'); var pe = escHTML(p); if (pe !== p) s2 = s2.split(pe).join('•••'); }
        }
        var ad = String(state.address || '').trim();
        if (ad.length >= 3 && /\d/.test(ad)) { var am = ad.replace(/\d/g, '#'); s2 = s2.split(ad).join(am); var ae = escHTML(ad); if (ae !== ad) s2 = s2.split(ae).join(am); }
        return s2.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '•••@•••').replace(/\+48[\d\s-]{9,13}/g, '+48 •••').replace(/\b\d{9}\b/g, '•••');
      }
      function snapshot() {
        if (!replay || dead || nSnap >= 150) return;
        var card = shadow.querySelector('.aw-card');
        if (!card) return;
        var clone = card.cloneNode(true);
        var live = card.querySelectorAll('input, textarea, select'), cl = clone.querySelectorAll('input, textarea, select');
        for (var i = 0; i < live.length && i < cl.length; i++) {
          var t = live[i].type;
          if (t === 'checkbox' || t === 'radio') { if (live[i].checked) cl[i].setAttribute('checked', ''); else cl[i].removeAttribute('checked'); }
          else if (t !== 'hidden') cl[i].setAttribute('value', maskVal(live[i]));
        }
        // numery domow w liscie podpowiedzi (wpisany numer klienta) — zamazane
        var sg = clone.querySelector('#aw-sugg');
        if (sg && document.createTreeWalker) { var tw = document.createTreeWalker(sg, 4, null, false), tn; while ((tn = tw.nextNode())) tn.nodeValue = tn.nodeValue.replace(/\d/g, '#'); }
        var html = scrub(clone.outerHTML);
        if (html === lastSnap) return;
        lastSnap = html; nSnap++;
        snaps.push([now(), html.length > 150000 ? html.slice(0, 150000) : html]);
      }
      function checkErrors() {
        var parts = [];
        shadow.querySelectorAll('.aw-error, .aw-field-err, [id$="-err"]').forEach(function(x) { var t = (x.textContent || '').trim(); if (t && x.offsetParent !== null) parts.push(t.slice(0, 100)); });
        var miss = shadow.querySelector('#aw-missing');
        if (miss && miss.style.display !== 'none' && miss.textContent) parts.push('brakuje: ' + miss.textContent.replace('Zostało jeszcze:', '').trim().slice(0, 100));
        var j = scrub(parts.join(' | '));
        if (j !== lastErr) { lastErr = j; if (j) ev('err', j); }
      }
      function payload(final) {
        var body = { v: 1, sid: sid, seq: seq++, tv: WIDGET_VERSION, dev: (window.innerWidth || 0) < 768 ? 'm' : 'd',
                     vw: window.innerWidth || 0, vh: window.innerHeight || 0, path: String(location.pathname || '').slice(0, 200),
                     consent: replay, step: maxStep, fin: final ? 1 : 0, ev: q.splice(0, q.length), snaps: snaps.splice(0, snaps.length) };
        if (replay && !cssSent) { var st = shadow.querySelector('style'); if (st) { body.css = st.textContent.slice(0, 200000); cssSent = true; } }
        return JSON.stringify(body);
      }
      function flush(final) {
        try {
          if (dead || (!q.length && !snaps.length)) return;
          if (!started && !final) return;
          var data = payload(final);
          sent += data.length;
          if (sent > 3000000) { dead = true; return; }
          if (final && navigator.sendBeacon && data.length < 60000) { navigator.sendBeacon(url, new Blob([data], { type: 'text/plain;charset=UTF-8' })); return; }
          fetch(url, { method: 'POST', body: data, headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, credentials: 'omit', keepalive: data.length < 60000 }).catch(function() {});
        } catch (eF) { dead = true; }
      }
      function checkConsent() {
        if (replay || dead) return;
        if (mode === 'on' || (mode === 'consent' && awConsent())) { replay = true; ev('zgoda'); snapshot(); }
      }
      awRec = {
        step: function() { try { var s3 = state.step; if (s3 !== lastStep) { lastStep = s3; if (s3 > maxStep) maxStep = s3; ev('st', s3); } } catch (eS) {} },
        ev: function(t, d) { try { start(); ev(t, d); } catch (eE) {} },
        api: function(u, st, ms) { try { var m = String(u).match(/\/api\/widget\/[^\/]+\/([\w-]+)/); if (m && m[1] === 'rec') return; ev('api', [m ? m[1] : '?', st, ms]); } catch (eA) {} }
      };
      shadow.addEventListener('focusin', function(e) { try { var el = e.target; start(); focusT[el.id || ''] = now(); ev('f', desc(el)); } catch (x) {} }, true);
      shadow.addEventListener('focusout', function(e) { try { var el = e.target, id = el.id || '', v = String(el.value || ''); if (el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA') return; ev('b', [desc(el), now() - (focusT[id] || now()), v.length ? 1 : 0, PII[id] ? -1 : v.length]); } catch (x) {} }, true);
      shadow.addEventListener('click', function(e) {
        try {
          start();
          var el = target(e);
          if (replay) { var r = mount.getBoundingClientRect(); ev('c', [desc(el), Math.round((e.clientX - r.left) / Math.max(1, r.width) * 1000), Math.round((e.clientY - r.top) / Math.max(1, r.height) * 1000)]); }
          else ev('c', desc(el));
        } catch (x) {}
      }, true);
      mount.addEventListener('pointermove', function(e) {
        try {
          if (!replay) return;
          var t = now(); if (t - lastM < 120) return; lastM = t;
          var r = mount.getBoundingClientRect();
          q.push([t, 'm', [Math.round((e.clientX - r.left) / Math.max(1, r.width) * 1000), Math.round((e.clientY - r.top) / Math.max(1, r.height) * 1000)]]);
        } catch (x) {}
      }, { passive: true });
      new MutationObserver(function() {
        try {
          if (replay) { clearTimeout(snapT); snapT = setTimeout(function() { try { snapshot(); } catch (x) {} }, 300); }
          clearTimeout(errT); errT = setTimeout(function() { try { checkErrors(); } catch (x) {} }, 400);
        } catch (x) {}
      }).observe(shadow, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'style', 'disabled'] });
      if (window.IntersectionObserver) {
        var io = new IntersectionObserver(function(en) { for (var i = 0; i < en.length; i++) if (en[i].isIntersecting && !seen) { seen = true; ev('v'); io.disconnect(); } }, { threshold: 0.4 });
        io.observe(mount);
      }
      setInterval(function() {
        try {
          if (replay && started) { var r = mount.getBoundingClientRect(); var vp = Math.round(r.top) + ',' + Math.round(r.height) + ',' + (window.innerHeight || 0); if (vp !== lastVp) { lastVp = vp; q.push([now(), 'vp', vp]); } }
          flush(false);
        } catch (x) {}
      }, 5000);
      document.addEventListener('visibilitychange', function() { if (document.visibilityState === 'hidden') flush(true); });
      window.addEventListener('pagehide', function() { flush(true); });
      checkConsent();
      var ci = setInterval(function() { if (replay || dead) { clearInterval(ci); return; } checkConsent(); }, 3000);
    } catch (eInit) { awRec = null; }
  })();

  render();
})();
