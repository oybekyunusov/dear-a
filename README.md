# Dear A — Samimiy xat sayti 💌

**Jonli manzil:** https://oybekyunusov.github.io/dear-a/

## Nimalar bor?
- Mum muhrli konvert va ochiladigan xat
- A harfiga bag‘ishlangan monogramm va samimiy kechirim maktubi
- Lokal sintezlangan yumshoq musiqa (ovozni o‘chirish/yoqish tugmasi bor)
- Flip-kartalar, yurakni ushlab turish interaktivi, uzr kuponlari
- Uning javobi uchun 3 ta xotirjam tugma va Telegram orqali yuborish oynasi

## Ism yoki imzoni tez almashtirish
**1-usul — ssilka orqali (fayl o‘zgartirmasdan):**
```
https://oybekyunusov.github.io/dear-a/?to=Aliya&from=Oybek
```
- `to` — qizning ismi (1 harf yozsangiz o‘sha harf, to‘liq ism yozsangiz to‘liq ismi chiqadi)
- `from` — imzo (sizning ismingiz)

**2-usul — `config.js` orqali (doimiy):**
`config.js` ichidagi `recipientName`, `senderName` yoki `letterParagraphs` qiymatlarini o‘zgartiring va:
```bash
git add .
git commit -m "Matn yangilandi"
git push
```
1–2 daqiqadan keyin ssilka o‘zi yangilanadi.

## Saytni yopish yoki o‘chirish
- GitHub repo: `https://github.com/oybekyunusov/dear-a`
- Repo **Settings → Pages → Source** dan **None** tanlansa sayt o‘chadi, yoki repani butunlay o‘chirish mumkin.

## Texnik
- Sof HTML + CSS + JS (frameworksiz, build shart emas).
- Barcha shriftlar `fonts/` ichida — tashqi CDN yo‘q.
- `robots.txt` va `noindex` qo‘yilgan — qidiruv tizimlari indekslamaydi, lekin ssilka bor odam ochishi mumkin.
