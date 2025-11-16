// INIT

let currentPage = null;
let loadedPages = {};
const pageCallbacks = {};

document.addEventListener("DOMContentLoaded", () => {
    // ADD HISTORY EVENTS
    window.addEventListener("popstate", (evt) => {
        ShowPageByLocation();
    });
    
    // ADD MENU EVENTS
    document.querySelectorAll("#menu .bar li").forEach((x) => {
       x.addEventListener("click", () => {
          ShowPage(x.getAttribute("target")); 
       });
    });
    
    ShowPageByLocation();
});

async function ShowPageByLocation() {
    let path = location.pathname;
    path = path.substring(1).trim();
    if (path.length <= 0) {
        path = "profile";
    }

    console.log(path);
    return await ShowPage(path, false);
}

async function ShowPage(target, push = true) {
    if (currentPage) {
        currentPage.style.display = "none";
    }
    
    let page = loadedPages[target];
    if (page) {
        page.style.display = null;
    } else {
        page = await CreatePage(target);
        loadedPages[target] = page;
    }
    currentPage = page;
    if (push) {
        history.pushState("data", null, "/" + target);
    }
}

async function CreatePage(target) {
    let html = await RequestPage(target);
    
    let pages = document.querySelector("#pages");
    let div = document.createElement("div");
    div.classList.add("page");
    div.classList.add("fullscreen");
    div.innerHTML = html;
    pages.appendChild(div);
    
    let func = pageCallbacks[target];
    if (func) func(div);
    
    return div;
}

async function RequestPage(target) {
    return new Promise(function (resolve, reject) {
        let xhr = new XMLHttpRequest();
        xhr.open("GET", "/page/" + target);
        xhr.onload = function () {
            if (this.status >= 200 && this.status < 300) {
                resolve(xhr.response);
            } else {
                reject({
                    status: this.status,
                    statusText: xhr.statusText
                });
            }
        };
        xhr.onerror = function () {
            reject({
                status: this.status,
                statusText: xhr.statusText
            });
        };
        xhr.send();
    });
}

function AddCallback(page, callback) {
    pageCallbacks[page] = callback;
}

export default {
    ShowPage,
    AddCallback
}
