import { auth } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

const ADMIN_UID = "vSLlqJXG1ifIFirrX5ikw92CQFg1";

document.body.style.visibility = "hidden";

onAuthStateChanged(auth, function(user) {
    if (!user) {
        window.location.replace("login.html");
        return;
    }

    if (user.uid !== ADMIN_UID) {
        window.location.replace("index.html");
        return;
    }

    document.body.style.visibility = "visible";

    const adminScript = document.createElement("script");
    adminScript.type = "module";
    adminScript.src = "admin.js";
    document.body.appendChild(adminScript);
});
