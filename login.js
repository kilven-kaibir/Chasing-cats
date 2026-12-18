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
        if (
            err.code === "auth/invalid-credential" ||
            err.code === "auth/wrong-password" ||
            err.code === "auth/user-not-found"
        ) {
            error.textContent = "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
        } else if (err.code === "auth/too-many-requests") {
            error.textContent = "محاولات كثيرة. حاول مرة أخرى لاحقًا.";
        } else {
            error.textContent = "تعذر تسجيل الدخول. حاول مرة أخرى.";
            console.error(err);
        }
    }
});

googleLogin.addEventListener("click", async function() {
    try {
        error.textContent = "جاري تسجيل الدخول باستخدام Google...";

        await signInWithPopup(auth, googleProvider);

        window.location.href = "index.html";

    } catch (err) {
        if (err.code === "auth/popup-closed-by-user") {
            error.textContent = "تم إغلاق نافذة تسجيل الدخول قبل إكمال العملية.";
        } else if (err.code === "auth/unauthorized-domain") {
            error.textContent = "هذا الدومين غير مسموح له بتسجيل الدخول. راجع إعدادات Firebase.";
        } else {
            error.textContent = "تعذر تسجيل الدخول باستخدام Google. حاول مرة أخرى.";
            console.error(err);
        }
    }
});
