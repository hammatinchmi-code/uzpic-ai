# UZPIC AI — Supabase Auth sozlash

Saytdagi Kirish / Ro‘yxatdan o‘tish oynasi Supabase Auth bilan integratsiya qilingan. Hozircha loyiha URL va publishable/anon kalitlari kiritilmagani uchun ulanish hali faol emas.

## 1. Supabase loyihasi
1. Loyiha egasi (zarur bo‘lsa ota-ona/vasiy yordami bilan) https://supabase.com/dashboard sahifasida loyiha yaratsin.
2. Authentication → Providers → Email bo‘limida Email provider yoqilganini tekshiring.
3. Authentication → URL Configuration bo‘limida Site URL qiymatini `https://hammatinchmi-code.github.io/uzpic-ai/` qilib belgilang.
4. Redirect URLs ro‘yxatiga ham `https://hammatinchmi-code.github.io/uzpic-ai/**` qo‘shing.
5. Project Settings → API bo‘limidan Project URL va publishable/anon public key ni oling.

## 2. Saytga ulash
`index.html` faylining bosh qismida quyidagi meta teglar mavjud:
- `<meta name="uzpic-supabase-url" content="">`
- `<meta name="uzpic-supabase-anon-key" content="">`

Ularning `content` qiymatlariga mos ravishda Project URL va publishable/anon public key yoziladi. Faqat public kalit ishlatiladi. **service_role yoki secret key ni hech qachon saytga, GitHub kodiga yoki chatga joylamang.**

## 3. Ishlash tartibi
- Ro‘yxatdan o‘tish: email va parol bilan Supabase Auth hisobini yaratadi.
- Email tasdiqlash yoqilgan bo‘lsa, foydalanuvchiga tasdiqlash xati yuboriladi.
- Kirish: email va parol bilan sessiya ochadi.
- Chiqish: sessiyani tugatadi.
- Foydalanuvchi paroli brauzer kodida saqlanmaydi; autentifikatsiyani Supabase boshqaradi.

Bu integratsiya hozircha login/signup/session uchun. Profil tarixi yoki foydalanuvchi fayllarini bazada saqlash alohida jadval va RLS siyosatlarini talab qiladi.
