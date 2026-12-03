document.addEventListener("DOMContentLoaded", function () {

    const navigationLinks = document.querySelectorAll(".nav-link");

    navigationLinks.forEach(function (link) {

        link.addEventListener("click", function () {

            navigationLinks.forEach(function (item) {
                item.classList.remove("active");
            });

            this.classList.add("active");

        });

    });

});

/* MOBILE NAVIGATION */

const menuToggle = document.getElementById("menuToggle");
const sidebar = document.querySelector(".sidebar");
const navigation = document.querySelector(".navigation");

if (menuToggle && sidebar && navigation) {

    menuToggle.addEventListener("click", function () {

        const isOpen = navigation.classList.toggle("open");

        sidebar.classList.toggle("menu-open", isOpen);

        menuToggle.textContent = isOpen ? "✕" : "☰";

        menuToggle.setAttribute("aria-expanded", isOpen);

        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );

    });

}
