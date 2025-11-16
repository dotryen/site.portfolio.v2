function DatedListInit(root) {
    root.querySelectorAll(".datedList").forEach((x) => {
        x.querySelectorAll("li").forEach((y) => {
            ListElementProcess(y);
        });
    });
}

function ListElementProcess(element) {
    let desc = element.querySelector(".description");
    
    let size = 0;
    for (const child of desc.children) {
        size += child.getBoundingClientRect().height;
    }
    desc.style.setProperty("--real-height", size + "px");
}

export {
    DatedListInit
}
