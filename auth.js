
import { auth } from "./firebase.js";

import {
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

const profilePicture = document.getElementById("profile-picture");
const adminMenuLink = document.getElementById("admin-menu-link");

const ADMIN_UID = "vSLlqJXG1ifIFirrX5ikw92CQFg1";

if (profilePicture) {

    profilePicture.addEventListener("click", async function() {

        try {

            if (auth.currentUser) {

                if (confirm("هل تريد تسجيل الخروج؟")) {
                    await signOut(auth);
                }

            } else {

                window.location.href = "login.html";

            }

        } catch (error) {

            console.error(error);
            alert("حدث خطأ أثناء تسجيل الخروج: " + error.code);

        }

    });

}

onAuthStateChanged(auth, function(user) {

    if (adminMenuLink) {
        adminMenuLink.style.display =
            user && user.uid === ADMIN_UID ? "block" : "none";
    }

    if (!profilePicture) return;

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
        profilePicture.title = "تسجيل الدخول";
        profilePicture.setAttribute("aria-label", "تسجيل الدخول");

    }

});
