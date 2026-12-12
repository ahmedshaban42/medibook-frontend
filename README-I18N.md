# MediBook — عربي / English

الموقع بقى فيه لغتين: عربي (RTL) وإنجليزي. الزائر بيختار من الزرار اللي فوق (EN | ع)
والاختيار بيتحفظ في الكوكيز، فأول ما يرجع تاني بيفضل بنفس اللغة.

## الملفات الجديدة
- `src/i18n/locale.ts` — اللغة الحالية والكوكي وأسماء الـ Intl.
- `src/i18n/ar.ts` — كل النصوص العربية (مفتاحها النص الإنجليزي). أي نص مش موجود بيرجع إنجليزي، فمفيش مفتاح خام بيظهر.
- `src/i18n/translate.ts` — دالة `translate(key, vars)` مع `{name}` placeholders.
- `src/i18n/index.tsx` — `I18nProvider` و`useT()`.
- `src/components/layout/language-switcher.tsx` — زرار EN | ع.

## الملفات المعدّلة
- `src/app/layout.tsx` — بيقرا كوكي `medibook.lang`، بيحدد `<html lang dir>`، خط Cairo للعربي، و`generateMetadata` بالعربي.
- `src/app/globals.css` — قواعد RTL (مسافات، borders، أيقونات بتتقلب) وخط عربي.
- `src/lib/format.ts` — التواريخ بتتنسق بـ `ar-EG` لما اللغة عربي.
- `src/lib/api.ts` — رسائل الباك إند بتتترجم لما تكون معروفة.
- كل الصفحات والمكوّنات: النصوص بقت `t('English text')`.
- `site-header`, `app-shell`, `auth-shell` — فيهم الـ language switcher.

## ملاحظات
- مفيش متغيرات بيئة جديدة.
- المشروع بقى dynamic rendering (كل الصفحات ƒ) لأن اللغة بتتقرأ من كوكي على السيرفر. ده طبيعي ومش محتاج إعداد على Vercel.
- خط Cairo بيتحمّل وقت البناء من Google Fonts (next/font) وبيتقدم من نفس الدومين، فالـ CSP مش متأثر.
- لإضافة لغة تالتة: زوّد ملف قاموس زي `ar.ts` وسطر في `locale.ts`.
