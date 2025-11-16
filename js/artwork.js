import {DatedListInit} from "./datedList";  
import navigation from "./navigation";
import menu from "./menu";
import Focus from "./Focus";

let pageRoot = null;
let ratingFilters = {
    safe: true,
    suggestive: true,
    mature: true,
    explicit: false
};
let warningFilter = 0;

navigation.AddCallback("artwork", LoadCallback);

function LoadCallback(root) {
    pageRoot = root;
    
    DatedListInit(root);
    AddFocusEvents(root, "li", "artFocus");
    InitializeFilters(root);
    FilterItemsByWarnings();
}

function AddFocusEvents(root, selector, enableId) {
    let enableElem = document.getElementById(enableId);
    
    root.querySelectorAll(selector).forEach((x) => {
        let id = x.getAttribute("focus");
        let focusElem = document.getElementById(id);

        let focus = new Focus(focusElem);
        
        x.addEventListener("click", () => {
            enableElem.style.display = "block";
            focus.ShowFocus();
            menu.DisableMenuHint();
        });

        focusElem.querySelector(".close").addEventListener("click", () => {
            enableElem.style.display = null;
            menu.EnableMenuHint();
        });
    });
}

function InitializeFilters(root) {
    root.querySelectorAll(":scope .filter input").forEach((x) => {
        if (x.checked) {
            let mask = parseInt(x.getAttribute("mask"));
            warningFilter |= mask;
        }
       x.addEventListener("change", () => {
           let mask = parseInt(x.getAttribute("mask"));
           if (x.checked) {
               warningFilter |= mask;
           } else {
               warningFilter ^= mask;
           }
           FilterItemsByWarnings();
           console.log("filter is now " + warningFilter);
       });
    });
}

function FilterItemsByWarnings() {
    pageRoot.querySelectorAll(":scope .datedList li").forEach((x) => {
        let warnings = parseInt(x.getAttribute("warnings"));
        let result = (warnings & ~warningFilter) === 0;
        x.style.display = result ? null : "none";
    });
}

function FilterItemsByRating() {
    pageRoot.querySelectorAll(":scope .datedList li").forEach((x) => {
        x.style.display = ratingFilters[x.getAttribute("rating")] ? null : "none";
    });
}
