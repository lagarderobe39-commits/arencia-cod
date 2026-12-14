(function () {
  const S = window.STORE;
  const P = S.produit;
  const $ = (id) => document.getElementById(id);
  const money = (n) => `${Number(n).toLocaleString("en-US")} ${S.devise}`;
  const barre = (o) => o.prixBarre || P.prixBarre * o.qte; // prix barré d'une offre
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  document.documentElement.style.setProperty("--c", S.couleur);
  document.title = `${P.titre} | ${S.nom}`;

  // ---------- Session & source pub (UTM) ----------
  const sid = localStorage.getItem("cod_sid") || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random());
  localStorage.setItem("cod_sid", sid);
  const qs = new URLSearchParams(location.search);
  if (qs.get("utm_source") || qs.get("fbclid") || qs.get("ttclid")) {
    localStorage.setItem("cod_src", JSON.stringify({
      source: qs.get("utm_source") || (qs.get("fbclid") ? "facebook" : "tiktok"),
      campagne: qs.get("utm_campaign") || "",
    }));
  }
  const src = JSON.parse(localStorage.getItem("cod_src") || '{"source":"direct","campagne":""}');

  // ---------- Contenu ----------
  $("topbar").innerHTML = (S.bandeau || [S.livraison]).map((x) => `<span>${esc(x)}</span>`).join("");
  $("brand").textContent = S.marque || S.nom;
  $("chips").innerHTML = (P.badges || []).map((x) => `<span>${esc(x)}</span>`).join("");
  $("points").innerHTML = (P.points || []).map((x) => `<div>${esc(x)}</div>`).join("");
  $("prixMin").textContent = money(Math.min(...S.offres.map((o) => o.prix)));
  $("footName").textContent = S.nom;
  $("year").textContent = new Date().getFullYear();
  $("titre").textContent = P.titre;
  $("sousTitre").textContent = P.sousTitre;
  $("description").textContent = P.description;
  // Affiches (images longues) affichées en pleine largeur
  $("affiches").innerHTML = (P.affiches || []).map((src) => `<img src="${esc(src)}" alt="${esc(P.titre)}" loading="lazy">`).join("");
  $("livraison").textContent = S.livraison;
  $("avantages").innerHTML = P.avantages.map((a) => `<li>${esc(a)}</li>`).join("");

  // Galerie : vidéo en premier si configurée, puis les photos
  const main = $("mainImg");
  main.alt = P.titre;
  let vid = null;
  if (P.video) {
    vid = document.createElement("video");
    Object.assign(vid, { src: P.video, autoplay: true, muted: true, loop: true, playsInline: true, controls: true });
    vid.setAttribute("playsinline", ""); vid.setAttribute("muted", "");
    if (P.images[0]) vid.poster = P.images[0];
    main.parentNode.prepend(vid);
    main.parentNode.classList.add("media-video");
    main.hidden = true;
  } else {
    main.src = P.images[0];
  }
  const thumbs = (P.video ? [{ v: 1, src: P.images[0] || "" }] : []).concat(P.images.map((src) => ({ src })));
  $("thumbs").innerHTML = thumbs.map((th, i) =>
    `<img src="${esc(th.src)}" data-v="${th.v ? 1 : ""}" class="${i ? "" : "active"}${th.v ? " vthumb" : ""}" alt="">`).join("");
  $("thumbs").addEventListener("click", (e) => {
    if (e.target.tagName !== "IMG") return;
    const isVid = !!e.target.dataset.v;
    if (vid) { vid.hidden = !isVid; isVid ? vid.play() : vid.pause(); }
    main.hidden = isVid;
    if (!isVid) main.src = e.target.src;
    document.querySelectorAll(".thumbs img").forEach((im) => im.classList.toggle("active", im === e.target));
  });

  // Ville : saisie libre (avec suggestions) ou liste déroulante
  if (S.villeLibre) {
    const inp = document.createElement("input");
    Object.assign(inp, { name: "ville", id: "ville", required: true, autocomplete: "address-level2", placeholder: t("cityPh") });
    inp.setAttribute("list", "villesList");
    const dl = document.createElement("datalist");
    dl.id = "villesList";
    dl.innerHTML = S.villes.map((v) => `<option value="${esc(v)}">`).join("");
    $("ville").replaceWith(inp, dl);
  } else {
    $("ville").innerHTML = `<option value="">${esc(t("cityChoose"))}</option>` + S.villes.map((v) => `<option>${esc(v)}</option>`).join("");
  }

  $("avis").innerHTML = S.avis.map((r) => `
    <div class="review"><div class="s">${"★".repeat(r.note)}${"☆".repeat(5 - r.note)}</div>
    <div>${esc(r.texte)}</div><div class="n">${esc(r.nom)} — ${esc(r.ville)} <small>${esc(t("verified"))}</small></div></div>`).join("");
  $("faq").innerHTML = S.faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.r)}</p></details>`).join("");

  // ---------- Offres ----------
  const form = $("orderForm");
  let current = S.offres[S.offreParDefaut] || S.offres[0];
  $("offers").innerHTML = S.offres.map((o, i) => `
    <label class="offer" data-i="${i}">
      ${o.badge ? `<span class="badge">${esc(o.badge)}</span>` : ""}
      <input type="radio" name="offre" value="${i}">
      <span class="ol">${esc(o.label)}</span>
      <s>${money(barre(o))}</s>
      <span class="op">${money(o.prix)}</span>
      <small>${esc(t("save"))} ${money(barre(o) - o.prix)}</small>
    </label>`).join("");

  function select(i) {
    current = S.offres[i];
    document.querySelectorAll(".offer").forEach((el) => {
      const on = +el.dataset.i === +i;
      el.classList.toggle("sel", on);
      el.querySelector("input").checked = on;
    });
    $("prix").textContent = money(current.prix);
    $("prixBarre").textContent = money(barre(current));
    $("economie").textContent = `-${Math.round((1 - current.prix / (barre(current))) * 100)}%`;
    $("totalTxt").textContent = money(current.prix);
    form.produit.value = P.titre;
    form.quantite.value = current.qte;
    form.total.value = current.prix;
    scheduleAbandon();
  }
  $("offers").addEventListener("change", (e) => select(e.target.value));

  // ---------- Urgence ----------
  let deadline = +sessionStorage.getItem("cod_deadline");
  if (!deadline || deadline < Date.now()) {
    deadline = Date.now() + S.compteARebours * 60000;
    sessionStorage.setItem("cod_deadline", deadline);
  }
  const tick = () => {
    const s = Math.max(0, Math.floor((deadline - Date.now()) / 1000));
    $("timer").textContent = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  };
  tick(); setInterval(tick, 1000);
  $("stock").textContent = S.stockRestant;
  $("stockBar").style.width = Math.min(100, S.stockRestant * 3) + "%";

  if (S.whatsapp) $("waBtn").href = `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(t("waHello") + P.titre)}`;
  else $("waBtn").hidden = true;
  new IntersectionObserver(([e]) => $("stickyCta").classList.toggle("hide", e.isIntersecting)).observe(form);

  // ---------- Téléphone libyen ----------
  // Accepte 0912345678, 912345678, +218912345678, 00218912345678 → renvoie 0912345678
  function normPhone(v) {
    const m = String(v).replace(/\D/g, "").match(/^(?:00218|218|0)?(9[1-6]\d{7})$/);
    return m ? "0" + m[1] : null;
  }

  // ---------- Données & envoi ----------
  const cookie = (n) => (document.cookie.match(new RegExp("(?:^|; )" + n + "=([^;]*)")) || [])[1] || "";
  const fbclid = new URLSearchParams(location.search).get("fbclid");
  const fbcFromUrl = fbclid ? `fb.1.${Date.now()}.${fbclid}` : "";
  function payload(type) {
    const d = Object.fromEntries(new FormData(form));
    return {
      type, sid,
      nom: (d.nom || "").trim(), telephone: normPhone(d.telephone) || (d.telephone || "").trim(),
      ville: d.ville || "", adresse: (d.adresse || "").trim(),
      produit: P.titre, quantite: current.qte, total: current.prix, devise: S.deviseISO,
      source: src.source, campagne: src.campagne, page: location.pathname,
      fbp: cookie("_fbp"), fbc: cookie("_fbc") || fbcFromUrl, url: location.href.split("#")[0].slice(0, 300),
    };
  }

  // Copie vers la Google Sheet en GET (format compatible avec votre ancien Apps Script)
  function sheetGet(d) {
    const URL_ = S.apiUrl && !S.apiUrl.startsWith("__") ? S.apiUrl : S.sheetUrl;
    if (!URL_) return Promise.reject(new Error("sheetUrl vide"));
    const q = new URLSearchParams({
      type: d.type, id: d.id || "", name: d.nom, phone: d.telephone, city: d.ville, wilaya: d.ville, address: d.adresse,
      product: d.produit, quantity: d.quantite, price: d.total, total: d.total, source: d.source, campaign: d.campagne || "",
      session: d.sid || "", ua: navigator.userAgent.slice(0, 300), fbp: d.fbp || "", fbc: d.fbc || "", url: d.url || "",
    });
    return fetch(URL_ + (URL_.includes("?") ? "&" : "?") + q, { mode: "no-cors" });
  }

  async function postPlatform(data) {
    const r = await fetch("/api/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data), keepalive: true });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json().catch(() => ({}));
  }

  // File d'attente : une commande qui n'a pas pu atteindre la plateforme est renvoyée à la prochaine visite
  const QKEY = "cod_queue";
  const queue = () => JSON.parse(localStorage.getItem(QKEY) || "[]");
  const setQueue = (q) => localStorage.setItem(QKEY, JSON.stringify(q));
  (async () => {
    if (S.backend !== "platform") return;
    for (const o of queue()) {
      try { await postPlatform(o); setQueue(queue().filter((x) => x.id !== o.id)); } catch (e) { break; }
    }
  })();

  async function send(data, beacon) {
    if (S.backend === "sheet") return sheetGet(data); // commandes ET paniers abandonnés → plateforme Apps Script
    if (beacon && navigator.sendBeacon) {
      navigator.sendBeacon("/api/order", new Blob([JSON.stringify(data)], { type: "application/json" }));
      return;
    }
    try {
      return await postPlatform(data);
    } catch (e) {
      if (data.type !== "order" || !S.sheetUrl) throw e;
      // Secours : la commande part dans la Sheet tout de suite, et sera ajoutée à la plateforme plus tard
      await sheetGet(data);
      setQueue(queue().concat({ ...data, sheetDone: true }));
    }
  }

  // ---------- Paniers abandonnés ----------
  // Dès qu'un numéro valide est saisi, on enregistre le panier. Si la commande est validée,
  // la Sheet le marque automatiquement « Récupéré ».
  let abandonTimer, lastSent = "", ordered = false;
  function scheduleAbandon(now) {
    if (!S.paniersAbandonnes || ordered) return;
    clearTimeout(abandonTimer);
    abandonTimer = setTimeout(() => {
      const d = payload("abandon");
      if (!normPhone(d.telephone)) return;
      const key = JSON.stringify([d.nom, d.telephone, d.ville, d.adresse, d.quantite]);
      if (key === lastSent) return;
      lastSent = key;
      send(d, now === true).catch(() => {});
    }, now === true ? 0 : 1500);
  }
  form.addEventListener("input", (e) => { if (e.target.name !== "bot-field") scheduleAbandon(); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") scheduleAbandon(true); });

  select(S.offres.indexOf(current));

  // ---------- Pixels ----------
  if (S.facebookPixel) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq("init", S.facebookPixel); fbq("track", "PageView"); fbq("track", "ViewContent");
  }
  if (S.tiktokPixel) {
    !function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.load=function(e){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=i;var o=d.createElement("script");o.async=!0;o.src=i+"?sdkid="+e+"&lib="+t;var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};ttq.load(S.tiktokPixel);ttq.page()}(window,document,"ttq");
  }
  let initiated = false;
  form.addEventListener("focusin", () => {
    if (initiated) return; initiated = true;
    if (window.fbq) fbq("track", "InitiateCheckout");
    if (window.ttq) ttq.track("InitiateCheckout");
  });

  // ---------- Validation de la commande ----------
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("formError"), btn = $("submitBtn");
    err.hidden = true;
    form.telephone.setCustomValidity(normPhone(form.telephone.value) ? "" : t("phoneErr"));
    if (!form.reportValidity()) return;
    if (form["bot-field"].value) return; // robot

    ordered = true; clearTimeout(abandonTimer);
    btn.disabled = true; btn.textContent = t("sending");
    const data = payload("order");
    data.id = "LY-" + Date.now().toString(36).toUpperCase().slice(-6);

    try {
      const res = (await send(data)) || {};
      // Pixel côté serveur actif → « Purchase » partira à la confirmation ; ici on envoie « Lead »
      if (window.fbq) {
        if (res.capi || S.capiServeur) fbq("track", "Lead", { value: current.prix, currency: S.deviseISO }, { eventID: "lead-" + data.id });
        else fbq("track", "Purchase", { value: current.prix, currency: S.deviseISO }, { eventID: "purchase-" + data.id });
      }
      if (window.ttq) ttq.track("CompletePayment", { value: current.prix, currency: S.deviseISO });
      sessionStorage.setItem("cod_order", JSON.stringify(data));
      location.href = "merci.html";
    } catch (ex) {
      ordered = false;
      err.textContent = t("error"); err.hidden = false;
      btn.disabled = false; btn.textContent = t("cta");
    }
  });
  form.telephone.addEventListener("input", () => form.telephone.setCustomValidity(""));
})();
