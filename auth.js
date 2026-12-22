import { auth, googleProvider } from "./firebase.js";

import {
    signInWithPopup,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

const profilePicture = document.getElementById("profile-picture");

if (profilePicture) {
    profilePicture.addEventListener("click", async function() {
        try {
            if (auth.currentUser) {
                if (confirm("هل تريد تسجيل الخروج؟")) {
                    await signOut(auth);
                }
            } else {
                await signInWithPopup(auth, googleProvider);
            }
        } catch (error) {
    console.error(error);
    alert("رمز الخطأ: " + error.code);
        
        }
    });

    onAuthStateChanged(auth, function(user) {
        if (user) {
            profilePicture.textContent = "";

            if (user.photoURL) {
                const image = document.createElement("img");

                image.src = user.photoURL;
                image.alt = "صورة الحساب";
                image.referrerPolicy = "no-referrer";

                profilePicture.appendChild(image);
            } else {
                profilePicture.textContent = "👤";
            }

            profilePicture.title = user.displayName || "حسابي";
            profilePicture.setAttribute("aria-label", "تسجيل الخروج");
        } else {
            profilePicture.textContent = "👤";
            profilePicture.title = "تسجيل الدخول بجوجل";
            profilePicture.setAttribute("aria-label", "تسجيل الدخول");
        }
    });
}