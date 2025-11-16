// FOCUS CLASS

class Focus {
    #rootElement;
    #prefix;
    
    #media = [];
    #currentMediaIndex = 0;
    #lastMediaIndex = -1;
    
    constructor(rootElement) {
        this.#rootElement = rootElement;
        this.#prefix = rootElement.id;
        
        rootElement.querySelector(".close").addEventListener("click", () => {
            this.HideFocus();
        });
        
        rootElement.querySelector(".right")?.addEventListener("click", () => {
           this.GoToMedia(this.#currentMediaIndex + 1); 
        });
        
        rootElement.querySelector(".left")?.addEventListener("click", () => {
           this.GoToMedia(this.#currentMediaIndex - 1); 
        });
        
        rootElement.querySelectorAll(".entries .entry").forEach((x) => {
            this.#media.push(x);
            this.#HideMedia(this.#media.length - 1);
        });
        this.HideFocus()
    }
    
    ShowFocus() {
        this.#rootElement.style.display = null;
        this.#ShowMedia(0);
        this.#currentMediaIndex = 0;
        this.#lastMediaIndex = -1;
    }
    
    HideFocus() {
        this.#rootElement.style.display = "none";
        
        this.#HideMedia(this.#currentMediaIndex);
        this.#HideMedia(this.#lastMediaIndex);
    }
    
    GoToMedia(index) {
        this.#HideMedia(this.#lastMediaIndex);
        this.#ShowMedia(index);
        
        let delta = Math.sign(index - this.#currentMediaIndex);
        let fromElem = this.#media[this.#currentMediaIndex];
        let toElem = this.#media[index];
        
        // fromElem.style.left = "100%";
        toElem.style.left = 100 * delta + "%";
        toElem.offsetHeight;
        
        fromElem.style.left = -100 * delta + "%";
        toElem.style.left = "0%";
        
        this.#lastMediaIndex = this.#currentMediaIndex;
        this.#currentMediaIndex = index;
    }
    
    #ShowMedia(index) {
        if (index <= -1) {
            return;
        }
        
        this.#media[index].style.display = null;
    }
    
    #HideMedia(index) {
        if (index <= -1) {
            return;
        }
        
        this.#media[index].style.display = "none";
        this.#media[index].classList.remove("animate", "to", "from");
    }
}

export default Focus;
