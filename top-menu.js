// باز و بسته کردن پنل‌های منو و تنظیمات (منطق بازی دست نمی‌خوره)
(function () {
    var panels = [
        { btn: document.getElementById("menu-open"), panel: document.getElementById("menu-panel") },
        { btn: document.getElementById("settings-open"), panel: document.getElementById("settings-panel") },
    ];
    var backdrop = document.getElementById("panel-backdrop");

    if (!backdrop || panels.some(function (p) { return !p.btn || !p.panel; })) return;

    function closeAll() {
        panels.forEach(function (p) {
            p.panel.classList.remove("open");
            p.panel.setAttribute("aria-hidden", "true");
            p.btn.setAttribute("aria-expanded", "false");
        });
        backdrop.classList.remove("show");
    }

    function toggle(item) {
        var willOpen = !item.panel.classList.contains("open");
        closeAll();
        if (willOpen) {
            item.panel.classList.add("open");
            item.panel.setAttribute("aria-hidden", "false");
            item.btn.setAttribute("aria-expanded", "true");
            backdrop.classList.add("show");
        }
    }

    panels.forEach(function (item) {
        item.btn.addEventListener("click", function () { toggle(item); });
    });

    backdrop.addEventListener("click", closeAll);
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closeAll();
    });

    // منو: بعد از انتخاب یک گزینه پنل بسته می‌شه
    panels[0].panel.addEventListener("click", function (e) {
        if (e.target.closest("button, a")) closeAll();
    });

    // تنظیمات: کلیک روی کل ردیف هم کنترل همون ردیف رو می‌زنه، پنل باز می‌مونه
    panels[1].panel.addEventListener("click", function (e) {
        var row = e.target.closest(".setting");
        if (!row || e.target.closest(".pill")) return;
        var pill = row.querySelector(".pill");
        if (pill) pill.click();
    });
})();
