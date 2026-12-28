# 04-projects/DearA/HOLAT.md

## Nima qilinadi?
- Ism bosh harfi **A** bo‘lgan qiz uchun romantik kechirim (uzr so‘rash) sayti.
- U Oybekdan xafa — ohang aybni tan oluvchi, samimiy va shoshirmaydigan.
- Asosan **telefon** (Telegram ichidagi brauzer hamda iOS/Android Safari/Chrome) uchun moslashtirilgan.
- **Jonli ssilka:** https://oybekyunusov.github.io/dear-a/

## Nima tayyor? (Bajarildi)
- [x] **Bajarildi:** «A» mum muhrli konvert ochilishi va yumshoq musiqa (Web Audio API, lokal sintez — tashqi MP3 kerak emas).
- [x] **Bajarildi:** Samimiy kechirim maktubi (qog‘oz + pochta muhri uslubida, imzo: Oybek).
- [x] **Bajarildi:** «Seni sevishimning sabablari» — 4 ta interaktiv flip-karta.
- [x] **Bajarildi:** «Yurakni 3 soniya ushlab tur» interaktiv effekti.
- [x] **Bajarildi:** 3 ta «Uzr kuponi» — tanlab, Telegram yoki ulashish orqali yuborish mumkin.
- [x] **Bajarildi:** Yakuniy 3 ta javob tugmasi: «Kechirdim», «Hali biroz xafaman», «Bir narsa demoqchiman» (yurakdagi xabarni yozib yuborish bilan).
- [x] **Bajarildi:** Pastdan chiqadigan yuborish oynasi (Telegram ulashish + ulashish oynasi + matnni nusxalash) — Telegram WebView’da ham ishlaydi.
- [x] **Bajarildi:** Barcha shriftlar lokal (`fonts/` + `fonts.css`) — internet sekin bo‘lsa ham tez ochiladi, tashqi so‘rov yo‘q.
- [x] **Bajarildi:** Mobil testlar (320px, 360px, 390px, 1280px) — 63+ avtomatik tekshiruvdan o‘tdi, gorizontal siljish yo‘q, xatolar yo‘q.
- [x] **Bajarildi:** Telegram ulashish kartasi uchun `og.png` (1200x630) va `icon-180.png` tayyorlandi.

## Boshqarish (tez sozlash)
- Ismlarni URL orqali o‘zgartirish (deploy qilmasdan):
  - `https://oybekyunusov.github.io/dear-a/?to=Aliya&from=Oybek` (qiz ismining bosh harfi A bo‘lsa, to‘liq ismi chiqadi)
  - `?tg=USERNAME` qo‘shilsa, to‘g‘ridan-to‘g‘ri Telegram linki ham chiqadi.
- Doimiy matnlar: `config.js` (`recipientName`, `recipientName` to‘liq bo‘lsa salutation ham to‘liq chiqadi, `senderName`, `letterParagraphs`, `reasons`, `coupons`).

## Keyingi 1-qadam
- Foydalanuvchi `config.js` orqali qizning to‘liq ismini yoki qo‘shimcha xabar matnini yozsa, uni almashtirib `git push` qilish (GitHub Pages ~1 daqiqada yangilanadi).

[[01-daily/2026-12-28|01-daily/2026-12-28.md]]  
[[Men haqimda|08-me/Men haqimda.md]]
