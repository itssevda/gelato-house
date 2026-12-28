const $ = (id) => document.getElementById(id);
const FIELDS = ["card", "cvv", "month", "year", "pin"];

const amount = Number(new URLSearchParams(location.search).get("amount"));
if (amount > 0) {
    $("amount").textContent = "مبلغ: " + amount.toLocaleString("fa-IR") + " هزار تومان";
}

function showMessage(text, isError = false) {
    $("message").textContent = text;
    $("message").classList.toggle("error", isError);
}

// فقط صفر پذیرفته می‌شود تا اطلاعات کارت واقعی وارد نشود
FIELDS.forEach((id) => {
    $(id).addEventListener("input", (event) => {
        const value = event.target.value;
        const clean = value.replace(/[^0۰]/g, "").replace(/۰/g, "0");
        event.target.value = clean;
        showMessage(clean.length < value.length ? "فقط صفر وارد کنید. اینجا کارت واقعی لازم نیست." : "", true);
    });
});

$("payForm").addEventListener("submit", (event) => {
    event.preventDefault();

    if (!FIELDS.every((id) => $(id).value.length === $(id).maxLength)) {
        showMessage("لطفاً همه‌ی خانه‌ها را کامل کنید.", true);
        return;
    }

    try { localStorage.removeItem("gelatoCart"); } catch {}
    $("payForm").hidden = true;
    showMessage("🎉 پرداخت آزمایشی انجام شد! هیچ پولی از حسابی کم نشده است. 🍦");
});
