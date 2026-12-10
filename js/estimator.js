
(function () {
  'use strict';

  var CONFIG = {
    panelM2: 0.25,
    wasteRate: 0.08,
    trimPerM: 95,
    handling: 1500,
    gst: 0.18,
    base: 750,
    areaMin: 1, areaMax: 60, areaStep: 0.5, areaDefault: 24,
    customDefault: { w: 4, h: 6 },
    tiers: [
      { id: '10', label: '10 mm', mult: 0.85, note: 'Thinner profile option' },
      { id: '20', label: '20 mm', mult: 1.00, note: 'Reference thickness' },
      { id: '30', label: '30 mm', mult: 1.30, note: 'Deeper profile option' }
    ]
  };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function inr(value) {
    var rounded = Math.round(value);
    var sign = rounded < 0 ? '−' : '';
    return sign + '₹' + Math.abs(rounded).toLocaleString('en-IN');
  }

  function rs(value) {
    var rounded = Math.round(value);
    var sign = rounded < 0 ? '-' : '';
    return sign + 'Rs. ' + Math.abs(rounded).toLocaleString('en-IN');
  }

  function todayISO() {
    return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  }

  function todayLong() {
    return new Date().toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  function fnv1a32(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h >>> 0;
  }

  function makeRef(seedState) {
    var today = todayISO();
    var seedStr = seedState.area + '|' + seedState.tier + '|' + seedState.waste + '|' +
      seedState.shape + '|' + seedState.w + 'x' + seedState.h + '|' + today;
    var h = fnv1a32(seedStr);
    var code = h.toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
    return 'BB-' + code.slice(0, 4) + '-' + code.slice(4, 6);
  }

  function makeMark(ref) {
    var h = fnv1a32(ref);
    var bits = [];
    for (var i = 0; i < 25; i += 1) {
      bits.push(((h >>> (i % 32)) & 1) === 1);
    }
    return bits;
  }

  function tierById(id) {
    for (var i = 0; i < CONFIG.tiers.length; i += 1) {
      if (CONFIG.tiers[i].id === id) { return CONFIG.tiers[i]; }
    }
    return CONFIG.tiers[1];
  }

  function areaFor(state) {
    var raw = state.shape === 'custom'
      ? state.w * state.h
      : state.sliderArea;
    return { raw: raw, area: clamp(raw, CONFIG.areaMin, CONFIG.areaMax) };
  }

  function calculate(state, tierId) {
    var tier = tierById(tierId || state.tier);
    var areaInfo = areaFor(state);
    var area = areaInfo.area;
    var perimeter = state.shape === 'custom'
      ? 2 * (state.w + state.h)
      : 4 * Math.sqrt(area);
    var price = Math.round(CONFIG.base * tier.mult);
    var gross = area * (state.waste ? (1 + CONFIG.wasteRate) : 1);
    var panels = Math.max(1, Math.ceil(gross / CONFIG.panelM2));
    var trimM = Math.round(perimeter * 10) / 10;
    var trimCost = Math.round(trimM * CONFIG.trimPerM);
    var subtotal = panels * price + trimCost + CONFIG.handling;
    var gst = Math.round(subtotal * CONFIG.gst);
    var total = Math.round((subtotal + gst) / 10) * 10;

    return {
      tier: tier,
      area: area,
      rawArea: areaInfo.raw,
      perimeter: perimeter,
      price: price,
      panels: panels,
      trimM: trimM,
      trimCost: trimCost,
      subtotal: subtotal,
      gst: gst,
      total: total
    };
  }

  var state = {
    shape: 'custom',
    w: CONFIG.customDefault.w,
    h: CONFIG.customDefault.h,
    sliderArea: CONFIG.areaDefault,
    tier: '20',
    waste: true
  };

  var ui = {};
  var current = null;
  var lastRef = '';
  var lastPanels = -1;
  var lastTotal = null;

  function cacheUI() {
    ui.shapeSquare = $('#shapeSquare');
    ui.shapeCustom = $('#shapeCustom');
    ui.customDims = $('#customDims');
    ui.widthInput = $('#widthInput');
    ui.heightInput = $('#heightInput');
    ui.areaDerived = $('#areaDerived');
    ui.perimeterDerived = $('#perimeterDerived');
    ui.areaError = $('#areaError');
    ui.areaRange = $('#areaRange');
    ui.areaNumber = $('#areaNumber');
    ui.areaHelp = $('#areaHelp');
    ui.wasteToggle = $('#wasteToggle');
    ui.tierButtons = $$('.tier-btn');
    ui.tierTotals = {
      '10': $('#tierTotal10'),
      '20': $('#tierTotal20'),
      '30': $('#tierTotal30')
    };
    ui.refMark = $('#refMark');
    ui.refId = $('#refId');
    ui.estDate = $('#estDate');
    ui.panelGrid = $('#panelGrid');
    ui.panelCountLine = $('#panelCountLine');
    ui.panelsFormula = $('#panelsFormula');
    ui.panelsValue = $('#panelsValue');
    ui.trimFormula = $('#trimFormula');
    ui.trimValue = $('#trimValue');
    ui.handlingValue = $('#handlingValue');
    ui.gstValue = $('#gstValue');
    ui.estTotal = $('#estTotal');
    ui.downloadPdf = $('#downloadPdf');
    ui.pdfStatus = $('#pdfStatus');
  }

  function setFieldValue(field, value) {
    if (field && document.activeElement !== field) {
      field.value = value;
    }
  }

  function setRangeFill(el) {
    if (!el) { return; }
    var min = parseFloat(el.min) || 0;
    var max = parseFloat(el.max) || 100;
    var pct = max > min ? ((parseFloat(el.value) - min) / (max - min)) * 100 : 0;
    el.style.setProperty('--fill', pct.toFixed(2) + '%');
  }

  function animateTotal(element, from, to) {
    if (!element) { return; }
    if (reduced || from === null || from === to) {
      element.textContent = inr(to);
      return;
    }
    var start = performance.now();
    var duration = 400;
    if (element._raf) { cancelAnimationFrame(element._raf); }
    function frame(now) {
      var p = clamp((now - start) / duration, 0, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var value = Math.round(from + (to - from) * eased);
      element.textContent = inr(value);
      if (p < 1) {
        element._raf = requestAnimationFrame(frame);
      } else {
        element._raf = 0;
        element.textContent = inr(to);
      }
    }
    element._raf = requestAnimationFrame(frame);
  }

  function renderMark(bits, force) {
    if (!ui.refMark) { return; }
    if (!force && ui.refMark.children.length === 25) {
      Array.prototype.forEach.call(ui.refMark.children, function (cell, index) {
        cell.classList.toggle('is-fill', !!bits[index]);
      });
      return;
    }
    ui.refMark.innerHTML = '';
    var fragment = document.createDocumentFragment();
    bits.forEach(function (filled, index) {
      var cell = document.createElement('span');
      cell.className = 'ref-cell' + (filled ? ' is-fill' : '');
      cell.style.setProperty('--i', String(index));
      if (reduced) {
        cell.classList.add('is-static');
      } else {
        cell.classList.add('is-in');
      }
      fragment.appendChild(cell);
    });
    ui.refMark.appendChild(fragment);
  }

  function renderBubbles(panels, force) {
    if (!ui.panelGrid) { return; }
    if (!force && panels === lastPanels) { return; }
    lastPanels = panels;
    ui.panelGrid.innerHTML = '';
    var shown = Math.min(panels, 110);
    var fragment = document.createDocumentFragment();
    for (var i = 0; i < shown; i += 1) {
      var dot = document.createElement('span');
      dot.className = 'panel-dot';
      dot.style.setProperty('--i', String(i));
      if (reduced) { dot.classList.add('is-static'); }
      fragment.appendChild(dot);
    }
    if (panels > shown) {
      var overflow = document.createElement('span');
      overflow.className = 'bubble-overflow';
      overflow.textContent = '+' + (panels - shown);
      fragment.appendChild(overflow);
    }
    ui.panelGrid.appendChild(fragment);
  }

  function render(isInitial) {
    current = calculate(state, state.tier);
    var calc = current;
    var seedState = {
      area: calc.area,
      tier: state.tier,
      waste: state.waste ? 'on' : 'off',
      shape: state.shape,
      w: state.w,
      h: state.h
    };
    var ref = makeRef(seedState);
    var mark = makeMark(ref);
    current.ref = ref;
    current.mark = mark;

    if (ui.shapeCustom) { ui.shapeCustom.checked = state.shape === 'custom'; }
    if (ui.shapeSquare) { ui.shapeSquare.checked = state.shape === 'square'; }
    if (ui.customDims) { ui.customDims.classList.toggle('is-hidden', state.shape !== 'custom'); }

    var outOfRange = state.shape === 'custom' && (calc.rawArea < CONFIG.areaMin || calc.rawArea > CONFIG.areaMax);
    if (ui.areaError) { ui.areaError.hidden = !outOfRange; }

    if (ui.areaRange) {
      ui.areaRange.disabled = state.shape === 'custom';
      ui.areaRange.value = String(state.shape === 'custom' ? calc.area : state.sliderArea);
      setRangeFill(ui.areaRange);
    }
    if (ui.areaNumber) {
      ui.areaNumber.readOnly = state.shape === 'custom';
      ui.areaNumber.setAttribute('aria-readonly', state.shape === 'custom' ? 'true' : 'false');
      setFieldValue(ui.areaNumber, calc.area.toFixed(1));
    }
    if (ui.widthInput) { setFieldValue(ui.widthInput, state.w.toFixed(1)); }
    if (ui.heightInput) { setFieldValue(ui.heightInput, state.h.toFixed(1)); }

    if (ui.areaDerived) { ui.areaDerived.textContent = (state.shape === 'custom' ? calc.rawArea : calc.area).toFixed(1) + ' m²'; }
    if (ui.perimeterDerived) { ui.perimeterDerived.textContent = calc.perimeter.toFixed(1) + ' m'; }
    if (ui.areaHelp) {
      ui.areaHelp.textContent = state.shape === 'custom'
        ? 'In custom mode the area follows width × height. Switch to square mode to move the area slider.'
        : 'Square mode: the area slider drives the estimate. Perimeter uses 4 × √area.';
    }

    if (ui.wasteToggle) { ui.wasteToggle.checked = state.waste; }

    if (ui.tierButtons) {
      ui.tierButtons.forEach(function (button) {
        var selected = button.getAttribute('data-tier') === state.tier;
        button.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });
    }

    CONFIG.tiers.forEach(function (tier) {
      var tierCalc = calculate(state, tier.id);
      var target = ui.tierTotals[tier.id];
      if (target) { target.textContent = '≈ ' + inr(tierCalc.total); }
    });

    if (ui.panelCountLine) { ui.panelCountLine.textContent = calc.panels + ' panels · 0.25 m² each'; }
    if (ui.panelsFormula) { ui.panelsFormula.textContent = calc.panels + ' × ' + inr(calc.price); }
    if (ui.panelsValue) { ui.panelsValue.textContent = inr(calc.panels * calc.price); }
    if (ui.trimFormula) { ui.trimFormula.textContent = calc.trimM.toFixed(1) + ' m × ₹95'; }
    if (ui.trimValue) { ui.trimValue.textContent = inr(calc.trimCost); }
    if (ui.handlingValue) { ui.handlingValue.textContent = inr(CONFIG.handling); }
    if (ui.gstValue) { ui.gstValue.textContent = inr(calc.gst); }

    if (ui.estDate) { ui.estDate.textContent = 'Generated ' + todayLong() + ' · Asia/Kolkata'; }

    renderBubbles(calc.panels, !!isInitial);
    renderMark(mark, !!isInitial || ref !== lastRef);
    if (ui.refId) { ui.refId.textContent = ref; }
    lastRef = ref;

    if (ui.estTotal) {
      if (isInitial) {
        ui.estTotal.textContent = inr(calc.total);
      } else {
        animateTotal(ui.estTotal, lastTotal, calc.total);
      }
    }
    lastTotal = calc.total;
  }

  function setShape(nextShape) {
    if (nextShape === state.shape) { return; }
    if (nextShape === 'square') {
      var area = areaFor(state).area;
      state.sliderArea = clamp(area, CONFIG.areaMin, CONFIG.areaMax);
    }
    state.shape = nextShape;
    render(false);
  }

  function bindEvents() {
    if (ui.shapeSquare) {
      ui.shapeSquare.addEventListener('change', function () {
        if (ui.shapeSquare.checked) { setShape('square'); }
      });
    }
    if (ui.shapeCustom) {
      ui.shapeCustom.addEventListener('change', function () {
        if (ui.shapeCustom.checked) { setShape('custom'); }
      });
    }

    function readDimensions() {
      var w = parseFloat(ui.widthInput ? ui.widthInput.value : '0');
      var h = parseFloat(ui.heightInput ? ui.heightInput.value : '0');
      if (!isFinite(w) || w < 0.5) { w = 0.5; }
      if (!isFinite(h) || h < 0.5) { h = 0.5; }
      state.w = w;
      state.h = h;
      render(false);
    }

    if (ui.widthInput) {
      ui.widthInput.addEventListener('input', readDimensions);
      ui.widthInput.addEventListener('blur', function () {
        var w = parseFloat(ui.widthInput.value);
        if (!isFinite(w) || w < 0.5) { ui.widthInput.value = '0.5'; state.w = 0.5; render(false); }
      });
    }
    if (ui.heightInput) {
      ui.heightInput.addEventListener('input', readDimensions);
      ui.heightInput.addEventListener('blur', function () {
        var h = parseFloat(ui.heightInput.value);
        if (!isFinite(h) || h < 0.5) { ui.heightInput.value = '0.5'; state.h = 0.5; render(false); }
      });
    }

    if (ui.areaRange) {
      ui.areaRange.addEventListener('input', function () {
        if (state.shape !== 'square') { return; }
        state.sliderArea = clamp(parseFloat(ui.areaRange.value) || CONFIG.areaMin, CONFIG.areaMin, CONFIG.areaMax);
        render(false);
      });
    }

    if (ui.areaNumber) {
      ui.areaNumber.addEventListener('change', function () {
        if (state.shape !== 'square') { return; }
        state.sliderArea = clamp(parseFloat(ui.areaNumber.value) || CONFIG.areaMin, CONFIG.areaMin, CONFIG.areaMax);
        render(false);
      });
    }

    if (ui.wasteToggle) {
      ui.wasteToggle.addEventListener('change', function () {
        state.waste = !!ui.wasteToggle.checked;
        render(false);
      });
    }

    if (ui.tierButtons) {
      ui.tierButtons.forEach(function (button) {
        button.addEventListener('click', function () {
          state.tier = button.getAttribute('data-tier') || '20';
          render(false);
        });
      });
    }

    if (ui.downloadPdf) {
      ui.downloadPdf.addEventListener('click', function () {
        downloadPDF();
      });
    }
  }

  function pdfLibrary() {
    return window.jspdf && window.jspdf.jsPDF ? window.jspdf.jsPDF : window.jsPDF;
  }

  function loadPdfLibrary(done) {
    var existing = document.querySelector('script[src*="jspdf.umd.min.js"]');
    var settled = false;
    if (ui.pdfStatus) { ui.pdfStatus.textContent = 'Preparing PDF...'; }
    function finish(ready) {
      if (settled) { return; }
      settled = true;
      done(ready);
    }
    function success() {
      if (pdfLibrary()) { finish(true); }
      else {
        if (ui.pdfStatus) { ui.pdfStatus.textContent = 'PDF library unavailable. Please check your connection and try again.'; }
        finish(false);
      }
    }
    function failure() {
      if (ui.pdfStatus) { ui.pdfStatus.textContent = 'PDF library unavailable. Please check your connection and try again.'; }
      finish(false);
    }
    if (existing) {
      existing.addEventListener('load', success, { once: true });
      existing.addEventListener('error', failure, { once: true });
      window.setTimeout(function () { if (!pdfLibrary()) { failure(); } }, 8000);
      return;
    }
    var script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    script.async = true;
    script.onload = success;
    script.onerror = failure;
    document.head.appendChild(script);
  }

  function downloadPDF() {
    if (!current) { render(false); }
    var JS = pdfLibrary();
    if (!JS) {
      loadPdfLibrary(function (ready) { if (ready) { downloadPDF(); } });
      return;
    }

    try {
      var calc = current;
      var doc = new JS({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      var deep = [17, 23, 15];
      var deep2 = [220, 247, 95];
      var aqua = [11, 111, 99];
      var aquaLight = [246, 242, 231];
      var lime = [220, 247, 95];
      var pale = [237, 230, 214];
      var grey = [107, 110, 102];
      var line = [219, 212, 196];
      var white = [246, 242, 231];

      function fill(color) { doc.setFillColor(color[0], color[1], color[2]); }
      function stroke(color) { doc.setDrawColor(color[0], color[1], color[2]); }
      function ink(color, size, font, style) {
        doc.setTextColor(color[0], color[1], color[2]);
        doc.setFontSize(size);
        doc.setFont(font || 'helvetica', style || 'normal');
      }

      
      fill(white);
      doc.rect(0, 0, 210, 297, 'F');

      
      doc.setFillColor(deep[0], deep[1], deep[2]);
      doc.rect(0, 0, 210, 62, 'F');
      fill(deep2);
      doc.rect(0, 0, 210, 6, 'F');

      ink(white, 22, 'helvetica', 'bold');
      doc.text('BubbleBricks', 18, 28);
      ink(aquaLight, 10, 'helvetica', 'normal');
      doc.text('ILLUSTRATIVE PILOT ESTIMATE', 18, 38);
      ink(lime, 7.5, 'helvetica', 'normal');
      doc.text('CONCEPT / PROPOSED PILOT', 18, 46);

      
      function bubble(x, y, r) {
        fill(lime);
        doc.circle(x, y, r, 'F');
        fill(white);
        doc.circle(x - r * 0.2, y - r * 0.24, r * 0.62, 'F');
        fill(lime);
        doc.circle(x - r * 0.34, y - r * 0.36, r * 0.16, 'F');
      }
      bubble(172, 20, 13);
      bubble(190, 34, 8.5);
      bubble(157, 39, 5.5);

      
      ink(grey, 9, 'helvetica', 'normal');
      doc.text('Estimate reference', 18, 75);
      ink(deep, 12, 'courier', 'bold');
      doc.text(calc.ref, 18, 84);
      ink(grey, 8, 'helvetica', 'normal');
      doc.text('Generated ' + todayLong() + ' | Asia/Kolkata', 192, 75, { align: 'right' });

      
      var y = 96;
      ink(aqua, 8.5, 'helvetica', 'bold');
      doc.text('CONFIGURATION', 18, y);
      stroke(line);
      doc.setLineWidth(0.2);
      doc.line(18, y + 2, 192, y + 2);
      y = 105;

      function row(label, value) {
        ink(grey, 8, 'helvetica', 'normal');
        doc.text(label, 18, y);
        ink(deep, 8.5, 'helvetica', 'bold');
        doc.text(value, 192, y, { align: 'right' });
        y += 7;
      }

      var shapeValue;
      if (state.shape === 'custom') {
        shapeValue = 'Custom | ' + state.w.toFixed(1) + ' x ' + state.h.toFixed(1) + ' m';
      } else {
        var side = Math.sqrt(calc.area);
        shapeValue = 'Square | ' + side.toFixed(1) + ' x ' + side.toFixed(1) + ' m equivalent';
      }
      row('Wall shape', shapeValue);

      var areaValue = calc.area.toFixed(1) + ' m2';
      if (state.shape === 'custom' && (calc.rawArea < CONFIG.areaMin || calc.rawArea > CONFIG.areaMax)) {
        areaValue += ' (clamped from ' + calc.rawArea.toFixed(1) + ' m2)';
      }
      row('Wall area', areaValue);
      row('Panel thickness', calc.tier.label + ' - ' + calc.tier.note);
      row('Panel module', '500 x 500 mm');
      row('Cutting waste', state.waste ? 'On (8%)' : 'Off');
      row('Panels required', String(calc.panels));
      row('Edge trim', calc.trimM.toFixed(1) + ' m at Rs. ' + CONFIG.trimPerM + '/m');

      ink(grey, 7, 'helvetica', 'normal');
      var perimeterNote = doc.splitTextToSize(
        'Perimeter is an estimate. Square-wall assumption unless custom dimensions are entered.',
        174
      );
      doc.text(perimeterNote, 18, y + 1);
      y += perimeterNote.length * 3.2 + 4;

      
      y = 166;
      ink(aqua, 8.5, 'helvetica', 'bold');
      doc.text('COST BREAKDOWN', 18, y);
      stroke(line);
      doc.line(18, y + 2, 192, y + 2);
      y = 174;

      function costLine(label, sub, amount) {
        ink(deep, 9, 'helvetica', 'normal');
        doc.text(label, 18, y);
        ink(deep, 9.5, 'helvetica', 'bold');
        doc.text(rs(amount), 192, y, { align: 'right' });
        ink(grey, 7, 'helvetica', 'normal');
        doc.text(sub, 18, y + 4);
        y += 12;
      }

      costLine('Panels', calc.panels + ' x Rs. ' + calc.price + ' for 500 x 500 mm modules', calc.panels * calc.price);
      costLine('Edge trim', calc.trimM.toFixed(1) + ' m x Rs. ' + CONFIG.trimPerM + ' per linear metre', calc.trimCost);
      costLine('Pilot handling and packing', 'Flat pilot handling and packing', CONFIG.handling);

      function moneyRow(label, amount) {
        ink(deep, 9, 'helvetica', 'normal');
        doc.text(label, 18, y);
        ink(deep, 9.5, 'helvetica', 'bold');
        doc.text(rs(amount), 192, y, { align: 'right' });
        y += 7;
      }
      moneyRow('Subtotal', calc.subtotal);
      moneyRow('GST 18%', calc.gst);

      fill(deep);
      doc.rect(18, y, 174, 12, 'F');
      ink(white, 9, 'helvetica', 'bold');
      doc.text('TOTAL', 22, y + 8);
      ink(lime, 12, 'courier', 'bold');
      doc.text(rs(calc.total), 188, y + 8, { align: 'right' });
      y += 12;

      
      var markX = 18;
      var markY = 245;
      ink(grey, 7, 'helvetica', 'normal');
      doc.text('ESTIMATE REFERENCE', markX, markY - 5);
      var cell = 3.4;
      var gap = 0.8;
      current.mark.forEach(function (filled, index) {
        var col = index % 5;
        var rowIndex = Math.floor(index / 5);
        var x = markX + col * (cell + gap);
        var yy = markY + rowIndex * (cell + gap);
        if (filled) {
          fill(deep);
          doc.rect(x, yy, cell, cell, 'F');
        } else {
          fill(pale);
          doc.rect(x, yy, cell, cell, 'F');
          stroke(line);
          doc.setLineWidth(0.15);
          doc.rect(x, yy, cell, cell, 'S');
        }
      });
      ink(grey, 7, 'helvetica', 'normal');
      doc.text(calc.ref, markX, markY + 5 * (cell + gap) + 4);

      
      var disclaimer = 'Illustrative pilot pricing. Not a commercial offer and not binding. No validated acoustic, fire, durability or installation performance is claimed. Dimensions, waste and perimeter are assumptions to be confirmed at sample stage.';
      ink(grey, 7.5, 'helvetica', 'normal');
      var disclaimerLines = doc.splitTextToSize(disclaimer, 87);
      doc.text(disclaimerLines, 192, 240, { align: 'right' });

      doc.save('BubbleBricks-Estimate-' + calc.ref + '.pdf');
      if (ui.pdfStatus) { ui.pdfStatus.textContent = 'Estimate PDF downloaded'; }
    } catch (error) {
      if (ui.pdfStatus) {
        ui.pdfStatus.textContent = 'PDF could not be generated in this browser.';
      }
    }
  }

  function init() {
    cacheUI();
    bindEvents();
    render(true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
