import {
    auth,
    googleProvider
} from "./firebase.js";

import {
    signInWithEmailAndPassword,
    signInWithPopup,
    sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

const eye = document.getElementById("eye");
const inpute = document.getElementById("email");
const inputp = document.getElementById("password");
const error = document.getElementById("error");
const signform = document.getElementById("signform");
const googleLogin = document.getElementById("google-login");
const forgotPassword = document.getElementById("forgot-password");
const button = document.getElementById("button");

const savedTheme = localStorage.getItem("theme");

if (savedTheme === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
} else {
    document.documentElement.removeAttribute("data-theme");
}

eye.addEventListener("click", function() {
    if (inputp.type === "password") {
        inputp.type = "text";
        eye.textContent = "🙉";
    } else {
        inputp.type = "password";
        eye.textContent = "🙈";
    }
});

signform.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = inpute.value.trim();
    const password = inputp.value;

    if (email === "" || password === "") {
        error.textContent = "من فضلك أدخل البريد الإلكتروني وكلمة المرور";
        return;
    }

    try {
        button.disabled = true;
        error.textContent = "جاري تسجيل الدخول...";

        await signInWithEmailAndPassword(auth, email, password);

        window.location.href = "index.html";

    } catch (err) {
        error.textContent = "خطأ تسجيل الدخول: " + err.code;
        console.error(err);

    } finally {
        button.disabled = false;
    }
});

googleLogin.addEventListener("click", async function() {
    try {
        googleLogin.disabled = true;
        error.textContent = "جاري تسجيل الدخول باستخدام Google...";

        await signInWithPopup(auth, googleProvider);

        window.location.href = "index.html";

    } catch (err) {
        error.textContent = "خطأ Google: " + err.code;
        console.error(err);

    } finally {
        googleLogin.disabled = false;
    }
});

forgotPassword.addEventListener("click", async function(event) {
    event.preventDefault();

    const email = inpute.value.trim();

    if (email === "") {
        error.textContent = "اكتب بريدك الإلكتروني أولًا.";
        inpute.focus();
        return;
    }

    try {
        error.textContent = "جاري إرسال رسالة استعادة كلمة المرور...";

        await sendPasswordResetEmail(auth, email);

        error.textContent = "تم إرسال رسالة استعادة كلمة المرور إلى بريدك الإلكتروني.";

    } catch (err) {
        error.textContent = "خطأ استعادة كلمة المرور: " + err.code;
        console.error(err);
    }
});
