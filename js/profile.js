import nav from "./navigation";

let resizeObserver;

nav.AddCallback("profile", ProfileCallback)

function ProfileCallback(root) {
    let profile = root.querySelector(":scope #profile");
    
    resizeObserver = new ResizeObserver(ObserverCallback);
    resizeObserver.observe(profile, { box: "border-box" });
    
    // OnResize(profile);
}

function ObserverCallback(entries) {
    for (let entry of entries) {
        SetSize(entry.target, entry.borderBoxSize[0].inlineSize, entry.borderBoxSize[0].blockSize);
    }
}

function SetSize(element, width, height) {
    element.style.setProperty("--real-width", width + "px");
    element.style.setProperty("--real-height", height + "px");
}
