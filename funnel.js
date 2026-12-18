(function () {
  "use strict";

  var S = window.STORE || {};
  var isTestMode = new URLSearchParams(window.location.search).get("testmode") === "1";

  var BASE_PRICES = { 1: 189, 2: 290, 3: 436 };
  var BUMP_CFG = S.orderBump || {
    enabled: true,
    checkedByDefault: true,
    label: "زيد علبة ثانية بتخفيض",
    price: 101,
    compareAt: 189
  };

  var $ = function (id) { return document.getElementById(id); };

  // ---------- Safe Storage (Facebook In-App Browser / Private Mode Safe) ----------
  function safeGet(store, key) {
    try { return store.getItem(key); } catch (e) { return null; }
  }
  function safeSet(store, key, val) {
    try { store.setItem(key, val); return true; } catch (e) { return false; }
  }
  function safeRemove(store, key) {
    try { store.removeItem(key); } catch (e) {}
  }

  function escHtml(str) {
    return String(str || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function readCookie(name) {
    try {
      var m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
      return m ? decodeURIComponent(m[1]) : "";
    } catch (e) {
      return "";
    }
  }

  // ---------- Session & Attribution ----------
  var sid = safeGet(localStorage, "cod_sid");
  if (!sid) {
    sid = (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : "sid-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
    safeSet(localStorage, "cod_sid", sid);
  }

  var qs = new URLSearchParams(window.location.search);
  if (qs.get("utm_source") || qs.get("fbclid") || qs.get("ttclid")) {
    safeSet(localStorage, "cod_src", JSON.stringify({
      source: qs.get("utm_source") || (qs.get("fbclid") ? "facebook" : "tiktok"),
      campaign: qs.get("utm_campaign") || "",
      ad: qs.get("utm_content") || "",
      adset: qs.get("utm_term") || "",
      placement: qs.get("utm_placement") || qs.get("placement") || ""
    }));
  }
  var attribution = { source: "direct", campaign: "", ad: "", adset: "", placement: "" };
  try {
    var savedSrc = safeGet(localStorage, "cod_src");
    if (savedSrc) attribution = Object.assign(attribution, JSON.parse(savedSrc));
  } catch (e) {}

  var fbclid = qs.get("fbclid");
  var fbcFallback = fbclid ? ("fb.1." + Date.now() + "." + fbclid) : "";

  // ---------- DOM References ----------
  var form = $("orderForm");
  var nameInput = $("nameInput");
  var phoneInput = $("phoneInput");
  var cityInput = $("cityInput");
  var bumpCheckbox = $("orderBumpCheckbox");
  var bumpCard = $("orderBumpCard");
  var qtyButtons = Array.prototype.slice.call(document.querySelectorAll(".qty-btn"));
  var hiddenProduct = $("hiddenProduct");
  var hiddenQty = $("hiddenQty");
  var hiddenTotal = $("hiddenTotal");
  var summaryBaseQty = $("summaryBaseQty");
  var summaryBasePrice = $("summaryBasePrice");
  var summaryBumpRow = $("summaryBumpRow");
  var summaryTotalItems = $("summaryTotalItems");
  var summaryTotalPrice = $("summaryTotalPrice");
  var stickyTotal = $("stickyTotal");
  var formError = $("formError");
  var submitBtn = $("submitBtn");
  var heroVideo = $("heroVideo");
  var heroFallbackImg = $("heroFallbackImg");
  var muteToggleBtn = $("muteToggleBtn");

  var selectedBaseQty = 1;
  var ordered = false;
  var abandonTimer = null;
  var lastAbandonSig = "";

  // ---------- Video Handling (Facebook IAB Safe) ----------
  if (heroVideo) {
    heroVideo.muted = true;
    var playPromise = heroVideo.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(function () {});
    }
    heroVideo.addEventListener("error", function () {
      heroVideo.classList.add("hidden");
      if (heroFallbackImg) heroFallbackImg.classList.remove("hidden");
      if (muteToggleBtn) muteToggleBtn.classList.add("hidden");
    });
  }
  if (muteToggleBtn && heroVideo) {
    muteToggleBtn.addEventListener("click", function () {
      heroVideo.muted = !heroVideo.muted;
      muteToggleBtn.textContent = heroVideo.muted ? "🔇 تشغيل الصوت" : "🔊 كتم الصوت";
      if (!heroVideo.muted) {
        heroVideo.play().catch(function () {});
      }
    });
  }

  // ---------- Populate Cities Datalist, Reviews, FAQ, Year ----------
  var citiesList = $("libyaCities");
  if (citiesList) {
    var defaultCities = ["Tripoli", "طرابلس", "بنغازي", "مصراتة", "الزاوية", "البيضاء", "زليتن", "الخمس", "صبراتة", "غريان", "سرت", "طبرق", "درنة", "سبها", "أجدابيا"];
    var mergedCities = defaultCities.concat(Array.isArray(S.villes) ? S.villes : []);
    var seenCities = {};
    var uniqueCities = [];
    mergedCities.forEach(function (c) {
      if (c && !seenCities[c]) {
        seenCities[c] = true;
        uniqueCities.push(c);
      }
    });
    citiesList.innerHTML = uniqueCities.map(function (c) {
      return '<option value="' + escHtml(c) + '"></option>';
    }).join("");
  }

  var reviewsGrid = $("reviewsGrid");
  if (reviewsGrid) {
    var reviews = Array.isArray(S.avis) && S.avis.length ? S.avis : [
      { nom: "مريم الفيتوري", ville: "طرابلس", note: 5, texte: "بعد أسبوعين لاحظت فرق واضح في الإشراقة، وبشرتي صارت أنعم." },
      { nom: "سارة الورفلي", ville: "بنغازي", note: 5, texte: "السيروم خفيف وما يسبب لزوجة، ونتيجته ظهرت بسرعة." },
      { nom: "خديجة المصراتي", ville: "مصراتة", note: 5, texte: "الطلب وصلني خلال يومين ودفعت عند الاستلام." }
    ];
    reviewsGrid.innerHTML = reviews.map(function (r) {
      var initial = (r.nom || "ع").trim().charAt(0);
      return (
        '<article class="rounded-2xl bg-white border border-navy-900/10 p-4 shadow-sm">' +
          '<div class="flex items-center justify-between gap-2 mb-2">' +
            '<div class="flex items-center gap-2.5">' +
              '<div class="w-9 h-9 rounded-full bg-navy-900 text-gold-300 font-black text-sm flex items-center justify-center shrink-0">' + escHtml(initial) + '</div>' +
              '<div>' +
                '<div class="text-sm font-black text-navy-900">' + escHtml(r.nom) + '</div>' +
                '<div class="text-xs font-bold text-navy-600/80">' + escHtml(r.ville) + ' • <span class="text-emerald-700">مشتري موثق ✓</span></div>' +
              '</div>' +
            '</div>' +
            '<div class="text-gold-500 text-sm tracking-tight" aria-label="5 من 5">★★★★★</div>' +
          '</div>' +
          '<p class="text-sm text-navy-800 leading-relaxed">"' + escHtml(r.texte) + '"</p>' +
        '</article>'
      );
    }).join("");
  }

  var faqList = $("faqList");
  if (faqList) {
    var faqs = Array.isArray(S.faq) && S.faq.length ? S.faq : [
      { q: "كم يستغرق التوصيل؟", r: "التوصيل خلال 24 إلى 48 ساعة في أغلب المدن الليبية." },
      { q: "كيف يتم الدفع؟", r: "الدفع عند الاستلام نقداً عند وصول المندوب إليك." },
      { q: "هل المنتج أصلي؟", r: "نعم، سيروم أرينسيا أصلي 100% ومختوم بختم الشركة." }
    ];
    faqList.innerHTML = faqs.map(function (item, idx) {
      return (
        '<details class="rounded-xl bg-white border border-navy-900/10 shadow-sm overflow-hidden"' + (idx === 0 ? " open" : "") + '>' +
          '<summary class="flex items-center justify-between gap-3 px-4 py-3.5 cursor-pointer text-sm sm:text-base font-extrabold text-navy-900 select-none">' +
            '<span>' + escHtml(item.q) + '</span>' +
            '<span class="faq-chevron text-gold-600 transition-transform duration-200 text-xs">▼</span>' +
          '</summary>' +
          '<div class="px-4 pb-3.5 text-sm text-navy-700 leading-relaxed border-t border-navy-900/5 pt-2.5">' + escHtml(item.r) + '</div>' +
        '</details>'
      );
    }).join("");
  }

  if ($("footerYear")) $("footerYear").textContent = String(new Date().getFullYear());
  if ($("stockBadge") && S.stockRestant) $("stockBadge").textContent = String(S.stockRestant);

  // ---------- Sticky Bar Visibility ----------
  var stickyBar = $("stickyBar");
  var checkoutSection = $("checkoutSection");
  if (stickyBar && checkoutSection && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      var inView = entries[0] && entries[0].isIntersecting;
      stickyBar.classList.toggle("translate-y-full", inView);
    }, { threshold: 0.12 }).observe(checkoutSection);
  }

  // ---------- Quantity & Order Bump Calculations ----------
  function formatUnitLabel(qty) {
    if (qty === 1) return "1 علبة";
    if (qty === 2) return "2 علب";
    return qty + " علب";
  }

  function computeTotals() {
    var basePrice = BASE_PRICES[selectedBaseQty] || 189;
    var bumpActive = !!(bumpCheckbox && bumpCheckbox.checked);
    var bumpPrice = bumpActive ? Number(BUMP_CFG.price || 101) : 0;
    var totalQty = selectedBaseQty + (bumpActive ? 1 : 0);
    var totalPrice = basePrice + bumpPrice;
    return {
      baseQty: selectedBaseQty,
      basePrice: basePrice,
      bumpActive: bumpActive,
      bumpPrice: bumpPrice,
      totalQty: totalQty,
      totalPrice: totalPrice
    };
  }

  function updateOrderUI() {
    var t = computeTotals();

    qtyButtons.forEach(function (btn) {
      var q = Number(btn.getAttribute("data-qty"));
      var active = q === selectedBaseQty;
      btn.classList.toggle("border-navy-900", active);
      btn.classList.toggle("bg-gold-50", active);
      btn.classList.toggle("border-navy-900/15", !active);
      btn.classList.toggle("bg-white", !active);
      btn.setAttribute("aria-checked", active ? "true" : "false");
    });

    if (bumpCard) {
      bumpCard.classList.toggle("border-gold-500", t.bumpActive);
      bumpCard.classList.toggle("border-navy-900/20", !t.bumpActive);
      bumpCard.classList.toggle("opacity-85", !t.bumpActive);
    }

    if (summaryBaseQty) summaryBaseQty.textContent = formatUnitLabel(t.baseQty);
    if (summaryBasePrice) summaryBasePrice.textContent = t.basePrice + " د.ل";
    if (summaryBumpRow) summaryBumpRow.classList.toggle("hidden", !t.bumpActive);
    if (summaryTotalItems) summaryTotalItems.textContent = formatUnitLabel(t.totalQty);
    if (summaryTotalPrice) summaryTotalPrice.textContent = t.totalPrice + " د.ل";
    if (stickyTotal) stickyTotal.textContent = t.totalPrice + " د.ل (" + formatUnitLabel(t.totalQty) + ")";

    if (hiddenQty) hiddenQty.value = String(t.totalQty);
    if (hiddenTotal) hiddenTotal.value = String(t.totalPrice);
  }

  qtyButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      selectedBaseQty = Number(btn.getAttribute("data-qty")) || 1;
      updateOrderUI();
      saveDraftLocal();
      scheduleAbandon();
    });
  });

  if (bumpCheckbox) {
    bumpCheckbox.checked = BUMP_CFG.checkedByDefault !== false;
    bumpCheckbox.addEventListener("change", function () {
      updateOrderUI();
      saveDraftLocal();
      scheduleAbandon();
    });
  }

  // ---------- Phone Normalization (Libya) ----------
  function normalizeLibyanPhone(raw) {
    var digits = String(raw || "").replace(/[^\d]/g, "");
    // Convert Arabic-Indic numerals if entered
    if (!digits) {
      digits = String(raw || "").replace(/[٠-٩]/g, function (d) {
        return String("٠١٢٣٤٥٦٧٨٩".indexOf(d));
      }).replace(/[^\d]/g, "");
    }
    var m = digits.match(/^(?:00218|218|0)?(9[1-6]\d{7})$/);
    if (m) return "0" + m[1];
    var fallback = digits.match(/^(?:00218|218|0)?(9\d{8})$/);
    if (fallback) return "0" + fallback[1];
    return null;
  }

  // ---------- Build Payload ----------
  function buildPayload(type, orderId) {
    var t = computeTotals();
    var rawPhone = phoneInput ? phoneInput.value.trim() : "";
    var normalizedPhone = normalizeLibyanPhone(rawPhone) || rawPhone;
    return {
      type: type,
      id: orderId || "",
      sid: sid,
      timestamp: new Date().toISOString(),
      name: nameInput ? nameInput.value.trim() : "",
      phone: normalizedPhone,
      city: cityInput ? cityInput.value.trim() : "",
      address: cityInput ? cityInput.value.trim() : "",
      product: hiddenProduct ? hiddenProduct.value : "Arencia Skincare",
      baseQty: t.baseQty,
      orderBump: t.bumpActive,
      orderBumpLabel: t.bumpActive ? (BUMP_CFG.label || "زيد علبة ثانية بتخفيض") : "",
      quantity: t.totalQty,
      price: t.totalPrice,
      total: t.totalPrice,
      currency: S.deviseISO || "LYD",
      source: attribution.source || "direct",
      campaign: attribution.campaign || "",
      ad: attribution.ad || "",
      adset: attribution.adset || "",
      placement: attribution.placement || "",
      fbp: readCookie("_fbp"),
      fbc: readCookie("_fbc") || fbcFallback,
      url: window.location.href.split("#")[0].slice(0, 300)
    };
  }

  function buildAppsScriptUrl(baseUrl, data) {
    var params = new URLSearchParams({
      type: data.type,
      id: data.id || "",
      name: data.name || "",
      phone: data.phone || "",
      city: data.city || "",
      wilaya: data.city || "",
      address: data.address || data.city || "",
      product: data.product || "Arencia Skincare",
      quantity: String(data.quantity || 1),
      price: String(data.total || 0),
      total: String(data.total || 0),
      order_bump: data.orderBump ? "yes" : "no",
      source: data.source || "direct",
      campaign: data.campaign || "",
      ad: data.ad || "",
      adset: data.adset || "",
      placement: data.placement || "",
      session: data.sid || "",
      ua: navigator.userAgent.slice(0, 300),
      fbp: data.fbp || "",
      fbc: data.fbc || "",
      url: data.url || ""
    });
    return baseUrl + (baseUrl.indexOf("?") >= 0 ? "&" : "?") + params.toString();
  }

  // ---------- Abandoned Cart (Local Draft + Remote Sheet) ----------
  function saveDraftLocal() {
    var draft = buildPayload("abandon");
    if (!draft.name && !draft.phone && !draft.city) return;
    safeSet(localStorage, "arencia_abandoned_draft", JSON.stringify(draft));
  }

  function restoreDraftLocal() {
    var raw = safeGet(localStorage, "arencia_abandoned_draft");
    if (!raw) return;
    try {
      var d = JSON.parse(raw);
      if (d.name && nameInput && !nameInput.value) nameInput.value = d.name;
      if (d.phone && phoneInput && !phoneInput.value) phoneInput.value = d.phone;
      if (d.city && cityInput && !cityInput.value) cityInput.value = d.city;
      if (d.baseQty && BASE_PRICES[d.baseQty]) selectedBaseQty = Number(d.baseQty);
      if (typeof d.orderBump === "boolean" && bumpCheckbox) bumpCheckbox.checked = d.orderBump;
    } catch (e) {}
  }

  function dispatchRemote(url, data, preferBeacon) {
    if (!url || isTestMode) return Promise.resolve();
    var target = buildAppsScriptUrl(url, data);
    if (preferBeacon && navigator.sendBeacon) {
      try {
        if (navigator.sendBeacon(target)) return Promise.resolve();
      } catch (e) {}
    }
    return fetch(target, { mode: "no-cors", keepalive: true }).catch(function () {});
  }

  function sendAbandon(immediate) {
    if (ordered || S.paniersAbandonnes === false) return;
    var d = buildPayload("abandon");
    var hasValidPhone = !!normalizeLibyanPhone(d.phone);
    var hasPartialContact = d.phone.replace(/[^\d]/g, "").length >= 8 || (d.name.length >= 2 && d.city.length >= 2);
    if (!hasValidPhone && !hasPartialContact) return;

    var sig = JSON.stringify([d.name, d.phone, d.city, d.quantity, d.total, d.orderBump]);
    if (sig === lastAbandonSig) return;
    lastAbandonSig = sig;

    // Save abandoned cart locally
    try {
      var list = JSON.parse(safeGet(localStorage, "arencia_abandoned_carts") || "[]");
      if (!Array.isArray(list)) list = [];
      var idx = list.findIndex(function (x) { return x.sid === sid; });
      if (idx >= 0) list[idx] = d; else list.push(d);
      safeSet(localStorage, "arencia_abandoned_carts", JSON.stringify(list.slice(-30)));
    } catch (e) {}

    if (hasValidPhone) {
      dispatchRemote(S.apiUrl, d, immediate === true);
      if (S.sheetUrl && S.sheetUrl !== S.apiUrl) {
        dispatchRemote(S.sheetUrl, d, immediate === true);
      }
    }
  }

  function scheduleAbandon(immediate) {
    if (ordered) return;
    clearTimeout(abandonTimer);
    if (immediate === true) {
      sendAbandon(true);
      return;
    }
    abandonTimer = setTimeout(function () { sendAbandon(false); }, 1500);
  }

  if (form) {
    form.addEventListener("input", function (e) {
      if (e.target && e.target.name === "bot-field") return;
      saveDraftLocal();
      scheduleAbandon(false);
    });
  }

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") {
      saveDraftLocal();
      scheduleAbandon(true);
    }
  });
  window.addEventListener("pagehide", function () {
    saveDraftLocal();
    scheduleAbandon(true);
  });

  // ---------- Retry Pending Sync Queue ----------
  (function flushPendingSync() {
    if (isTestMode) return;
    try {
      var pending = JSON.parse(safeGet(localStorage, "arencia_pending_sync") || "[]");
      if (!Array.isArray(pending) || !pending.length) return;
      var remaining = [];
      pending.forEach(function (item) {
        dispatchRemote(S.apiUrl, item, false).catch(function () {
          remaining.push(item);
        });
      });
      safeSet(localStorage, "arencia_pending_sync", JSON.stringify(remaining));
    } catch (e) {}
  })();

  // ---------- Meta Pixel Events ----------
  if (window.fbq) {
    window.fbq("track", "ViewContent", {
      content_name: "Arencia Skincare",
      currency: S.deviseISO || "LYD",
      value: 189
    });
  }
  var checkoutInitiated = false;
  if (form) {
    form.addEventListener("focusin", function () {
      if (checkoutInitiated) return;
      checkoutInitiated = true;
      if (window.fbq) {
        var t = computeTotals();
        window.fbq("track", "InitiateCheckout", {
          currency: S.deviseISO || "LYD",
          value: t.totalPrice,
          num_items: t.totalQty
        });
      }
    });
  }

  // ---------- Triple-Save Order Submission ----------
  function showFormError(msg) {
    if (!formError) return;
    formError.textContent = msg;
    formError.classList.remove("hidden");
  }
  function clearFormError() {
    if (!formError) return;
    formError.textContent = "";
    formError.classList.add("hidden");
  }

  function submitIframeBackup(url, data) {
    if (!url || isTestMode) return;
    try {
      var iframe = $("sheet_backup_iframe");
      if (!iframe) return;
      iframe.src = buildAppsScriptUrl(url, data);
    } catch (e) {}
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearFormError();

      if (form["bot-field"] && form["bot-field"].value) return;

      var nameVal = nameInput ? nameInput.value.trim() : "";
      var phoneRaw = phoneInput ? phoneInput.value.trim() : "";
      var cityVal = cityInput ? cityInput.value.trim() : "";
      var normalizedPhone = normalizeLibyanPhone(phoneRaw);

      if (nameVal.length < 2) {
        showFormError("يرجى كتابة الاسم الكامل بشكل صحيح.");
        if (nameInput) nameInput.focus();
        return;
      }
      if (!normalizedPhone) {
        showFormError("يرجى إدخال رقم هاتف ليبي صحيح (مثال: 0912345678).");
        if (phoneInput) phoneInput.focus();
        return;
      }
      if (cityVal.length < 2) {
        showFormError("يرجى إدخال اسم المدينة (مثال: طرابلس أو Tripoli).");
        if (cityInput) cityInput.focus();
        return;
      }

      ordered = true;
      clearTimeout(abandonTimer);
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "جاري تأكيد طلبك...";
      }

      var orderId = "LY-" + Date.now().toString(36).toUpperCase().slice(-6);
      var orderData = buildPayload("order", orderId);

      // TRIPLE-SAVE #1: LocalStorage + SessionStorage (compatible with merci.html)
      try {
        var orders = JSON.parse(safeGet(localStorage, "arencia_orders") || "[]");
        if (!Array.isArray(orders)) orders = [];
        orders.push(orderData);
        safeSet(localStorage, "arencia_orders", JSON.stringify(orders.slice(-50)));
        safeSet(localStorage, "arencia_last_order", JSON.stringify(orderData));
      } catch (err) {}

      // Keep sessionStorage format compatible with merci.html
      safeSet(sessionStorage, "cod_order", JSON.stringify({
        id: orderData.id,
        produit: orderData.product,
        quantite: orderData.quantity,
        nom: orderData.name,
        telephone: orderData.phone,
        ville: orderData.city,
        adresse: orderData.address,
        total: orderData.total,
        orderBump: orderData.orderBump,
        baseQty: orderData.baseQty
      }));
      safeRemove(localStorage, "arencia_abandoned_draft");

      // TRIPLE-SAVE #2: Primary Google Apps Script Web App
      var p1 = dispatchRemote(S.apiUrl, orderData, false);

      // TRIPLE-SAVE #3: Backup Google Sheet Apps Script Web App + Hidden Iframe
      var backupUrl = S.sheetUrl || S.apiUrl;
      var p2 = (backupUrl && backupUrl !== S.apiUrl)
        ? dispatchRemote(backupUrl, orderData, false)
        : Promise.resolve();
      submitIframeBackup(backupUrl, orderData);

      // Meta Pixel Purchase
      if (window.fbq) {
        window.fbq("track", "Purchase", {
          value: orderData.total,
          currency: orderData.currency || "LYD",
          num_items: orderData.quantity,
          content_name: "Arencia Skincare"
        }, { eventID: "purchase-" + orderData.id });
      }

      if (typeof window.gtag === "function") {
        window.gtag("event", "purchase", {
          transaction_id: orderData.id,
          value: orderData.total,
          currency: orderData.currency || "LYD"
        });
      }

      Promise.all([p1, p2]).then(function () {
        setTimeout(function () {
          window.location.href = "merci.html" + (isTestMode ? "?testmode=1" : "");
        }, 350);
      });
    });
  }

  // Initialize UI & restore draft
  restoreDraftLocal();
  updateOrderUI();
})();
