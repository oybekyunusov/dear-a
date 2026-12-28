// ==========================================
// "A UCHUN" — SHAXSIY SOZLAMALAR (config.js)
// Shu yerda ismlarni va matnlarni o'zgartirish mumkin.
// Qo'shimcha: saytga ?to=Ism&from=Ism ko'rinishida
// parametr qo'shsangiz ham ismlar o'zgaradi.
// Masalan: index.html?to=Aliya&from=Oybek
// ==========================================

window.DEAR_A_CONFIG = {
  // Qizning ismi bosh harfi yoki to'liq ismi
  recipientInitial: "A",
  recipientName: "", // Masalan: "Aliya". Bo'sh qoldirsangiz bosh harf (A) ishlatiladi.

  // Yuboruvchi ismi (xat imzosi)
  senderName: "Oybek",

  // Telegram username (@ belgisiz). Bo'sh bo'lsa, tugmalar telefonning
  // standart "Ulashish" oynasini ochadi yoki matnni nusxalaydi.
  senderTelegram: "",

  // Xat matni
  letterSalutation: "Azizim,",
  letterParagraphs: [
    "A, bu xatni senga yozayotib, ichimda ming xil his bor. Lekin eng kuchlisi — seni xafa qilganim uchun chuqur afsuslanish.",
    "Bahona qidirmayman va «o‘zing ham tushunishing kerak» demayman. Xato qilgan bo‘lsam — xatoyimni tan olaman. Sening xafa bo‘lishing bejiz emas, buni tushunaman va hurmat qilaman.",
    "Seni kulganda ko‘rish — mening eng sevimli manzaram. Hozir sening yuzingdagi xafalik menga og‘ir kelmoqda, chunki buni keltirib chiqargan odam o‘zim ekanman.",
    "Seni shoshirtmayman. Xafa bo‘lganingni o‘tishi uchun vaqt kerak bo‘lsa — kutaman. Tayyor bo‘lganingda esa bir choy ichib, yurakdan gaplashishimizni juda xohlayman."
  ],
  signaturePrefix: "Xatoni tan olgan, samimiy uzr so‘raydigan",

  // Flip-kartalar: "Seni sevishimning sabablari"
  reasons: [
    {
      icon: "rose",
      title: "Sening kulging",
      text: "Bir xonani darhol yoritib yuboradigan eng samimiy nur. Seni xafa ko‘rib, shu nur yetishmayotganini his qilaman."
    },
    {
      icon: "sparkle",
      title: "Sening mehring",
      text: "Kichik narsalarga qo‘yadigan mehrin, odamlarga bo‘lgan samimiy munosabating menga har kuni ilhom bo‘ladi."
    },
    {
      icon: "monogram",
      title: "A harfi",
      text: "Alifboning birinchi harfi. Va mening eng chiroyli hikoyam ham aynan shu harfdan boshlanadi."
    },
    {
      icon: "heart",
      title: "Sening o‘zing",
      text: "Gapirish uslubing, kulgandagi ko‘zlaring, kichik xususiyatlaring — bularning barchasi senga xos, barchasi aziz."
    }
  ],

  // Uzr kuponlari
  coupons: [
    {
      code: "UZR-01",
      title: "Bitta samimiy quchoq",
      text: "Qancha vaqt kerak bo‘lsa — so‘zsiz va chin dildan."
    },
    {
      code: "UZR-02",
      title: "Choy va suhbat",
      text: "Sevimli choying yoki taoming bilan, telefonlarsiz, faqat ikkimiz."
    },
    {
      code: "UZR-03",
      title: "To‘liq e’tibor",
      text: "Bir kun davomida bahonasiz tinglash va mehr bilan yoningda bo‘lish."
    }
  ]
};
