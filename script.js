const menuButton = document.getElementById("menu-button");
const menuLinks = document.getElementById("menu-links");

const themeButton = document.getElementById("theme-button");
const themeIcon = document.getElementById("theme-icon");


menuButton.addEventListener("click", function() {

    menuLinks.classList.toggle("active");

});


const savedTheme = localStorage.getItem("theme");

if (savedTheme === "dark") {

    document.documentElement.setAttribute("data-theme", "dark");
    themeIcon.classList.add("rotated");

}


themeButton.addEventListener("click", function() {

    const currentTheme = document.documentElement.getAttribute("data-theme");

    if (currentTheme === "dark") {

        document.documentElement.removeAttribute("data-theme");
        themeIcon.classList.remove("rotated");

        localStorage.setItem("theme", "light");

    } else {

        document.documentElement.setAttribute("data-theme", "dark");
        themeIcon.classList.add("rotated");

        localStorage.setItem("theme", "dark");

    }

});