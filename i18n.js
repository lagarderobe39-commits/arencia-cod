/* Textes de l'interface (arabe / français). Le contenu produit se règle dans config.js */
window.I18N = {
  ar: {
    codPill: "💵 الدفع عند الاستلام", reviewsCount: "4.9 (1,248 تقييم)",
    expires: "⏳ ينتهي العرض خلال", stockPre: "⚠️ متبقي فقط", stockPost: "قطعة في المخزون",
    formTitle: "أكّدي طلبك الآن", formHint: "عبّي النموذج، ونتصلو بيك للتأكيد.",
    name: "الاسم الكامل", namePh: "اكتبي اسمك الكامل", phone: "رقم الهاتف", phonePh: "09X XXX XXXX",
    phoneErr: "اكتبي رقم هاتف ليبي صحيح يبدأ بـ 09 (مثال: 0912345678)",
    city: "المدينة", cityChoose: "اختر مدينتك", cityPh: "اكتبي مدينتك", address: "العنوان", addressPh: "الحي، الشارع، أقرب نقطة دالة",
    total: "المجموع عند الاستلام", cta: "أكّدي الطلب - الدفع عند الاستلام", heroCta: "اطلبي الآن - الدفع عند الاستلام", from: "من", todayOffer: "عرض اليوم", quantity: "الكمية", trust: "🔒 بدون دفع إلكتروني",
    g1: "توصيل سريع", g2: "الدفع عند الاستلام", g3: "إرجاع خلال 7 أيام",
    description: "الوصف", reviews: "آراء العملاء", faq: "الأسئلة الشائعة", rights: "جميع الحقوق محفوظة",
    sticky: "اطلبي الآن", save: "وفّري", verified: "✔ شراء موثّق", sending: "جاري الإرسال…",
    error: "حدث خطأ في الإرسال. حاول مرة أخرى أو تواصل معنا عبر واتساب.",
    waHello: "مرحباً، أنا مهتم بـ: ",
    thanksTitle: "شكراً، تم تسجيل طلبك!", thanksSub: "سيتصل بكم المندوب ويصلكم الطلب خلال 24 إلى 48 ساعة. أبقوا هاتفكم قريباً 📞",
    orderNo: "رقم الطلب", product: "المنتج", qty: "الكمية", waConfirm: "💬 أكّد طلبك بسرعة عبر واتساب", back: "→ العودة إلى المتجر",
    waConfirmMsg: "مرحباً، أؤكد طلبي:",
  },
  fr: {
    codPill: "💵 Paiement à la livraison", reviewsCount: "4.9 (1 248 avis)",
    expires: "⏳ L'offre expire dans", stockPre: "⚠️ Plus que", stockPost: "en stock",
    formTitle: "Commandez maintenant", formHint: "Remplissez le formulaire, nous vous appelons pour confirmer.",
    name: "Nom complet", namePh: "Nom et prénom", phone: "Téléphone", phonePh: "09X XXX XXXX",
    phoneErr: "Entrez un numéro libyen valide (ex : 0912345678)",
    city: "Ville", cityChoose: "Choisissez votre ville", cityPh: "Écrivez votre ville", address: "Adresse", addressPh: "Quartier, rue, repère",
    total: "Total à payer à la livraison", cta: "Confirmer — Paiement à la livraison", heroCta: "Commander — Paiement à la livraison", from: "À partir de", todayOffer: "Offre du jour", quantity: "Quantité", trust: "🔒 Aucun paiement en ligne",
    g1: "Livraison rapide", g2: "Paiement à la réception", g3: "Retour 7 jours",
    description: "Description", reviews: "Avis clients", faq: "Questions fréquentes", rights: "Tous droits réservés",
    sticky: "Commander maintenant", save: "Économisez", verified: "✔ Achat vérifié", sending: "Envoi en cours…",
    error: "Erreur d'envoi. Réessayez ou contactez-nous sur WhatsApp.",
    waHello: "Bonjour, je suis intéressé(e) par : ",
    thanksTitle: "Merci, votre commande est enregistrée !", thanksSub: "Le livreur vous appellera et votre commande arrivera sous 24 à 48 h. Gardez votre téléphone à portée 📞",
    orderNo: "N° de commande", product: "Produit", qty: "Quantité", waConfirm: "💬 Confirmer plus vite sur WhatsApp", back: "← Retour à la boutique",
    waConfirmMsg: "Bonjour, je confirme ma commande :",
  },
};
(function () {
  const lang = (window.STORE && window.STORE.langue) || "ar";
  const dict = window.I18N[lang] || window.I18N.fr;
  window.t = (k) => dict[k] ?? k;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => (el.placeholder = t(el.dataset.i18nPh)));
  });
})();
