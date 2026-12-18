import {
    auth,
    googleProvider
} from "./firebase.js";

import {
    signInWithEmailAndPassword,
    signInWithPopup
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

const eye = document.getElementById("eye");
const inpute = document.getElementById("email");
const inputp = document.getElementById("password");
const error = document.getElementById("error");
const signform = document.getElementById("signform");
const googleLogin = document.getElementById("google-login");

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
        error.textContent = "جاري تسجيل الدخول...";

        await signInWithEmailAndPassword(auth, email, password);

        window.location.href = "index.html";

    } catch (err) {
        error.textContent = "تعذر تسجيل الدخول. راجع البريد وكلمة المرور.";
    }
});

googleLogin.addEventListener("click", async function() {
    try {
        error.textContent = "جاري تسجيل الدخول باستخدام Google...";

        await signInWithPopup(auth, googleProvider);

        window.location.href = "index.html";

    } catch (err) {
        error.textContent = "تعذر تسجيل الدخول باستخدام Google.";
    }
