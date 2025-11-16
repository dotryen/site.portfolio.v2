import {DatedListInit} from "./datedList";  
import navigation from "./navigation";
import menu from "./menu";
import Focus from "./Focus";

navigation.AddCallback("games", LoadCallback);

function LoadCallback(root) {
    DatedListInit(root);
    AddFocusEvents(root, "li", "gameFocus");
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
