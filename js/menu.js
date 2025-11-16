// INIT

let menu = null;
let menuHint = null;

document.addEventListener("DOMContentLoaded", () => {
    menu = document.querySelector("#menu");
    menuHint = document.querySelector("#menuHint");
    
    // EVENTS
    document.querySelector("#menuHint .click").addEventListener("click", OpenMenu);
    document.querySelector("#menu .background").addEventListener("click", CloseMenu);
});

function OpenMenu() {
    menu.querySelectorAll(":scope > div").forEach((x) => {
       x.style.animationDirection = null;
    });
    menu.style.display = "block";
}

function CloseMenu() {
    menu.querySelectorAll(":scope > div").forEach((x) => {
       x.style.animationDirection = "reverse";
       x.style.animationName = "none";
       x.offsetHeight; // dumb and stupid hack
       x.style.animationName = null;
    });
    let background = menu.querySelector(".background");
    background.addEventListener("animationend", CloseMenuCallback);
}

function CloseMenuCallback() {
    menu.style.display = null;
    menu.querySelector(".background").removeEventListener("animationend", CloseMenuCallback);
}

function EnableMenuHint() {
    menuHint.style.display = null;
}

function DisableMenuHint() {
    menuHint.style.display = "none";
}

export default {
    OpenMenu,
    CloseMenu,
    EnableMenuHint,
    DisableMenuHint
}