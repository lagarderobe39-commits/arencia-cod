/* =========================================================
   CONFIGURATION DE LA BOUTIQUE — modifiez uniquement ce fichier
   ========================================================= */
window.STORE = {
  nom: "Auraly",
  langue: "ar",                 // "ar" (arabe, de droite à gauche) ou "fr"
  devise: "د.ل",                // symbole affiché (ou "LD")
  deviseISO: "LYD",             // code ISO pour les pixels Facebook / TikTok
  whatsapp: "218935824129",              // votre WhatsApp, format international sans + (ex: "218912345678"). Vide = bouton masqué
  couleur: "#3E4A1F",           // couleur principale (vert olive Auraly)
  marque: "أورالي • AURALY",   // petite ligne au-dessus du titre
  bandeau: ["🚚 الدفع عند الاستلام", "⏱ التوصيل 24-48 ساعة"], // bande en haut

  /* ---------- Où vont les commandes ----------
     "platform" (recommandé) : la commande est enregistrée dans VOTRE plateforme (base de données Netlify),
                  puis copiée dans la Google Sheet en sauvegarde. Rien ne se perd, même depuis Facebook.
     "sheet"    : directement vers la Google Sheet (sans plateforme). */
  backend: "sheet",
  /* Serveur de la plateforme (Google Apps Script) : commandes, admin, Nawris, Telegram, Facebook */
  apiUrl: "https://script.google.com/macros/s/AKfycbwFZrhEPfYsDLasXRNNAglHEU0nX8OuB2MAOExKISYqiXg7H3dGrZJO9wpabEy9hqa0/exec",
  capiServeur: true, // « Purchase » envoyé par le serveur à la confirmation → le navigateur envoie « Lead »
  paniersAbandonnes: true,

  /* URL /exec de votre Google Apps Script. Utilisée seulement en secours si la plateforme ne répond pas.
     (La copie normale vers la Sheet se fait côté serveur : variable SHEET_URL sur Netlify.) */
  sheetUrl: "https://script.google.com/macros/s/AKfycbxCoyNOdY5o9KiGg_DNy8tFJFSN6FbORmF8kMUSELSoAIWt10aqdywQljlBgDlvOPQ/exec",

  villeLibre: false, // false = liste déroulante (évite les villes mal écrites, qui bloquent l'envoi vers Nawris)

  produit: {
    titre: "سحر التبييض وبوستر الإشراقة من أورالي",
    sousTitre: "فيتامين C + جلوتاثيون في تركيبة كورية مركّزة، لإشراقة طبيعية وبشرة موحّدة اللون ومرطبة بعمق.",
    prixBarre: 240,
    video: "video.mp4",   // affichée en haut (laisser vide = photos)
    images: ["images/arencia-1.jpg", "images/arencia-2.jpg", "images/arencia-3.jpg"],
    affiches: ["images/arencia-1.jpg", "images/arencia-2.jpg", "images/arencia-3.jpg"], // images longues sous le formulaire
    badges: ["مكونات طبيعية", "تركيبة كورية", "نتائج ملحوظة"],          // pastilles sous le titre
    points: ["مكونات طبيعية", "نتائج سريعة", "جلوتاثيون", "فيتامين C", "تركيبة كورية", "دعم مستمر"], // grille ✓
    avantages: [
      "✨ توحيد لون البشرة وتقليل مظهر البقع والتصبغات",
      "💧 ترطيب عميق بتركيبة خفيفة تمتصها البشرة بسرعة",
      "☀️ إشراقة صحية وطبيعية بدون مبالغة",
      "🌿 مكونات طبيعية • تركيبة كورية • نتائج ملحوظة",
    ],
    description:
      "تركيبة مركّزة تجمع بين التفتيح والترطيب، لتستعيد بشرتك إشراقتها الطبيعية يوماً بعد يوم. " +
      "طريقة الاستخدام: نظّفي وجهك جيداً، ضعي بضع قطرات ووزعيها بلطف على الوجه والرقبة، واستخدميه صباحاً ومساءً.",
  },

  // Offres par quantité — la 2e est présélectionnée. prixBarre = ancien prix affiché barré
  offres: [
    { qte: 1, label: "علبة واحدة", prix: 189, prixBarre: 240, badge: "" },
    { qte: 2, label: "علبتين",    prix: 290, prixBarre: 380, badge: "🔥 الأكثر طلبا" },
    { qte: 3, label: "3 علب",     prix: 436, prixBarre: 560, badge: "💎 أفضل قيمة" },
  ],
  offreParDefaut: 1,

  orderBump: {
    enabled: true,
    checkedByDefault: true,
    label: "زيد علبة ثانية بتخفيض",
    subtitle: "أضف علبة أرينسيا إضافية بـ 101 د.ل فقط بدل 189 د.ل — توفير فوري 88 د.ل",
    price: 101,
    compareAt: 189,
    badge: "عرض حصري • وفر 88 د.ل",
    image: "images/arencia-1.jpg",
  },

  livraison: "الدفع عند الاستلام • التوصيل 24-48 ساعة لكل ليبيا • ما تخلصي حتى يوصلك المنتج",
  villes: ["طرابلس", "بنغازي", "مصراتة", "الزاوية", "البيضاء", "زليتن", "الخمس", "صبراتة", "غريان", "سرت",
           "طبرق", "درنة", "سبها", "أجدابيا", "ترهونة", "المرج", "زوارة", "بني وليد", "غدامس"],

  compteARebours: 15, // minutes
  stockRestant: 13,

  avis: [
    { nom: "مريم الفيتوري",   ville: "طرابلس",  note: 5, texte: "بعد أسبوعين لاحظت فرق واضح في الإشراقة، وبشرتي صارت أنعم وموحدة اللون." },
    { nom: "سارة الورفلي",    ville: "بنغازي",  note: 5, texte: "السيروم خفيف وما يسبب لزوجة، ونتيجته ظهرت بسرعة مع الاستخدام اليومي." },
    { nom: "خديجة المصراتي",  ville: "مصراتة",  note: 5, texte: "لون بشرتي صار موحّد أكثر، والطلب وصلني خلال يومين ودفعت عند الاستلام." },
    { nom: "فاطمة الزنتاني",  ville: "الزاوية", note: 5, texte: "أحببت ملمسه ورائحته الخفيفة، أخذت عرض العلبتين وصار جزء من روتيني اليومي." },
    { nom: "آمنة البرعصي",    ville: "البيضاء", note: 5, texte: "كنت مترددة، لكن التجربة كانت سهلة والمنتج أصلي والتغليف ممتاز." },
    { nom: "نور المبروك",     ville: "سبها",    note: 5, texte: "إشراقة طبيعية بدون مبالغة، والتوصيل كان سريع لباب البيت والدفع كاش." },
  ],

  faq: [
    { q: "كم يستغرق التوصيل؟", r: "التوصيل خلال 24 إلى 48 ساعة داخل أغلب المدن، وقد يختلف قليلاً حسب المدينة." },
    { q: "كيف أدفع؟", r: "الدفع عند الاستلام. لا تدفعي أي مبلغ حتى يصلك المنتج وتتأكدي منه." },
    { q: "هل يمكنني إرجاع المنتج؟", r: "إذا وصل المنتج بحالة غير سليمة أو مختلف عن الطلب، تواصلي معنا فوراً وسنساعدك في الحل المناسب." },
    { q: "كيف يتم تأكيد طلبي؟", r: "بعد تعبئة النموذج يظهر لكم تأكيد بأن طلبكم تم تسجيله، ثم يتصل بكم المندوب ويصلكم الطلب خلال 24 إلى 48 ساعة، والدفع عند الاستلام." },
  ],

  // Pixels publicitaires (laisser vide si non utilisé)
  facebookPixel: "917342296831476",
  tiktokPixel: "",
};
