const menuButton = document.getElementById("menu-button");
const menuLinks = document.getElementById("menu-links");

const themeButton = document.getElementById("theme-button");
const themeIcon = document.getElementById("theme-icon");

if (menuButton && menuLinks) {
    menuButton.addEventListener("click", function() {
        menuLinks.classList.toggle("active");
    });
}

const savedTheme = localStorage.getItem("theme");

if (savedTheme === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");

    if (themeIcon) {
        themeIcon.classList.add("rotated");
    }
}

if (themeButton) {
    themeButton.addEventListener("click", function() {
        const currentTheme =
            document.documentElement.getAttribute("data-theme");

        if (currentTheme === "dark") {
            document.documentElement.removeAttribute("data-theme");

            if (themeIcon) {
                themeIcon.classList.remove("rotated");
            }

            localStorage.setItem("theme", "light");

        } else {
            document.documentElement.setAttribute("data-theme", "dark");

            if (themeIcon) {
                themeIcon.classList.add("rotated");
            }

            localStorage.setItem("theme", "dark");
        }
    });
}

function showAchievementNotification() {
    if (document.body.id !== "home-page") return;

    const pendingBadges =
        Number(localStorage.getItem("pendingBadges")) || 0;

    if (pendingBadges === 0) return;

    localStorage.removeItem("pendingBadges");

    const message = pendingBadges === 1
        ? "🏆 مبروك! حصلت على وسام جديد!"
        : `🎉 مبروك! حصلت على ${pendingBadges} أوسمة جديدة!`;

    const toast = document.createElement("div");

    toast.className = "achievement-toast";
    toast.textContent = message;

    document.body.appendChild(toast);

    setTimeout(function() {
        toast.classList.add("hide");

        setTimeout(function() {
            toast.remove();
        }, 400);

    }, 3000);
}

showAchievementNotification();

const profilePicture = document.getElementById("profile-picture");

if (profilePicture && document.body.id !== "home-page") {
    const backButton = document.createElement("button");

    backButton.type = "button";
    backButton.id = "back-button";
    backButton.textContent = "➜";
    backButton.setAttribute("aria-label", "الرجوع للصفحة السابقة");
    backButton.title = "رجوع";

    profilePicture.replaceWith(backButton);

    backButton.addEventListener("click", function() {
        if (document.referrer && window.history.length > 1) {
            window.history.back();
        } else {
            window.location.href = "index.html";
        }
    });
}
