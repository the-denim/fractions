# سامانهٔ ثبت متمرکز «سفر به جنگل کسرها»

## محتویات
- `index.html`: نسخهٔ بازی با فرم مشخصات دانش‌آموز و ارسال نتیجهٔ هر بازی.
- `admin.html`: پنل ورود ایمیلی معلم، گزارش دانش‌آموزان، جزئیات پاسخ‌ها و خروجی CSV.
- `config.js`: آدرس پروژه و کلید عمومی anon/publishable.
- `supabase/schema.sql`: ساخت جدول‌ها و سیاست‌های دسترسی.
- `supabase/functions/save-result/index.ts`: تابع امن ثبت نتیجه؛ کلید service-role فقط در سمت سرور می‌ماند.

## راه‌اندازی Supabase
1. یک پروژه در Supabase بساز.
2. محتوای `supabase/schema.sql` را در SQL Editor اجرا کن.
3. خط INSERT انتهای SQL را با ایمیل واقعی معلم جایگزین و اجرا کن؛ فقط همین ایمیل مجاز به مشاهدهٔ نتایج خواهد بود.
4. در Project Settings / API، مقدار Project URL و کلید anon یا publishable را بردار و در `config.js` قرار بده. کلید service-role را هرگز در `config.js` یا GitHub قرار نده.
5. Supabase CLI را نصب و از پوشهٔ پروژه اجرا کن:
   - `supabase login`
   - `supabase link --project-ref YOUR_PROJECT_REF`
   - `supabase secrets set SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY`
   - `supabase functions deploy save-result --no-verify-jwt`
6. در Authentication / URL Configuration، آدرس GitHub Pages را به Site URL و Redirect URLs اضافه کن.
7. فایل‌های `index.html`، `admin.html` و `config.js` را در ریشهٔ مخزن Public قرار بده و GitHub Pages را روی شاخهٔ اصلی و پوشهٔ root فعال کن.
8. بازی: آدرس `.../`؛ پنل: آدرس `.../admin.html`.

## نکات مهم
- هر بار تکمیل بازی یک ردیف مستقل ذخیره می‌کند؛ تلاش‌های قبلی حذف یا بازنویسی نمی‌شوند.
- جزئیات هر مرحله و همهٔ پاسخ‌ها در ستون `stages` به‌صورت JSON ذخیره می‌شود.
- جدول نتایج برای کاربران ناشناس قابل خواندن نیست؛ فقط ایمیل‌های ثبت‌شده در `teacher_accounts` مجازند.
- ارسال عمومی نتیجه از Edge Function انجام می‌شود. برای انتشار در مقیاس مدرسه، بهتر است محدودسازی نرخ درخواست و کد دانش‌آموز یکتا نیز اضافه شود.
- فعلاً گروه‌بندی دانش‌آموزان در پنل بر اساس نام، نام خانوادگی و مدرسه است. اگر دو دانش‌آموز در یک مدرسه نام یکسان داشته باشند، برای تفکیک قطعی باید «کد دانش‌آموز» افزوده شود.
- اگر ارسال به علت قطعی اینترنت شکست بخورد، دکمهٔ «تلاش دوباره» در صفحهٔ پایان بازی ظاهر می‌شود؛ صفحه را تا ثبت موفق نبندند.
