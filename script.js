// ============================================================
// ۰) تنظیمات قابل تغییر
// ============================================================

// ایمیل پشتیبانی: این رو با ایمیل خودت عوض کن
const SUPPORT_EMAIL = "tic.tac.toe.2027p@gmail.com";

// بعد از این تعداد حرکتِ جابجایی بدون برنده، بازی مساوی می‌شه
const MOVE_LIMIT = 40;


// ============================================================
// ۱) عناصر صفحه
// ============================================================
const buttons = document.querySelectorAll("#board button");
const restartButton = document.querySelector("#restart");
const menuButton = document.querySelector("#menu-btn");
const startX = document.querySelector("#startX");
const startO = document.querySelector("#startO");
const turnText = document.querySelector("#turn");
const winnerText = document.querySelector("#winner");
const moveInfo = document.querySelector("#move-info");

// منوها
const modeMenu = document.querySelector("#mode-menu");
const difficultyMenu = document.querySelector("#difficulty-menu");
const sideMenu = document.querySelector("#side-menu");
const startPanel = document.querySelector("#start-panel");
const modeTwoButton = document.querySelector("#modeTwo");
const modeBotButton = document.querySelector("#modeBot");
const levelButtons = document.querySelectorAll(".level-btn");
const sideButtons = document.querySelectorAll(".side-btn");

// امتیازشمار
const scoreboard = document.querySelector("#scoreboard");
const labelX = document.querySelector("#label-x");
const labelO = document.querySelector("#label-o");
const scoreXEl = document.querySelector("#score-x");
const scoreOEl = document.querySelector("#score-o");
const scoreDrawEl = document.querySelector("#score-draw");

// دکمه‌های بالای صفحه
const themeToggle = document.querySelector("#theme-toggle");
const soundToggle = document.querySelector("#sound-toggle");
const langToggle = document.querySelector("#lang-toggle");
const supportButton = document.querySelector("#support-button");
const helpButton = document.querySelector("#help-button");

// پنجره‌ها
const rulesOverlay = document.querySelector("#rules-overlay");
const rulesClose = document.querySelector("#rules-close");
const supportOverlay = document.querySelector("#support-overlay");
const supportClose = document.querySelector("#support-close");
const supportLink = document.querySelector("#support-link");
const copyEmailButton = document.querySelector("#copy-email");


// ============================================================
// ۲) ترجمه‌ها (فارسی / انگلیسی)
// ============================================================
const translations = {
    fa: {
        title: "بازی دوز",
        modeQuestion: "چطوری می‌خوای بازی کنی؟",
        modeTwo: "دو نفره",
        tagline: "بازی دوز · ساده، جذاب، بی‌پایان!",
        modeTwoT: "بازی دونفره",
        modeTwoS: "با دوستت روی همین دستگاه بازی کن",
        modeBotT: "بازی با بات",
        modeBotS: "با هوش مصنوعی رقابت کن",
        modeBot: "تک نفره (با بات)",
        levelQuestion: "سطح بات رو انتخاب کن:",
        easy: "آسون",
        medium: "متوسط",
        hard: "سخت",
        sideQuestion: "با کدوم مهره بازی می‌کنی؟",
        draw: "مساوی",
        startTitle: "دست اول کی شروع کنه؟",
        restart: "بازی جدید",
        menu: "منوی اصلی",
        turn: "نوبت:",
        botSuffix: " (بات)",
        youSuffix: " (شما)",
        you: "تو",
        bot: "بات",
        moveInfo: "حرکت جابجایی: {n} از {limit}",
        phasePlace: "فاز چیدن — مهره‌ی {n} از ۳ را روی یک خانه‌ی خالی بگذار", phaseMove: "فاز جابجایی ({n} از {limit}) — یکی از مهره‌هایت را انتخاب کن", phasePick: "حالا خانه‌ی خالی مقصد را انتخاب کن", phaseWait: "نوبت حریف است…",
        winTwo: "{p} برنده شد!",
        winYou: "تو برنده شدی!",
        winBot: "بات برنده شد!",
        winDraw: "مساوی شد!",
        gemsWord: "الماس", skinsTitle: "اسکین‌ها", skinsBalance: "الماس تو", skinOwned: "باز شده", skinEquipped: "مجهز شده", skinEquip: "تجهیز", skinBuy: "خرید",
        skinNeed: "الماس کافی نداری؛ با بردن بازی الماس بگیر", skinHint: "با هر برد ۱ الماس می‌گیری و با الماس اسکین می‌خری.",
        skinN_neon: "نئونی", skinN_barq: "برق", skinN_ice: "یخی", skinN_fire: "آتشین", skinN_violet: "بنفش", skinN_jade: "زمردی", skinN_rose: "صورتی", skinN_yalda: "انار نئون", skinN_xmas: "کریسمس", skinLimited: "موقت",
        tutTitle: "آموزش سریع",
        tutSub1: "با سه مرحله ساده بازی را یاد بگیرید", tutSub2: "نکته‌های تکمیلی بازی", tutSub3: "بازی آنلاین و حساب کاربری",
        tutS1T: "سه مهره خود را قرار دهید", tutS1D: "سه مهره‌تان را روی خانه‌های دلخواه صفحه قرار دهید.",
        tutS2T: "سپس آن‌ها را جابه‌جا کنید", tutS2D: "در نوبت‌های بعدی، مهره‌های خود را به خانه‌های خالی حرکت دهید.",
        tutS3T: "سه در یک خط بسازید و برنده شوید", tutS3D: "سه مهره خود را در یک سطر، ستون یا قطر قرار دهید تا برنده بازی شوید.",
        tutS4T: "مساوی", tutS5T: "چه کسی شروع می‌کند؟", tutS6T: "بازی آنلاین", tutS7T: "حساب کاربری",
        tutNext: "بعدی", tutPageOf: "{n} از {m}",
        winOvLabel: "بازی tic-tac-toe", winCong: "تبریک!", winWon: "بردی", winOops: "افسوس!", winLost: "باختی", winDrawT: "مساوی!", winDrawS: "تساوی",
        winAgain: "بازی دوباره", winRated: "امتیاز بروزرسانی شد", winYouSide: "شما",
        winFootWin: "عالی بازی کردی!", winFootLose: "دفعه‌ی بعد می‌بری!", winFootDraw: "بازی خوبی بود!", winTwoSub: "{p} برد",
        rulesTitle: "راهنمای بازی",
        rules1: "هر بازیکن ۳ مهره داره. اول به نوبت مهره‌هاتون رو روی خونه‌های خالی بذارید.",
        rules2: "بعد از اینکه هر دو نفر ۳ مهره گذاشتید، جابجایی شروع می‌شه: روی یکی از مهره‌های خودت کلیک کن، بعد روی هر خونه‌ی خالی.",
        rules3: "هر کس ۳ مهره‌اش رو توی یه خط (افقی، عمودی یا مورب) بچینه، برنده‌ست.",
        rules4: "اگه بعد از {limit} حرکت جابجایی کسی نبرده باشه، بازی مساوی می‌شه.",
        rules5: "فقط دست اول انتخاب می‌کنی کی شروع کنه؛ از دست بعد، بازنده‌ی دست قبل شروع می‌کنه (اگه مساوی شد، شروع‌کننده عوض می‌شه).",
        rules6: "بازی آنلاین: یه اتاق بساز و کدش رو برای دوستت بفرست، یا «حریف تصادفی» رو بزن. توی بازی آنلاین مهره‌ها و نوبت‌ها برای هر دو نفر یکسانه.",
        rules7: "با ساخت حساب (نام کاربری و رمز)، اسم و آواتارت به حریف نشون داده میشه و برد و باخت‌هات ذخیره میشه. بدون حساب هم می‌تونی بازی کنی.",
        gotIt: "فهمیدم",
        supportTitle: "پشتیبانی",
        supportText: "اگه مشکلی دیدی یا پیشنهادی داری، به این ایمیل پیام بده:",
        supportSubject: "پشتیبانی بازی دوز",
        copyEmail: "کپی ایمیل",
        copied: "کپی شد",
        close: "بستن",
        tipTheme: "تغییر تم",
        tipSound: "صدا",
        tipLang: "تغییر زبان",
        tipSupport: "پشتیبانی",
        tipHelp: "راهنما",
        footerAbout: "درباره‌ی ما",
        footerPrivacy: "حریم خصوصی",
                donate: "حمایت مالی از بازی",
        // --- رتبه‌بندی، دوستان، چت ---
        menuLb: "رتبه‌بندی",
        menuFriends: "دوستان",
        lbTitle: "رتبه‌بندی برترین‌ها",
        lbSub: "امتیاز فقط از بازی‌های آنلاین با کاربران دیگه حساب میشه.",
        lbLoading: "در حال بارگذاری…",
        lbEmpty: "هنوز کسی توی جدول نیست. اولین نفر باش!",
        lbError: "جدول بارگذاری نشد. اینترنتت رو چک کن.",
        lbNeedServer: "رتبه‌بندی فقط وقتی کار می‌کنه که بازی به سرور وصل باشه.",
        lbOffline: "اینترنت وصل نیست. وصل شو و دوباره امتحان کن.",
        lbYou: "رتبه‌ی تو: {r}",
        lbNoGames: "با یه بازی آنلاین وارد جدول بشو.",
        lbRating: "امتیاز",
        frTitle: "دوستان",
        frNeedLogin: "برای داشتن دوست، اول وارد حسابت بشو.",
        frNeedServer: "دوستان فقط وقتی کار می‌کنه که بازی به سرور وصل باشه.",
        frAddPh: "نام کاربری دوستت",
        frAddBtn: "درخواست دوستی",
        frIncoming: "درخواست‌های دریافتی",
        frOutgoing: "در انتظار پاسخ",
        frList: "دوستان من",
        frEmpty: "هنوز دوستی نداری. نام کاربری یکی رو بالا وارد کن.",
        frAccept: "قبول",
        frDecline: "رد",
        frCancel: "لغو",
        frRemove: "حذف",
        frInvite: "دعوت به بازی",
        frOnline: "آنلاین",
        frOffline: "آفلاین",
        frConnecting: "در حال اتصال به سرور…",
        frErrNouser: "کاربری با این نام پیدا نشد.",
        frErrSelf: "این خودتی!",
        frErrAlready: "شما قبلاً دوست هستید.",
        frErrSent: "درخواست دوستی فرستاده شد.",
        frErrLimit: "به سقف تعداد دوست یا درخواست رسیدی.",
        frErrCapped: "امروز با این حریف به سقف بازی‌های رتبه‌دار رسیدید.",
        frInviteSent: "دعوت برای {p} فرستاده شد؛ منتظر بمون.",
        frInviteOffline: "{p} الان آنلاین نیست.",
        frInviteDeclined: "{p} دعوت رو قبول نکرد.",
        frInviteBusy: "{p} الان وسط بازیه.",
        frInviteTitle: "{p} تو رو به بازی دعوت کرده",
        frJoin: "ورود به بازی",
        ratingDelta: "امتیاز: {d}",
        forfeitWin: "حریفت از بازی رفت؛ برنده شدی! امتیاز: {d}",
        forfeitLoss: "چون وسط بازی رفتی، باخت ثبت شد. امتیاز: {d}",
        chatNeedAccount: "برای چت کردن باید حساب بسازی",
        chatOppGuest: "حریفت مهمانه؛ چت فقط بین کاربرهای عضو فعاله",
        oppBtn: "پروفایل حریف",
        oppTitle: "پروفایل حریف",
        oppNeedLogin: "برای دیدن پروفایل حریف، دوست شدن و گزارش دادن باید وارد حساب خودت بشی.",
        oppGuest: "حریفت مهمانه و حساب نداره، برای همین پروفایلی نداره. اگه اذیتت می‌کنه می‌تونی چتش رو بی‌صدا کنی.",
        oppChecking: "در حال تأیید هویت حریف…",
        oppFail: "هویت این حریف تأیید نشد. ممکنه هنوز آماده نباشه یا اسمش واقعی نباشه.",
        oppRetry: "تلاش دوباره",
        oppVerified: "تأییدشده",
        oppAdd: "افزودن دوست",
        oppSent: "درخواست دوستی فرستاده شد",
        oppFriend: "دوست شماست",
        oppAccept: "قبول درخواست دوستی",
        oppReport: "گزارش",
        oppMute: "بی‌صدا کردن چت",
        repTitle: "گزارش این کاربر",
        lbGame: "دوز", lbHead: "رتبه‌بندی",
        lbT1: "قهرمان دوز", lbT2: "بازیکن برتر", lbT3: "سخت‌کوش",
        lbPts: "امتیاز", lbWinRate: "نرخ برد", lbNext: "تا رتبه بهتر", lbYourPts: "امتیاز تو",
        lbNote: "رتبه‌بندی بعد از هر بازی آنلاین به‌روز می‌شود.",
        accPhotoUp: "عکس خودت", accPhotoDel: "حذف عکس",
        accPhotoErr: "عکس قابل استفاده نبود", accPhotoWait: "عکس ذخیره شد؛ بعد از ۳ بازی برای بقیه نمایش داده می‌شه", accPhotoBad: "این عکس قابل قبول نیست؛ عکس دیگه‌ای انتخاب کن", accPhotoLock: "فعلاً امکان تغییر عکس نداری؛ چند روز بعد دوباره امتحان کن", accPhotoLimit: "عکس را پشت‌سرهم عوض نکن؛ {s} دیگر دوباره امتحان کن", accErrWait: "ورود موقتاً قفل شده.", accWait: "{s} ثانیه صبر کن و دوباره امتحان کن.", frErrRate: "درخواست دوستی را پشت‌سرهم نفرست؛ چند ثانیه صبر کن", accPhotoRate: "چند لحظه بعد دوباره امتحان کن",
        repPhoto: "عکس پروفایل",
        repWhy: "دلیل گزارش چیه؟",
        repChat: "چت یا استیکر نامناسب",
        repName: "اسم نامناسب",
        repCheat: "تقلب یا اذیت کردن",
        repOther: "مورد دیگه",
        repBack: "برگشت",
        repDone: "گزارشت ثبت شد و بررسی میشه. ممنون که کمک می‌کنی بازی تمیز بمونه.",
        repDup: "این کاربر رو همین امروز قبلاً گزارش کرده بودی.",
        repRate: "امروز بیشتر از این نمی‌تونی گزارش بدی.",
        repFail: "گزارش ثبت نشد. دوباره امتحان کن.",
        noticeTitle: "پیام مدیریت",
        noticeAuto: "چند نفر از رفتار تو توی بازی شکایت کردن. لطفاً مودبانه چت کن و اسم مناسب داشته باش. تکرار این موضوع ممکنه باعث مسدود شدن حساب بشه.",
        noticeOk: "متوجه شدم",
        accErrBadName: "این اسم مناسب نیست. یه اسم دیگه انتخاب کن.",
        accErrBanned: "این حساب مسدود شده.",
        accBannedUntil: "تا {d}.",
        accBannedPerm: "برای همیشه.",
        accBannedWhy: "دلیل: {w}",
        chatBtn: "چت و استیکر",
        chatPh: "یه پیام کوتاه…",
        chatSend: "ارسال",
        chatMute: "بی‌صدا کردن چت حریف",
        chatUnmute: "فعال کردن چت حریف",
        chatMuted: "چت حریف بی‌صداست",
        chatQ0: "سلام!",
        chatQ1: "موفق باشی",
        chatQ2: "حرکت خوبی بود",
        chatQ3: "یه دست دیگه؟",
        chatQ4: "خوب بازی کردی",
        chatQ5: "یه لحظه صبر کن",
        accDelete: "حذف حساب",
        accDeletePrompt: "برای حذف دائمی حساب، رمز عبورت رو وارد کن:",
        accDeleteFail: "رمز اشتباهه یا حذف انجام نشد.",
        accRating: "امتیاز",
        accRank: "رتبه",
        // --- تشویق به ساخت حساب ---
        nudgeTitle: "حساب بساز، بیشتر لذت ببر",
        nudgeF1: "آمار و بردهات ذخیره بشه",
        nudgeF2: "وارد جدول رتبه‌بندی بشی",
        nudgeF3: "دوست اضافه کنی و دعوتشون کنی",
        nudgeF4: "حین بازی استیکر و چت بفرستی",
        nudgeCta: "ساخت حساب رایگان",
        nudgeLater: "بعداً",
        nudgeSheetTitle: "نتیجه‌ی بازی‌هات ذخیره نمیشه",
        nudgeSheetText: "با یه حساب رایگان (فقط نام کاربری و رمز) آمارت ذخیره میشه و می‌تونی توی رتبه‌بندی بدرخشی.",
        lbGuestHint: "برای دیده شدن توی جدول، حساب بساز.",
        // --- حساب کاربری ---
        accGuestName: "مهمان",
        accGuestSub: "ورود یا ساخت حساب",
        accTitle: "حساب کاربری",
        accLogin: "ورود",
        accSignup: "ساخت حساب",
        accUsername: "نام کاربری",
        accPassword: "رمز عبور",
        accUsernamePh: "مثلاً ali_2026",
        accPasswordPh: "حداقل ۶ حرف",
        accGuest: "ادامه به‌عنوان مهمان",
        accHintLocal: "حساب‌ها الان فقط روی همین دستگاه ذخیره میشن.",
        accHintServer: "اگه رمزت رو فراموش کنی راه بازیابی نداره؛ ایمیل ازت نمی‌گیریم. حساب از هر دستگاهی قابل ورود است.",
        accWorking: "لطفاً صبر کن…",
        accErrUser: "نام کاربری باید ۳ تا ۱۶ حرف انگلیسی، عدد یا _ باشه.",
        accErrPass: "رمز عبور باید حداقل ۶ حرف باشه.",
        accErrPassEmpty: "رمز عبور رو وارد کن.",
        accErrTaken: "این نام کاربری قبلاً گرفته شده.",
        accErrBad: "نام کاربری یا رمز اشتباهه.",
        accErrNetwork: "به سرور وصل نشدیم. اینترنتت رو چک کن (ممکنه با VPN درست بشه).",
        accErrServer: "مشکلی توی سرور پیش اومد. چند لحظه دیگه دوباره امتحان کن.",
        accErrRate: "تلاش‌های زیاد. چند دقیقه صبر کن و دوباره امتحان کن.",
        accErrConfirm: "تنظیم سرور درست نیست (تأیید ایمیل باید خاموش باشه).",
        accErrEmail: "سرور این نام کاربری رو قبول نکرد (تنظیم دامنه‌ی ایمیل رو چک کن).",
        accErrCrypto: "این مرورگر از ساخت حساب پشتیبانی نمی‌کنه.",
        accWelcome: "خوش اومدی",
        accWins: "برد",
        accLosses: "باخت",
        accDraws: "مساوی",
        accAvatar: "آواتار",
        accLogout: "خروج از حساب",
        accOnDevice: "فقط روی این دستگاه",
        accOnServer: "حساب آنلاین",
        accStatsSub: "{w} برد · {l} باخت",
        accClose: "بستن",
        // --- بازی آنلاین ---
        modeOnlineT: "بازی آنلاین",
        modeOnlineS: "با یه نفر از راه دور بازی کن",
        opponent: "حریف",
        oppSuffix: " (حریف)",
        winOpp: "{p} برنده شد!",
        onlineTitle: "بازی آنلاین",
        olcCreateT: "ساخت اتاق", olcCreateD: "اتاق بسازید و دوستانتان را دعوت کنید",
        olcJoinT: "ورود با کد", olcJoinD: "با کد اتاق وارد شوید و بازی کنید",
        olcRandT: "حریف تصادفی", olcRandD: "با یک بازیکن تصادفی مسابقه دهید",
        olcContinue: "ادامه", olcStart: "شروع جستجو", olcYourCode: "کد اتاق شما", olcCopiedNote: "لینک کپی شد!",
        olcTabOnline: "آنلاین", olcTabLb: "رتبه‌بندی", olcTabSet: "تنظیمات",
        onlineCreate: "ساخت اتاق و دعوت دوست",
        onlineJoin: "ورود",
        onlineCodePh: "کد اتاق",
        onlineRandom: "پیدا کردن حریف تصادفی",
        onlineBack: "بازگشت",
        onlineCancel: "انصراف",
        onlineRoomCode: "کد اتاق",
        onlineCopyLink: "کپی لینک دعوت",
        onlineCopied: "لینک کپی شد",
        onlineLoading: "در حال آماده‌سازی…",
        onlineWaitingFriend: "منتظر ورود دوستت هستیم… کد یا لینک رو براش بفرست.",
        onlineJoining: "در حال اتصال به اتاق…",
        onlineSearching: "در حال جستجوی حریف…",
        onlineErrCode: "کد اتاق باید ۵ حرف یا عدد باشه.",
        onlineErrNotFound: "اتاقی با این کد پیدا نشد. کد رو دوباره چک کن.",
        onlineErrFull: "این اتاق پره (حریف داره).",
        onlineErrServer: "به سرور آنلاین وصل نشدیم. اینترنتت رو چک کن (ممکنه با VPN درست بشه).",
        onlineErrLib: "فایل بازی آنلاین بارگذاری نشد. اینترنتت رو چک کن.",
        onlineErrTimeout: "اتصال برقرار نشد. اینترنت هر دو نفر رو چک کن و دوباره امتحان کن.",
        onlineErrLobby: "الان حریفی پیدا نشد. چند لحظه دیگه دوباره امتحان کن، یا با کد اتاق بازی کن.",
        onlineErrDesync: "یه پیام نامعتبر از حریف اومد. بازی رو دوباره شروع کنید.",
        onlineYouAre: "تو {p} هستی",
        onlineWaitRematch: "منتظر حریف برای بازی جدید…",
        onlineOppRematch: "حریف بازی جدید می‌خواد. دکمه‌ی «بازی جدید» رو بزن.",
        onlineOppLeft: "حریف از بازی رفت. برای شروع دوباره، به منوی اصلی برگرد.",
        onlineLost: "ارتباط با حریف قطع شد. برای شروع دوباره، به منوی اصلی برگرد.",
    },
    en: {
        title: "Tic-Tac-Toe",
        modeQuestion: "How do you want to play?",
        modeTwo: "Two players",
        tagline: "Tic-Tac-Toe · Simple, addictive, endless!",
        modeTwoT: "Two players",
        modeTwoS: "Play locally with a friend",
        modeBotT: "Play vs bot",
        modeBotS: "Challenge the AI opponent",
        modeBot: "Single player (vs bot)",
        levelQuestion: "Choose the bot level:",
        easy: "Easy",
        medium: "Medium",
        hard: "Hard",
        sideQuestion: "Which piece do you want to play?",
        draw: "Draw",
        startTitle: "Who starts the first game?",
        restart: "New game",
        menu: "Main menu",
        turn: "Turn:",
        botSuffix: " (Bot)",
        youSuffix: " (You)",
        you: "You",
        bot: "Bot",
        moveInfo: "Move phase: {n} of {limit}",
        phasePlace: "Placing phase — put piece {n} of 3 on an empty cell", phaseMove: "Moving phase ({n} of {limit}) — pick one of your pieces", phasePick: "Now pick an empty cell to move to", phaseWait: "Opponent's turn…",
        winTwo: "{p} wins!",
        winYou: "You win!",
        winBot: "Bot wins!",
        winDraw: "It's a draw!",
        gemsWord: "gems", skinsTitle: "Skins", skinsBalance: "Your gems", skinOwned: "Owned", skinEquipped: "Equipped", skinEquip: "Equip", skinBuy: "Buy",
        skinNeed: "Not enough gems; win games to earn more", skinHint: "Earn 1 gem for every win and spend them on skins.",
        skinN_neon: "Neon", skinN_barq: "Lightning", skinN_ice: "Ice", skinN_fire: "Fire", skinN_violet: "Violet", skinN_jade: "Jade", skinN_rose: "Rose", skinN_yalda: "Neon Pomegranate", skinN_xmas: "Christmas", skinLimited: "Limited",
        tutTitle: "Quick tutorial",
        tutSub1: "Learn the game in three simple steps", tutSub2: "A few more tips", tutSub3: "Online play and accounts",
        tutS1T: "Place your three pieces", tutS1D: "Put your three pieces on any cells of the board.",
        tutS2T: "Then move them", tutS2D: "On later turns, move your pieces to empty cells.",
        tutS3T: "Make three in a row and win", tutS3D: "Line up your three pieces in a row, column or diagonal to win.",
        tutS4T: "Draw", tutS5T: "Who starts?", tutS6T: "Online play", tutS7T: "Account",
        tutNext: "Next", tutPageOf: "{n} of {m}",
        winOvLabel: "tic-tac-toe", winCong: "Congrats!", winWon: "You won", winOops: "Oh no!", winLost: "You lost", winDrawT: "Draw!", winDrawS: "It's a tie",
        winAgain: "Play again", winRated: "Rating updated", winYouSide: "You",
        winFootWin: "Great game!", winFootLose: "Next time!", winFootDraw: "Good game!", winTwoSub: "{p} wins",
        rulesTitle: "How to play",
        rules1: "Each player has 3 pieces. Take turns placing them on empty cells.",
        rules2: "Once both players have placed 3 pieces, the move phase begins: click one of your pieces, then click any empty cell.",
        rules3: "Whoever gets their 3 pieces in a line (horizontal, vertical or diagonal) wins.",
        rules4: "If nobody wins after {limit} moves in the move phase, the game is a draw.",
        rules5: "You only choose who starts the first game; after that, the loser of the previous game starts (after a draw, the starter switches).",
        rules6: "Online play: create a room and send its code to a friend, or press “Random opponent”. Pieces and turns are the same for both players.",
        rules7: "With an account (username and password) your name and avatar are shown to your opponent and your wins and losses are saved. You can also play without one.",
        gotIt: "Got it",
        supportTitle: "Support",
        supportText: "Found a bug or have a suggestion? Send me an email:",
        supportSubject: "Tic-Tac-Toe support",
        copyEmail: "Copy email",
        copied: "Copied",
        close: "Close",
        tipTheme: "Change theme",
        tipSound: "Sound",
        tipLang: "Change language",
        tipSupport: "Support",
        tipHelp: "Help",
        footerAbout: "About",
        footerPrivacy: "Privacy Policy",
                donate: "Support the game",
        // --- ranking, friends, chat ---
        menuLb: "Leaderboard",
        menuFriends: "Friends",
        lbTitle: "Leaderboard",
        lbSub: "Points only come from online games against other users.",
        lbLoading: "Loading…",
        lbEmpty: "Nobody is on the board yet. Be the first!",
        lbError: "Could not load the board. Check your internet.",
        lbNeedServer: "The leaderboard only works when the game is connected to its server.",
        lbOffline: "No internet connection. Connect and try again.",
        lbYou: "Your rank: {r}",
        lbNoGames: "Play an online game to enter the board.",
        lbRating: "Rating",
        frTitle: "Friends",
        frNeedLogin: "Log in to your account to have friends.",
        frNeedServer: "Friends only work when the game is connected to its server.",
        frAddPh: "Your friend's username",
        frAddBtn: "Send request",
        frIncoming: "Requests for you",
        frOutgoing: "Waiting for a reply",
        frList: "My friends",
        frEmpty: "No friends yet. Type someone's username above.",
        frAccept: "Accept",
        frDecline: "Decline",
        frCancel: "Cancel",
        frRemove: "Remove",
        frInvite: "Invite to play",
        frOnline: "Online",
        frOffline: "Offline",
        frConnecting: "Connecting to the server…",
        frErrNouser: "No user with this name.",
        frErrSelf: "That's you!",
        frErrAlready: "You are already friends.",
        frErrSent: "Friend request sent.",
        frErrLimit: "You reached the friends/requests limit.",
        frErrCapped: "You reached today's rated-game limit with this opponent.",
        frInviteSent: "Invite sent to {p}; please wait.",
        frInviteOffline: "{p} is not online right now.",
        frInviteDeclined: "{p} declined the invite.",
        frInviteBusy: "{p} is in the middle of a game.",
        frInviteTitle: "{p} invited you to play",
        frJoin: "Join game",
        ratingDelta: "Rating: {d}",
        forfeitWin: "Your opponent left the game. You win! Rating: {d}",
        forfeitLoss: "You left mid-game, so it counts as a loss. Rating: {d}",
        chatNeedAccount: "Create an account to chat",
        chatOppGuest: "Your opponent is a guest; chat is for registered players only",
        oppBtn: "Opponent profile",
        oppTitle: "Opponent profile",
        oppNeedLogin: "Sign in to see your opponent's profile, add them as a friend or report them.",
        oppGuest: "Your opponent is a guest without an account, so there is no profile. You can mute their chat if they bother you.",
        oppChecking: "Verifying your opponent…",
        oppFail: "Could not verify this opponent. They may not be ready yet, or the name may not be real.",
        oppRetry: "Try again",
        oppVerified: "Verified",
        oppAdd: "Add friend",
        oppSent: "Friend request sent",
        oppFriend: "Your friend",
        oppAccept: "Accept friend request",
        oppReport: "Report",
        oppMute: "Mute chat",
        repTitle: "Report this player",
        lbGame: "Tic-Tac-Toe", lbHead: "Leaderboard",
        lbT1: "Champion", lbT2: "Top player", lbT3: "Grinder",
        lbPts: "Points", lbWinRate: "Win rate", lbNext: "To next rank", lbYourPts: "Your points",
        lbNote: "The ranking updates after every online game.",
        accPhotoUp: "Your photo", accPhotoDel: "Remove photo",
        accPhotoErr: "That photo couldn't be used", accPhotoWait: "Photo saved; others will see it after 3 games", accPhotoBad: "That photo isn't allowed; pick another", accPhotoLock: "You can't change your photo for now; try again in a few days", accPhotoLimit: "Don't change your photo back to back; try again in {s}", accErrWait: "Login temporarily locked.", accWait: "Wait {s}s and try again.", frErrRate: "Too many friend requests; wait a few seconds", accPhotoRate: "Try again in a moment",
        repPhoto: "Profile photo",
        repWhy: "Why are you reporting?",
        repChat: "Inappropriate chat or stickers",
        repName: "Inappropriate name",
        repCheat: "Cheating or harassment",
        repOther: "Something else",
        repBack: "Back",
        repDone: "Your report was sent and will be reviewed. Thanks for helping keep the game clean.",
        repDup: "You already reported this player today.",
        repRate: "You can't send more reports today.",
        repFail: "The report was not sent. Try again.",
        noticeTitle: "Message from the moderators",
        noticeAuto: "Several players complained about your behavior. Please chat politely and keep your name appropriate. Repeating this may get your account banned.",
        noticeOk: "Got it",
        accErrBadName: "That name is not allowed. Pick another one.",
        accErrBanned: "This account is banned.",
        accBannedUntil: "Until {d}.",
        accBannedPerm: "Permanently.",
        accBannedWhy: "Reason: {w}",
        chatBtn: "Chat and stickers",
        chatPh: "A short message…",
        chatSend: "Send",
        chatMute: "Mute opponent's chat",
        chatUnmute: "Unmute opponent's chat",
        chatMuted: "Opponent's chat is muted",
        chatQ0: "Hi!",
        chatQ1: "Good luck",
        chatQ2: "Nice move",
        chatQ3: "One more game?",
        chatQ4: "Well played",
        chatQ5: "Wait a moment",
        accDelete: "Delete account",
        accDeletePrompt: "To permanently delete your account, enter your password:",
        accDeleteFail: "Wrong password, or the deletion failed.",
        accRating: "Rating",
        accRank: "Rank",
        // --- account nudge ---
        nudgeTitle: "Create an account, enjoy more",
        nudgeF1: "Keep your stats and wins",
        nudgeF2: "Climb the leaderboard",
        nudgeF3: "Add friends and invite them",
        nudgeF4: "Send stickers and chat in games",
        nudgeCta: "Create a free account",
        nudgeLater: "Later",
        nudgeSheetTitle: "Your results are not being saved",
        nudgeSheetText: "A free account (just a username and password) saves your stats and lets you shine on the leaderboard.",
        lbGuestHint: "Create an account to appear on the board.",
        // --- account ---
        accGuestName: "Guest",
        accGuestSub: "Log in or create an account",
        accTitle: "Account",
        accLogin: "Log in",
        accSignup: "Sign up",
        accUsername: "Username",
        accPassword: "Password",
        accUsernamePh: "e.g. ali_2026",
        accPasswordPh: "At least 6 characters",
        accGuest: "Continue as guest",
        accHintLocal: "Accounts are currently stored on this device only.",
        accHintServer: "If you forget your password it cannot be recovered; we do not ask for an email.",
        accWorking: "Please wait…",
        accErrUser: "The username must be 3–16 letters, digits or _.",
        accErrPass: "The password must be at least 6 characters.",
        accErrPassEmpty: "Enter your password.",
        accErrTaken: "This username is already taken.",
        accErrBad: "Wrong username or password.",
        accErrNetwork: "Could not reach the server. Check your internet (a VPN may help).",
        accErrServer: "The server had a problem. Try again in a moment.",
        accErrRate: "Too many attempts. Wait a few minutes and try again.",
        accErrConfirm: "Server setup problem (email confirmation must be turned off).",
        accErrEmail: "The server rejected this username (check the email domain setting).",
        accErrCrypto: "This browser cannot create accounts.",
        accWelcome: "Welcome",
        accWins: "Wins",
        accLosses: "Losses",
        accDraws: "Draws",
        accAvatar: "Avatar",
        accLogout: "Log out",
        accOnDevice: "This device only",
        accOnServer: "Online account",
        accStatsSub: "{w} wins · {l} losses",
        accClose: "Close",
        // --- online play ---
        modeOnlineT: "Play online",
        modeOnlineS: "Play with someone far away",
        opponent: "Opponent",
        oppSuffix: " (Opponent)",
        winOpp: "{p} wins!",
        onlineTitle: "Play online",
        olcCreateT: "Create room", olcCreateD: "Create a room and invite your friends",
        olcJoinT: "Join with code", olcJoinD: "Enter a room code and play",
        olcRandT: "Random opponent", olcRandD: "Play against a random player",
        olcContinue: "Continue", olcStart: "Start search", olcYourCode: "Your room code", olcCopiedNote: "Link copied!",
        olcTabOnline: "Online", olcTabLb: "Leaderboard", olcTabSet: "Settings",
        onlineCreate: "Create a room & invite a friend",
        onlineJoin: "Join",
        onlineCodePh: "Room code",
        onlineRandom: "Find a random opponent",
        onlineBack: "Back",
        onlineCancel: "Cancel",
        onlineRoomCode: "Room code",
        onlineCopyLink: "Copy invite link",
        onlineCopied: "Link copied",
        onlineLoading: "Getting ready…",
        onlineWaitingFriend: "Waiting for your friend… send them the code or the link.",
        onlineJoining: "Connecting to the room…",
        onlineSearching: "Looking for an opponent…",
        onlineErrCode: "The room code must be 5 letters or digits.",
        onlineErrNotFound: "No room with this code. Check the code and try again.",
        onlineErrFull: "This room is full.",
        onlineErrServer: "Could not reach the online server. Check your internet (a VPN may help).",
        onlineErrLib: "The online module failed to load. Check your internet.",
        onlineErrTimeout: "Could not connect. Check both players' internet and try again.",
        onlineErrLobby: "No opponent found right now. Try again in a moment, or play with a room code.",
        onlineErrDesync: "Received an invalid message from the opponent. Please start a new game.",
        onlineYouAre: "You are {p}",
        onlineWaitRematch: "Waiting for the opponent to start a new game…",
        onlineOppRematch: "The opponent wants a new game. Press “New game”.",
        onlineOppLeft: "The opponent left. Go back to the main menu to start again.",
        onlineLost: "Connection to the opponent was lost. Go back to the main menu to start again.",
    },
};

let lang = "fa";

// ترجمه‌ی یک کلید به زبان فعلی
function t(key) {
    return translations[lang][key];
}


// ============================================================
// ۳) وضعیت بازی
// ============================================================
document.title = t("title");

let board = Array(9).fill("");
let counts = { X: 0, O: 0 };          // تعداد مهره‌هایی که هر نفر گذاشته
let currentPlayer = "X";
let selectedIndex = null;             // مهره‌ای که برای جابجایی انتخاب شده
let gameStarted = false;
let gameOver = false;
let moveTurns = 0;                    // تعداد حرکت‌های جابجایی انجام شده
let winnerInfo = null;                // نتیجه‌ی بازی، برای ترجمه‌ی دوباره‌ی پیام برنده

// تنظیمات بازی
let gameMode = null;                  // "two" یا "bot"
let setupDone = false;                // یعنی منوها تموم شدن
let lastGems = 0;                     // الماسی که از این دست گرفتی
let difficulty = "hard";              // "easy" | "medium" | "hard"
let humanPlayer = "X";                // مهره‌ی انسان در حالت تک نفره
let botPlayer = "O";                  // مهره‌ی بات
let onlineBot = false;               // آنلاین: حریف خودکار (بی‌صدا) جای پلیر واقعی نشسته
let botBusy = false;                  // وقتی بات داره فکر می‌کنه، کلیک انسان نادیده گرفته می‌شه
let botTimer = null;
let opponentName = null;              // آنلاین: اسم حریف (اگه حساب داشته باشه)
let opponentAvatar = null;
let onlineAlive = false;              // آنلاین: ارتباط با حریف برقراره؟ (online.js مقدارش رو عوض می‌کنه)

// توابع آنلاین: online.js بعداً جایگزینشون می‌کنه. اگه اون فایل لود نشه،
// این نسخه‌های خالی باعث می‌شن بقیه‌ی بازی بدون خطا کار کنه.
var onlineSend = function () {};
// online.js صداشون می‌زنه: شروع/پایان حریف خودکار
window.onlineBotSetup = function (level) { onlineBot = true; difficulty = level; };
window.onlineBotClear = function () { onlineBot = false; };
var onlineLeave = function () {};
var onlineRefresh = function () {};
var onlineRequestRematch = function () {};
// حساب کاربری: account.js جایگزینشون می‌کنه
var onGameResult = function () {};
var accountRefresh = function () {};
let lastStarter = null;               // کی دست قبل شروع کرده (null = هنوز دست اول شروع نشده)

// امتیازها (تا وقتی به منوی اصلی برنگردی حفظ می‌شن)
let scores = { X: 0, O: 0, draw: 0 };

const winningCombinations = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
];


// ============================================================
// ۴) صدا (با Web Audio، بدون نیاز به فایل صوتی)
// ============================================================
let soundOn = true;
let audioCtx = null;

function playTone(freq, duration, type, delay) {
    if (!soundOn) return;

    try {
        // AudioContext باید بعد از اولین کلیک کاربر ساخته بشه
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const start = audioCtx.currentTime + (delay || 0);

        osc.type = type || "sine";
        osc.frequency.value = freq;

        gain.gain.setValueAtTime(0.15, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + duration);
    } catch (e) {}
}

const sounds = {
    place: function () { playTone(440, 0.12); },
    select: function () { playTone(660, 0.08); },
    move: function () { playTone(520, 0.12); },
    win: function () {
        [523, 659, 784, 1047].forEach(function (f, i) {
            playTone(f, 0.2, "triangle", i * 0.15);
        });
    },
    lose: function () {
        [392, 330, 262].forEach(function (f, i) {
            playTone(f, 0.25, "triangle", i * 0.2);
        });
    },
    draw: function () {
        playTone(300, 0.25, "sawtooth");
        playTone(240, 0.3, "sawtooth", 0.25);
    },
};

function setSound(on) {
    soundOn = on;
    soundToggle.textContent = "";
    soundToggle.dataset.icon = on ? "volume" : "mute";
    try {
        localStorage.setItem("sound", on ? "on" : "off");
    } catch (e) {}
}

soundToggle.addEventListener("click", function () {
    setSound(!soundOn);
    if (soundOn) sounds.select();
});


// ============================================================
// ۵) توابع کمکی و نمایش
// ============================================================

function other(player) {
    return player === "X" ? "O" : "X";
}

// اگه کسی برده باشه، خط برنده (مثلاً [0,1,2]) رو برمی‌گردونه، وگرنه null
function getWinningLine(b) {
    for (const combo of winningCombinations) {
        const [a, c, d] = combo;
        if (b[a] !== "" && b[a] === b[c] && b[a] === b[d]) {
            return combo;
        }
    }
    return null;
}

// تغییر متن و رنگ نوبت
function updateTurn() {
    let text = t("turn") + " " + currentPlayer;

    if (gameMode === "bot") {
        text += currentPlayer === botPlayer ? t("botSuffix") : t("youSuffix");
    } else if (gameMode === "online") {
        text += currentPlayer === humanPlayer
            ? t("youSuffix")
            : (opponentName ? " (" + opponentName + ")" : t("oppSuffix"));
    }

    turnText.textContent = text;
    turnText.classList.remove("x-turn", "o-turn");
    turnText.classList.add(currentPlayer === "X" ? "x-turn" : "o-turn");
}

// شمارنده‌ی حرکت‌های جابجایی (فقط وقتی فاز جابجایی شروع شده)
function pdig(n) { return lang === "fa" ? String(n).replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[d]; }) : String(n); }
function updateMoveInfo() {
    if (!gameMode || !gameStarted || gameOver) { moveInfo.textContent = ""; moveInfo.dataset.phase = ""; return; }
    const moving = counts.X === 3 && counts.O === 3;
    const mine = gameMode === "two" || currentPlayer === humanPlayer;
    let txt;
    if (!mine) txt = t("phaseWait");
    else if (!moving) txt = t("phasePlace").replace("{n}", pdig(Math.min(counts[currentPlayer] + 1, 3)));
    else if (selectedIndex !== null) txt = t("phasePick");
    else txt = t("phaseMove").replace("{n}", pdig(Math.min(moveTurns + 1, MOVE_LIMIT))).replace("{limit}", pdig(MOVE_LIMIT));
    moveInfo.textContent = txt;
    moveInfo.dataset.phase = !mine ? "wait" : moving ? "move" : "place";
}

// امتیازشمار
function updateScoreboard() {
    if (gameMode === "bot" || gameMode === "online") {
        const rival = gameMode === "online" ? (opponentName || t("opponent")) : t("bot");
        labelX.textContent =
            (humanPlayer === "X" ? t("you") : rival) + " (X)";
        labelO.textContent =
            (humanPlayer === "O" ? t("you") : rival) + " (O)";
    } else {
        labelX.textContent = "X";
        labelO.textContent = "O";
    }

    scoreXEl.textContent = scores.X;
    scoreOEl.textContent = scores.O;
    scoreDrawEl.textContent = scores.draw;
    if (typeof window.renderSbAv === "function") window.renderSbAv(gameMode === "online" ? humanPlayer : null);
}

// پیام برنده / مساوی (از روی winnerInfo ساخته می‌شه تا با عوض شدن زبان هم درست بمونه)
function updateWinnerText() {
    let kind = "";   // win | lose | draw  (آیکونش توی icons.css کشیده میشه)

    if (winnerInfo === null) {
        winnerText.textContent = "";
    } else if (winnerInfo.type === "draw") {
        winnerText.textContent = t("winDraw");
        kind = "draw";
    } else if (gameMode === "bot") {
        const botWon = winnerInfo.winner === botPlayer;
        winnerText.textContent = botWon ? t("winBot") : t("winYou");
        kind = botWon ? "lose" : "win";
    } else if (gameMode === "online") {
        const iWon = winnerInfo.winner === humanPlayer;
        winnerText.textContent = iWon
            ? t("winYou")
            : t("winOpp").replace("{p}", opponentName || t("opponent"));
        kind = iWon ? "win" : "lose";
    } else {
        winnerText.textContent = t("winTwo").replace("{p}", winnerInfo.winner);
        kind = "win";
    }

    winnerText.dataset.kind = kind;
}

// آرایه‌ی board رو روی دکمه‌ها نشون می‌ده
function render(winLine) {
    buttons.forEach(function (button, i) {
        button.textContent = board[i];
        button.className = "";

        if (board[i] === "X") button.classList.add("x-piece");
        if (board[i] === "O") button.classList.add("o-piece");
        if (i === selectedIndex) button.classList.add("selected-piece");
        if (winLine && winLine.includes(i)) button.classList.add("winning-cell");

        button.disabled = gameOver;
    });
    if (!gameOver) {
        clearTimeout(window.__winT);
        const wo = document.getElementById("win-ov");
        if (wo && !wo.classList.contains("hidden")) wo.classList.add("hidden");
    }

    drawWinLine(winLine);
    updateMoveInfo();
    syncModeVisibility();

    // آنلاین: «بازی جدید» فقط وقتی دست تموم شده و حریف هنوز وصله فعاله
    restartButton.disabled = gameMode === "online" && (!gameOver || !onlineAlive);
}

// خط برنده: یک خط درخشان روی سه خانه‌ی برنده
function drawWinLine(winLine) {
    const boardEl = document.getElementById("board");
    const old = document.getElementById("win-line");
    if (old) old.remove();
    boardEl.classList.toggle("has-win", !!winLine);
    if (!winLine) return;
    const br = boardEl.getBoundingClientRect();
    const sc = br.width / boardEl.offsetWidth || 1;           // اگه جدول مقیاس داشته باشه
    const mid = function (btn) { const r = btn.getBoundingClientRect(); return [(r.left + r.width / 2 - br.left) / sc - boardEl.clientLeft, (r.top + r.height / 2 - br.top) / sc - boardEl.clientTop, r.width / sc]; };
    const A = mid(buttons[winLine[0]]), B = mid(buttons[winLine[2]]);
    const ext = A[2] * 0.3;
    const len = Math.hypot(B[0] - A[0], B[1] - A[1]) + ext * 2;
    const ang = Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI;
    const el = document.createElement("div");
    el.id = "win-line";
    el.style.cssText = "left:" + A[0] + "px;top:" + A[1] + "px;width:" + len + "px;transform:rotate(" + ang + "deg) translate(" + (-ext) + "px,-50%)";
    boardEl.appendChild(el);
}

// تا وقتی حالت بازی انتخاب نشده، جدول و نوبت پنهان‌اند
function syncModeVisibility() { document.body.classList.toggle("no-mode", !gameMode); }
setInterval(syncModeVisibility, 250);

function playWinnerAnimation() {
    winnerText.style.animation = "none";
    void winnerText.offsetWidth;
    winnerText.style.animation = "winnerAnimation 0.5s ease";
}


// ============================================================
// ۶) پایان بازی و تغییر نوبت
// ============================================================

// نتیجه‌ی بازی‌های تک‌نفره و آنلاین رو برای آمار حساب می‌فرسته (دونفره‌ی محلی حساب نمیشه)
function reportResult(kind) {
    if (gameMode === "bot" || (gameMode === "online" && !onlineBot)) onGameResult(kind);
    else if (gameMode === "online" && onlineBot && typeof window.botResult === "function") window.botResult(kind);
}

function endGame(winLine) {
    const winner = board[winLine[0]];
    gameOver = true;
    scores[winner]++;
    winnerInfo = { type: "win", winner: winner };
    reportResult(winner === humanPlayer ? "win" : "loss");
    lastGems = 0;
    if (winner === humanPlayer && ((gameMode === "online" && !onlineBot) || gameMode === "bot")) {
        lastGems = 1;
        if (typeof window.skinsAward === "function") window.skinsAward(lastGems);
    }
    if (gameMode === "online" || gameMode === "bot") {
        if (window.historyAdd) window.historyAdd(gameMode, winner === humanPlayer ? "win" : "loss", difficulty);
        if (gameMode === "online" && window.missionsReport) window.missionsReport(winner === humanPlayer ? "win" : "loss");   // بازی آنلاین (حتی با بات) برای مأموریت‌ها حساب میشه
    }

    render(winLine);
    updateScoreboard();
    updateWinnerText();
    playWinnerAnimation();
    scheduleWinOverlay();

    if ((gameMode === "bot" && winner === botPlayer) ||
        (gameMode === "online" && winner !== humanPlayer)) {
        sounds.lose();
    } else {
        sounds.win();
    }
}

function endDraw() {
    gameOver = true;
    scores.draw++;
    if (gameMode === "online" || gameMode === "bot") {
        if (window.historyAdd) window.historyAdd(gameMode, "draw", difficulty);
        if (gameMode === "online" && window.missionsReport) window.missionsReport("draw");
    }
    winnerInfo = { type: "draw" };
    lastGems = 0;
    reportResult("draw");

    render(null);
    updateScoreboard();
    updateWinnerText();
    playWinnerAnimation();
    scheduleWinOverlay();
    sounds.draw();
}

// بعد از هر حرکت (انسان یا بات) این تابع صدا زده می‌شه
// kind: "place" (گذاشتن مهره) یا "move" (جابجایی)
function finishTurn(kind) {
    if (kind === "move") moveTurns++;

    const winLine = getWinningLine(board);
    render(winLine);
    updateMoveInfo();

    if (winLine) {
        endGame(winLine);
        return;
    }

    if (moveTurns >= MOVE_LIMIT) {
        endDraw();
        return;
    }

    if (kind === "move") sounds.move(); else sounds.place();

    currentPlayer = other(currentPlayer);
    updateTurn();
    updateMoveInfo();   // بعد از عوض شدن نوبت؛ قبلاً پیام «نوبت حریف/تو» یک حرکت عقب بود

    if ((gameMode === "bot" || onlineBot) && currentPlayer === botPlayer) {
        scheduleBotMove();
    }
}


// ============================================================
// ۷) کلیک انسان روی خانه‌ها
// ============================================================

function handleCellClick(i) {
    if (!gameStarted || gameOver || botBusy) return;

    const online = gameMode === "online";
    // آنلاین: فقط وقتی نوبت خودمه و حریف وصله
    if (online && (currentPlayer !== humanPlayer || !onlineAlive)) return;

    // فاز ۱: گذاشتن مهره (هر نفر ۳ مهره)
    if (counts[currentPlayer] < 3) {
        if (board[i] !== "") return;

        board[i] = currentPlayer;
        counts[currentPlayer]++;
        if (online) onlineSend({ t: "place", to: i });
        finishTurn("place");
        return;
    }

    // فاز ۲: جابجایی مهره
    // کلیک روی مهره‌ی خودت = انتخاب (یا عوض کردن انتخاب)
    if (board[i] === currentPlayer) {
        selectedIndex = i;
        render(null);
        sounds.select();
        return;
    }

    // کلیک روی خانه‌ی خالی بعد از انتخاب = حرکت
    if (selectedIndex !== null && board[i] === "") {
        const from = selectedIndex;
        board[from] = "";
        board[i] = currentPlayer;
        selectedIndex = null;
        if (online) onlineSend({ t: "move", from: from, to: i });
        finishTurn("move");
    }
}

// آنلاین: حرکتی که حریف فرستاده رو روی صفحه‌ی خودمون اجرا می‌کنه.
// همه‌چیز چک می‌شه تا اگه پیام خراب یا تقلبی بود، بازی خراب نشه.
function applyRemoteMove(msg) {
    if (gameMode !== "online" || !gameStarted || gameOver) return false;

    const opp = other(humanPlayer);
    if (currentPlayer !== opp) return false;

    const to = msg.to;
    if (!Number.isInteger(to) || to < 0 || to > 8 || board[to] !== "") return false;

    if (counts[opp] < 3) {
        if (msg.t !== "place") return false;
        board[to] = opp;
        counts[opp]++;
        finishTurn("place");
        return true;
    }

    const from = msg.from;
    if (msg.t !== "move" || !Number.isInteger(from) || from < 0 || from > 8 || board[from] !== opp) {
        return false;
    }
    board[from] = "";
    board[to] = opp;
    finishTurn("move");
    return true;
}

buttons.forEach(function (button, i) {
    button.addEventListener("click", function () {
        handleCellClick(i);
    });
});


// ============================================================
// ۸) مغز بات
// ============================================================

// همه‌ی حرکت‌های ممکن برای یک بازیکن
// from === null یعنی «گذاشتن مهره‌ی جدید»، وگرنه «جابجایی از خانه‌ی from»
function getMoves(b, player, cnt) {
    const moves = [];
    const empties = [];
    b.forEach(function (v, i) {
        if (v === "") empties.push(i);
    });

    if (cnt[player] < 3) {
        empties.forEach(function (to) {
            moves.push({ from: null, to: to });
        });
    } else {
        b.forEach(function (v, from) {
            if (v === player) {
                empties.forEach(function (to) {
                    moves.push({ from: from, to: to });
                });
            }
        });
    }
    return moves;
}

// حرکت رو روی «کپی» صفحه اجرا می‌کنه (صفحه‌ی اصلی دست نمی‌خوره)
function applyMove(b, cnt, player, move) {
    const nb = b.slice();
    const nc = { X: cnt.X, O: cnt.O };

    if (move.from === null) {
        nc[player]++;
    } else {
        nb[move.from] = "";
    }
    nb[move.to] = player;

    return { board: nb, counts: nc };
}

// امتیاز تقریبی وقتی بات بیشتر از عمق مجاز جلو نمی‌ره
function evaluate(b, me) {
    const opp = other(me);
    let score = 0;

    for (const combo of winningCombinations) {
        let mine = 0;
        let theirs = 0;
        combo.forEach(function (i) {
            if (b[i] === me) mine++;
            if (b[i] === opp) theirs++;
        });

        if (theirs === 0) score += mine === 2 ? 3 : mine === 1 ? 1 : 0;
        if (mine === 0) score -= theirs === 2 ? 3 : theirs === 1 ? 1 : 0;
    }

    if (b[4] === me) score += 2;   // وسط ارزشمنده
    if (b[4] === opp) score -= 2;
    return score;
}

// مینیمکس با هرس آلفا-بتا
// depth = چند حرکت دیگه جلو بره، bot = کسی که امتیازها از دید اونه
function search(b, cnt, player, depth, alpha, beta, bot) {
    const line = getWinningLine(b);
    if (line) {
        // برد سریع‌تر امتیاز بیشتر داره (depth بیشتر = زودتر)
        return b[line[0]] === bot ? 100 + depth : -(100 + depth);
    }
    if (depth === 0) return evaluate(b, bot);

    const moves = getMoves(b, player, cnt);
    const maximizing = player === bot;
    let best = maximizing ? -Infinity : Infinity;

    for (const move of moves) {
        const next = applyMove(b, cnt, player, move);
        const score = search(
            next.board, next.counts, other(player),
            depth - 1, alpha, beta, bot
        );

        if (maximizing) {
            best = Math.max(best, score);
            alpha = Math.max(alpha, best);
        } else {
            best = Math.min(best, score);
            beta = Math.min(beta, best);
        }
        if (beta <= alpha) break;   // هرس: ادامه دادن فایده‌ای نداره
    }
    return best;
}

function randomItem(list) {
    return list[Math.floor(Math.random() * list.length)];
}

// انتخاب حرکت بات بر اساس سطح
function chooseBotMove() {
    const moves = getMoves(board, botPlayer, counts);

    if (difficulty === "easy") {
        return randomItem(moves);
    }

    // متوسط: ۳۰٪ مواقع اشتباه می‌کنه و تصادفی بازی می‌کنه
    if (difficulty === "medium" && Math.random() < 0.3) {
        return randomItem(moves);
    }

    const depth = difficulty === "hard" ? 6 : 2;
    let bestScore = -Infinity;
    let bestMoves = [];

    for (const move of moves) {
        const next = applyMove(board, counts, botPlayer, move);
        const score = search(
            next.board, next.counts, other(botPlayer),
            depth - 1, -Infinity, Infinity, botPlayer
        );

        if (score > bestScore) {
            bestScore = score;
            bestMoves = [move];
        } else if (score === bestScore) {
            bestMoves.push(move);
        }
    }

    // مساوی نکن: اگه بهترین نتیجه مساوی باشه، گاهی یه حرکت می‌بازه تا بازی برد یا باخت بشه
    if (bestScore === 0 && difficulty !== "easy" && Math.random() < 0.5) {
        const losing = moves.filter(function (move) {
            const next = applyMove(board, counts, botPlayer, move);
            return search(next.board, next.counts, other(botPlayer), depth - 1, -Infinity, Infinity, botPlayer) < 0;
        });
        if (losing.length) return randomItem(losing);
    }

    // بین حرکت‌های هم‌ارزش یکی رو تصادفی انتخاب می‌کنه تا بازی تکراری نشه
    return randomItem(bestMoves);
}

// بات با کمی تأخیر بازی می‌کنه تا حس «فکر کردن» داشته باشه
function scheduleBotMove() {
    botBusy = true;

    botTimer = setTimeout(function () {
        if (!gameStarted || gameOver) {
            botBusy = false;
            return;
        }

        const move = chooseBotMove();
        const result = applyMove(board, counts, botPlayer, move);
        board = result.board;
        counts = result.counts;
        selectedIndex = null;

        botBusy = false;
        finishTurn(move.from === null ? "place" : "move");
    }, onlineBot ? [3000, 4000, 5000][Math.floor(Math.random() * 3)] : 600);   // بات هر بار ۳ یا ۴ یا ۵ ثانیه صبر می‌کنه
}


// ============================================================
// ۹) منوها و شروع بازی
// ============================================================

function showStartChoice() {
    setupDone = true;
    scoreboard.classList.remove("hidden");
    startPanel.classList.remove("hidden");
    updateScoreboard();
    updateTurn();
}

modeTwoButton.addEventListener("click", function () {
    gameMode = "two";
    modeMenu.classList.add("hidden");
    showStartChoice();
});

modeBotButton.addEventListener("click", function () {
    gameMode = "bot";
    modeMenu.classList.add("hidden");
    difficultyMenu.classList.remove("hidden");
});

levelButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        difficulty = button.dataset.level;
        difficultyMenu.classList.add("hidden");
        sideMenu.classList.remove("hidden");
    });
});

sideButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        humanPlayer = button.dataset.side;
        botPlayer = other(humanPlayer);
        sideMenu.classList.add("hidden");
        showStartChoice();
    });
});

function startGame(first) {
    if (gameStarted || !setupDone) return;

    currentPlayer = first;
    lastStarter = first;                 // یادش می‌مونه تا دست بعد خودکار عوض بشه
    startPanel.classList.add("hidden");  // بعد از دست اول دیگه نمی‌پرسه
    gameStarted = true;
    updateTurn();

    if ((gameMode === "bot" || onlineBot) && currentPlayer === botPlayer) {
        scheduleBotMove();
    }
}

startX.addEventListener("click", function () {
    startGame("X");
});

startO.addEventListener("click", function () {
    startGame("O");
});


// ============================================================
// ۱۰) بازی جدید و برگشت به منو
// ============================================================

// صفحه رو خالی می‌کنه (امتیازها و تنظیمات دست نمی‌خورن)
function resetBoardState() {
    clearTimeout(botTimer);   // اگه بات وسط فکر کردنه، لغوش کن

    board = Array(9).fill("");
    counts = { X: 0, O: 0 };
    selectedIndex = null;
    gameStarted = false;
    gameOver = false;
    botBusy = false;
    moveTurns = 0;
    winnerInfo = null;
    currentPlayer = "X";

    render(null);
    updateTurn();
    updateMoveInfo();
    updateWinnerText();
}

// شروع‌کننده‌ی دست بعد (باید قبل از خالی کردن صفحه صدا زده بشه)
function computeNextStarter() {
    if (lastStarter === null) return null;
    if (winnerInfo !== null && winnerInfo.type === "win") {
        return other(winnerInfo.winner);   // بازنده شروع می‌کنه
    }
    return other(lastStarter);             // مساوی یا بازی نیمه‌کاره: نوبتی
}

// بازی جدید: همون حالت و تنظیمات، فقط دوباره شروع‌کننده رو انتخاب می‌کنی
restartButton.addEventListener("click", function () {
    if (!setupDone) return;

    // آنلاین: باید هر دو نفر موافق باشن (online.js هماهنگ می‌کنه)
    if (gameMode === "online") {
        if (gameOver && onlineAlive) onlineRequestRematch();
        return;
    }

    // قبل از خالی کردن صفحه، شروع‌کننده‌ی دست بعد رو مشخص می‌کنیم
    const nextStarter = computeNextStarter();

    resetBoardState();

    if (nextStarter !== null) {
        startGame(nextStarter);
    }
});

// منوی اصلی: همه‌چیز از اول، امتیازها هم صفر می‌شن
menuButton.addEventListener("click", function () {
    onlineLeave();        // اگه آنلاین بودیم ارتباط رو می‌بنده (تعریفش توی online.js)
    resetBoardState();

    gameMode = null;
    setupDone = false;
    humanPlayer = "X";
    botPlayer = "O";
    scores = { X: 0, O: 0, draw: 0 };
    updateScoreboard();
    updateTurn();

    lastStarter = null;   // با منوی اصلی، دوباره دست اول می‌پرسه
    scoreboard.classList.add("hidden");
    startPanel.classList.add("hidden");
    difficultyMenu.classList.add("hidden");
    sideMenu.classList.add("hidden");
    modeMenu.classList.remove("hidden");
});


// ============================================================
// ۱۱) پنجره‌های راهنما و پشتیبانی
// ============================================================


// ============================================================
// صفحه‌ی آموزش سریع (۳ صفحه) و صفحه‌ی نتیجه
// ============================================================
const tutIcons = ["img/t_i1.png", "img/t_i2.png", "img/t_i3.png"];
const tutPages = [
    [["tutS1T", "tutS1D"], ["tutS2T", "tutS2D"], ["tutS3T", "tutS3D"]],
    [["tutS4T", "rules4"], ["tutS5T", "rules5"]],
    [["tutS6T", "rules6"], ["tutS7T", "rules7"]]
];
let tutPage = 0;
function renderTutorial() {
    const fa = lang === "fa";
    document.querySelector("#tut-title-img").style.display = fa ? "" : "none";
    document.querySelector("#tut-title-txt").style.display = fa ? "none" : "";
    document.querySelector("#tut-sub").textContent = t("tutSub" + (tutPage + 1));
    document.querySelector("#tut-steps").innerHTML = tutPages[tutPage].map(function (s, i) {
        return '<div class="tut-step"><img class="tut-ic" src="' + tutIcons[i] + '" alt=""><div class="tut-tx"><div class="tut-h"><span class="tut-n">' +
            (i + 1) + "</span><h4>" + t(s[0]) + "</h4></div><p>" + t(s[1]).replace("{limit}", MOVE_LIMIT) + "</p></div></div>";
    }).join("");
    document.querySelector("#tut-count").textContent = t("tutPageOf").replace("{n}", tutPage + 1).replace("{m}", tutPages.length);
    document.querySelector("#tut-dots").innerHTML = tutPages.map(function (_, i) { return '<i class="' + (i === tutPage ? "on" : "") + '" data-p="' + i + '"></i>'; }).join("");
    document.querySelector("#rules-close").textContent = tutPage < tutPages.length - 1 ? t("tutNext") : t("gotIt");
    document.querySelector("#rules-close").dataset.last = tutPage < tutPages.length - 1 ? "" : "1";
}
document.querySelector("#tut-dots").addEventListener("click", function (e) {
    if (e.target.dataset && e.target.dataset.p !== undefined) { tutPage = +e.target.dataset.p; renderTutorial(); }
});

const winOv = document.querySelector("#win-ov");
function hideWinOverlay() {
    clearTimeout(window.__winT);
    winOv.classList.add("hidden");
}
function winConfetti() {
    const box = document.querySelector("#win-confetti");
    if (box.childElementCount) return;
    const cols = ["#a855f7", "#22d3ee", "#3b82f6", "#fbbf24", "#818cf8"];
    for (let i = 0; i < 34; i++) {
        const p = document.createElement("i");
        p.style.cssText = "left:" + (Math.random() * 100) + "%;background:" + cols[i % cols.length] + ";animation-delay:" + (Math.random() * 3).toFixed(2) + "s;animation-duration:" + (3.5 + Math.random() * 3).toFixed(2) + "s;transform:rotate(" + Math.floor(Math.random() * 360) + "deg)";
        box.appendChild(p);
    }
}
function showWinOverlay() {
    if (!winnerInfo) return;
    const two = gameMode === "two";
    let kind = winnerInfo.type === "draw" ? "draw" : (two ? "win" : (winnerInfo.winner === humanPlayer ? "win" : "lose"));
    const imgs = lang === "fa" && kind === "win" && !two;
    winOv.dataset.kind = kind;
    const t1 = document.querySelector("#win-t1"), t2 = document.querySelector("#win-t2");
    if (imgs) { t1.innerHTML = '<img src="img/w_t1.png" alt="">'; t2.innerHTML = '<img src="img/w_t2.png" alt="">'; }
    else {
        t1.textContent = kind === "win" ? t("winCong") : kind === "lose" ? t("winOops") : t("winDrawT");
        t2.textContent = two && kind === "win" ? t("winTwoSub").replace("{p}", winnerInfo.winner) : kind === "win" ? t("winWon") : kind === "lose" ? t("winLost") : t("winDrawS");
    }
    // امتیاز: سمت راست «شما» (یا X در بازی دونفره‌ی محلی)
    const rival = gameMode === "online" ? (opponentName || t("opponent")) : t("bot");
    const meP = two ? "X" : humanPlayer, otP = two ? "O" : (humanPlayer === "X" ? "O" : "X");
    document.querySelector("#win-name-r").textContent = two ? "X" : t("winYouSide");
    document.querySelector("#win-name-l").textContent = two ? "O" : rival;
    document.querySelector("#win-sc-r").textContent = scores[meP];
    document.querySelector("#win-sc-l").textContent = scores[otP];
    document.querySelector("#win-rated").textContent = "";
    const gm = document.querySelector("#win-gems");
    gm.innerHTML = lastGems && kind === "win" ? '<img src="img/gem.png" alt=""><b>+' + lastGems + "</b><span>" + t("gemsWord") + "</span>" : "";
    const sym = document.querySelector("#win-sym");
    sym.className = "win-sym " + (kind === "draw" ? "dr" : (kind === "win" ? (two ? winnerInfo.winner : humanPlayer) : otP).toLowerCase());
    sym.innerHTML = kind === "draw" ? "<b>X</b><b>O</b>" : "";
    document.querySelector("#win-foot").textContent = kind === "win" ? t("winFootWin") : kind === "lose" ? t("winFootLose") : t("winFootDraw");
    document.querySelector("#win-again").disabled = restartButton.disabled;
    winConfetti();
    winOv.classList.remove("hidden");
}
function scheduleWinOverlay() {
    clearTimeout(window.__winT);
    window.__winT = setTimeout(showWinOverlay, 900);
}
// account.js بعد از ثبت امتیاز صدا می‌زنه
window.winShowRating = function (d, forfeit) {
    const el = document.querySelector("#win-rated");
    if (el && !winOv.classList.contains("hidden")) el.textContent = "♦ " + t("winRated") + " (" + (d > 0 ? "+" : "") + d + ") ♦";
};
document.querySelector("#win-again").addEventListener("click", function () { hideWinOverlay(); if (!restartButton.disabled) restartButton.click(); });
document.querySelector("#win-menu").addEventListener("click", function () { hideWinOverlay(); menuButton.click(); });
winOv.addEventListener("click", function (e) { if (e.target === winOv || e.target.id === "win-confetti") hideWinOverlay(); });

function closeOverlays() {
    rulesOverlay.classList.add("hidden");
    supportOverlay.classList.add("hidden");
}

helpButton.addEventListener("click", function () {
    closeOverlays();
    tutPage = 0;
    renderTutorial();
    rulesOverlay.classList.remove("hidden");
});

supportButton.addEventListener("click", function () {
    closeOverlays();
    supportOverlay.classList.remove("hidden");
});

rulesClose.addEventListener("click", function () {
    if (tutPage < tutPages.length - 1) { tutPage++; renderTutorial(); } else closeOverlays();
});
supportClose.addEventListener("click", closeOverlays);

// کلیک روی پس‌زمینه‌ی تیره هم پنجره رو می‌بنده
[rulesOverlay, supportOverlay].forEach(function (overlay) {
    overlay.addEventListener("click", function (event) {
        if (event.target === overlay) closeOverlays();
    });
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeOverlays();
});

// لینک ایمیل (موضوع ایمیل هم با زبان فعلی ست می‌شه)
function updateSupportLink() {
    supportLink.textContent = SUPPORT_EMAIL;
    supportLink.href =
        "mailto:" + SUPPORT_EMAIL +
        "?subject=" + encodeURIComponent(t("supportSubject"));
}

// کپی متن؛ اگه مرورگر clipboard رو قبول نکرد، روش قدیمی‌تر
function copyText(text) {
    function fallback() {
        const area = document.createElement("textarea");
        area.value = text;
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(area);
        if (!ok) throw new Error("copy failed");
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text).catch(fallback);
    }
    return Promise.resolve().then(fallback);
}

copyEmailButton.addEventListener("click", function () {
    copyText(SUPPORT_EMAIL).then(function () {
        copyEmailButton.textContent = t("copied");
        setTimeout(function () {
            copyEmailButton.textContent = t("copyEmail");
        }, 1500);
    }).catch(function () {});
});


// ============================================================
// ۱۲) تغییر زبان
// ============================================================

// همه‌ی متن‌های ثابت صفحه رو از روی data-i18n پر می‌کنه
function applyStaticTexts() {
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
        el.textContent = t(el.dataset.i18n).replace("{limit}", MOVE_LIMIT);
    });

    document.querySelectorAll("[data-i18n-title]").forEach(function (el) {
        el.title = t(el.dataset.i18nTitle);
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
        el.placeholder = t(el.dataset.i18nPlaceholder);
    });
}

function setLanguage(newLang) {
    lang = newLang;

    // جهت صفحه: فارسی راست‌به‌چپ، انگلیسی چپ‌به‌راست
    document.documentElement.lang = newLang;
    document.documentElement.dir = newLang === "fa" ? "rtl" : "ltr";
    document.title = t("title");
    langToggle.textContent = newLang === "fa" ? "EN" : "فا";

    applyStaticTexts();
    updateTurn();
    updateMoveInfo();
    updateScoreboard();
    updateWinnerText();
    updateSupportLink();
    onlineRefresh();      // متن‌های بخش آنلاین (تعریفش توی online.js)
    accountRefresh();     // متن‌های حساب کاربری (تعریفش توی account.js)

    try {
        localStorage.setItem("lang", newLang);
    } catch (e) {}
}

langToggle.addEventListener("click", function () {
    setLanguage(lang === "fa" ? "en" : "fa");
});


// ============================================================
// ۱۳) تغییر تم روشن/تیره
// ============================================================
function setTheme(isLight) {
    document.body.classList.toggle("light", isLight);
    themeToggle.textContent = "";
    themeToggle.dataset.icon = isLight ? "sun" : "moon";
    try {
        localStorage.setItem("theme", isLight ? "light" : "dark");
    } catch (e) {}
}

themeToggle.addEventListener("click", function () {
    setTheme(!document.body.classList.contains("light"));
});


// ============================================================
// ۱۴) شروع برنامه
// ============================================================
let savedLang = "fa";
try {
    setTheme(localStorage.getItem("theme") === "light");
    setSound(localStorage.getItem("sound") !== "off");
    savedLang = localStorage.getItem("lang") === "en" ? "en" : "fa";
} catch (e) {}

render(null);
setLanguage(savedLang)
