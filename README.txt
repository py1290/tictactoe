بازی دوز - نسخه‌ی حساب کاربری + آیکون‌های جدید

۱) همه‌ی فایل‌های این پوشه رو بریز کنار فایل‌های قبلی بازی (جایگزین کن).
   فایل‌های جدید: icons.css , account.css , account.js
۲) فایل peerjs.min.js رو (از https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js) کنار index.html بذار.
۳) توی service-worker.js اسم فایل‌های جدید رو به لیست کش اضافه کن و شماره‌ی نسخه‌ی کش رو بالا ببر:
   icons.css, account.css, account.js, online.js, online.css, top-menu.css, top-menu.js, mode-cards.css, peerjs.min.js
۴) توی pages-snippets دو تکه‌ی متن آماده هست (حریم خصوصی و درباره‌ی ما، فارسی+انگلیسی).
   فایل‌های privacy.html و about.html اصلی روی سیستم من نیست؛ یا متن‌ها رو دستی توشون بذار یا اون دو فایل رو بفرست تا خودم جا بدم.
۵) اکانت پیش‌فرض «روی همین دستگاه» ذخیره میشه. برای اکانت واقعی روی سرور:
   یه پروژه‌ی Supabase بساز، Email provider رو روشن و Confirm email رو خاموش کن،
   بعد در بالای account.js مقدار SUPABASE_URL و SUPABASE_KEY (فقط کلید anon/public) رو پر کن.
   هرگز کلید service_role رو توی کد نذار.
