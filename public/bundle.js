/*
 * ATTENTION: The "eval" devtool has been used (maybe by default in mode: "development").
 * This devtool is neither made for production nor for readable output files.
 * It uses "eval()" calls to create a separate source file in the browser devtools.
 * If you are trying to read the output file, select a different devtool (https://webpack.js.org/configuration/devtool/)
 * or disable the default devtool with "devtool: false".
 * If you are looking for production-ready output files, see mode: "production" (https://webpack.js.org/configuration/mode/).
 */
/******/ (() => { // webpackBootstrap
/******/ 	var __webpack_modules__ = ({

/***/ "./js/Focus.js":
/*!*********************!*\
  !*** ./js/Focus.js ***!
  \*********************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   \"default\": () => (__WEBPACK_DEFAULT_EXPORT__)\n/* harmony export */ });\n// FOCUS CLASS\n\nclass Focus {\n    #rootElement;\n    #prefix;\n    \n    #media = [];\n    #currentMediaIndex = 0;\n    #lastMediaIndex = -1;\n    \n    constructor(rootElement) {\n        this.#rootElement = rootElement;\n        this.#prefix = rootElement.id;\n        \n        rootElement.querySelector(\".close\").addEventListener(\"click\", () => {\n            this.HideFocus();\n        });\n        \n        rootElement.querySelector(\".right\")?.addEventListener(\"click\", () => {\n           this.GoToMedia(this.#currentMediaIndex + 1); \n        });\n        \n        rootElement.querySelector(\".left\")?.addEventListener(\"click\", () => {\n           this.GoToMedia(this.#currentMediaIndex - 1); \n        });\n        \n        rootElement.querySelectorAll(\".entries .entry\").forEach((x) => {\n            this.#media.push(x);\n            this.#HideMedia(this.#media.length - 1);\n        });\n        this.HideFocus()\n    }\n    \n    ShowFocus() {\n        this.#rootElement.style.display = null;\n        this.#ShowMedia(0);\n        this.#currentMediaIndex = 0;\n        this.#lastMediaIndex = -1;\n    }\n    \n    HideFocus() {\n        this.#rootElement.style.display = \"none\";\n        \n        this.#HideMedia(this.#currentMediaIndex);\n        this.#HideMedia(this.#lastMediaIndex);\n    }\n    \n    GoToMedia(index) {\n        this.#HideMedia(this.#lastMediaIndex);\n        this.#ShowMedia(index);\n        \n        let delta = Math.sign(index - this.#currentMediaIndex);\n        let fromElem = this.#media[this.#currentMediaIndex];\n        let toElem = this.#media[index];\n        \n        // fromElem.style.left = \"100%\";\n        toElem.style.left = 100 * delta + \"%\";\n        toElem.offsetHeight;\n        \n        fromElem.style.left = -100 * delta + \"%\";\n        toElem.style.left = \"0%\";\n        \n        this.#lastMediaIndex = this.#currentMediaIndex;\n        this.#currentMediaIndex = index;\n    }\n    \n    #ShowMedia(index) {\n        if (index <= -1) {\n            return;\n        }\n        \n        this.#media[index].style.display = null;\n    }\n    \n    #HideMedia(index) {\n        if (index <= -1) {\n            return;\n        }\n        \n        this.#media[index].style.display = \"none\";\n        this.#media[index].classList.remove(\"animate\", \"to\", \"from\");\n    }\n}\n\n/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Focus);\n\n\n//# sourceURL=webpack://portfolio/./js/Focus.js?");

/***/ }),

/***/ "./js/artwork.js":
/*!***********************!*\
  !*** ./js/artwork.js ***!
  \***********************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
eval("__webpack_require__.r(__webpack_exports__);\n/* harmony import */ var _datedList__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./datedList */ \"./js/datedList.js\");\n/* harmony import */ var _navigation__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./navigation */ \"./js/navigation.js\");\n/* harmony import */ var _menu__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./menu */ \"./js/menu.js\");\n/* harmony import */ var _Focus__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./Focus */ \"./js/Focus.js\");\n  \n\n\n\n\nlet pageRoot = null;\nlet ratingFilters = {\n    safe: true,\n    suggestive: true,\n    mature: true,\n    explicit: false\n};\nlet warningFilter = 0;\n\n_navigation__WEBPACK_IMPORTED_MODULE_1__[\"default\"].AddCallback(\"artwork\", LoadCallback);\n\nfunction LoadCallback(root) {\n    pageRoot = root;\n    \n    (0,_datedList__WEBPACK_IMPORTED_MODULE_0__.DatedListInit)(root);\n    AddFocusEvents(root, \"li\", \"artFocus\");\n    InitializeFilters(root);\n    FilterItemsByWarnings();\n}\n\nfunction AddFocusEvents(root, selector, enableId) {\n    let enableElem = document.getElementById(enableId);\n    \n    root.querySelectorAll(selector).forEach((x) => {\n        let id = x.getAttribute(\"focus\");\n        let focusElem = document.getElementById(id);\n\n        let focus = new _Focus__WEBPACK_IMPORTED_MODULE_3__[\"default\"](focusElem);\n        \n        x.addEventListener(\"click\", () => {\n            enableElem.style.display = \"block\";\n            focus.ShowFocus();\n            _menu__WEBPACK_IMPORTED_MODULE_2__[\"default\"].DisableMenuHint();\n        });\n\n        focusElem.querySelector(\".close\").addEventListener(\"click\", () => {\n            enableElem.style.display = null;\n            _menu__WEBPACK_IMPORTED_MODULE_2__[\"default\"].EnableMenuHint();\n        });\n    });\n}\n\nfunction InitializeFilters(root) {\n    root.querySelectorAll(\":scope .filter input\").forEach((x) => {\n        if (x.checked) {\n            let mask = parseInt(x.getAttribute(\"mask\"));\n            warningFilter |= mask;\n        }\n       x.addEventListener(\"change\", () => {\n           let mask = parseInt(x.getAttribute(\"mask\"));\n           if (x.checked) {\n               warningFilter |= mask;\n           } else {\n               warningFilter ^= mask;\n           }\n           FilterItemsByWarnings();\n           console.log(\"filter is now \" + warningFilter);\n       });\n    });\n}\n\nfunction FilterItemsByWarnings() {\n    pageRoot.querySelectorAll(\":scope .datedList li\").forEach((x) => {\n        let warnings = parseInt(x.getAttribute(\"warnings\"));\n        let result = (warnings & ~warningFilter) === 0;\n        x.style.display = result ? null : \"none\";\n    });\n}\n\nfunction FilterItemsByRating() {\n    pageRoot.querySelectorAll(\":scope .datedList li\").forEach((x) => {\n        x.style.display = ratingFilters[x.getAttribute(\"rating\")] ? null : \"none\";\n    });\n}\n\n\n//# sourceURL=webpack://portfolio/./js/artwork.js?");

/***/ }),

/***/ "./js/datedList.js":
/*!*************************!*\
  !*** ./js/datedList.js ***!
  \*************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   DatedListInit: () => (/* binding */ DatedListInit)\n/* harmony export */ });\nfunction DatedListInit(root) {\n    root.querySelectorAll(\".datedList\").forEach((x) => {\n        x.querySelectorAll(\"li\").forEach((y) => {\n            ListElementProcess(y);\n        });\n    });\n}\n\nfunction ListElementProcess(element) {\n    let desc = element.querySelector(\".description\");\n    \n    let size = 0;\n    for (const child of desc.children) {\n        size += child.getBoundingClientRect().height;\n    }\n    desc.style.setProperty(\"--real-height\", size + \"px\");\n}\n\n\n\n\n//# sourceURL=webpack://portfolio/./js/datedList.js?");

/***/ }),

/***/ "./js/games.js":
/*!*********************!*\
  !*** ./js/games.js ***!
  \*********************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
eval("__webpack_require__.r(__webpack_exports__);\n/* harmony import */ var _datedList__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./datedList */ \"./js/datedList.js\");\n/* harmony import */ var _navigation__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./navigation */ \"./js/navigation.js\");\n/* harmony import */ var _menu__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./menu */ \"./js/menu.js\");\n/* harmony import */ var _Focus__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./Focus */ \"./js/Focus.js\");\n  \n\n\n\n\n_navigation__WEBPACK_IMPORTED_MODULE_1__[\"default\"].AddCallback(\"games\", LoadCallback);\n\nfunction LoadCallback(root) {\n    (0,_datedList__WEBPACK_IMPORTED_MODULE_0__.DatedListInit)(root);\n    AddFocusEvents(root, \"li\", \"gameFocus\");\n}\n\nfunction AddFocusEvents(root, selector, enableId) {\n    let enableElem = document.getElementById(enableId);\n    \n    root.querySelectorAll(selector).forEach((x) => {\n        let id = x.getAttribute(\"focus\");\n        let focusElem = document.getElementById(id);\n\n        let focus = new _Focus__WEBPACK_IMPORTED_MODULE_3__[\"default\"](focusElem);\n        \n        x.addEventListener(\"click\", () => {\n            enableElem.style.display = \"block\";\n            focus.ShowFocus();\n            _menu__WEBPACK_IMPORTED_MODULE_2__[\"default\"].DisableMenuHint();\n        });\n\n        focusElem.querySelector(\".close\").addEventListener(\"click\", () => {\n            enableElem.style.display = null;\n            _menu__WEBPACK_IMPORTED_MODULE_2__[\"default\"].EnableMenuHint();\n        });\n    });\n}\n\n\n//# sourceURL=webpack://portfolio/./js/games.js?");

/***/ }),

/***/ "./js/menu.js":
/*!********************!*\
  !*** ./js/menu.js ***!
  \********************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   \"default\": () => (__WEBPACK_DEFAULT_EXPORT__)\n/* harmony export */ });\n// INIT\n\nlet menu = null;\nlet menuHint = null;\n\ndocument.addEventListener(\"DOMContentLoaded\", () => {\n    menu = document.querySelector(\"#menu\");\n    menuHint = document.querySelector(\"#menuHint\");\n    \n    // EVENTS\n    document.querySelector(\"#menuHint .click\").addEventListener(\"click\", OpenMenu);\n    document.querySelector(\"#menu .background\").addEventListener(\"click\", CloseMenu);\n});\n\nfunction OpenMenu() {\n    menu.querySelectorAll(\":scope > div\").forEach((x) => {\n       x.style.animationDirection = null;\n    });\n    menu.style.display = \"block\";\n}\n\nfunction CloseMenu() {\n    menu.querySelectorAll(\":scope > div\").forEach((x) => {\n       x.style.animationDirection = \"reverse\";\n       x.style.animationName = \"none\";\n       x.offsetHeight; // dumb and stupid hack\n       x.style.animationName = null;\n    });\n    let background = menu.querySelector(\".background\");\n    background.addEventListener(\"animationend\", CloseMenuCallback);\n}\n\nfunction CloseMenuCallback() {\n    menu.style.display = null;\n    menu.querySelector(\".background\").removeEventListener(\"animationend\", CloseMenuCallback);\n}\n\nfunction EnableMenuHint() {\n    menuHint.style.display = null;\n}\n\nfunction DisableMenuHint() {\n    menuHint.style.display = \"none\";\n}\n\n/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = ({\n    OpenMenu,\n    CloseMenu,\n    EnableMenuHint,\n    DisableMenuHint\n});\n\n//# sourceURL=webpack://portfolio/./js/menu.js?");

/***/ }),

/***/ "./js/navigation.js":
/*!**************************!*\
  !*** ./js/navigation.js ***!
  \**************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   \"default\": () => (__WEBPACK_DEFAULT_EXPORT__)\n/* harmony export */ });\n// INIT\n\nlet currentPage = null;\nlet loadedPages = {};\nconst pageCallbacks = {};\n\ndocument.addEventListener(\"DOMContentLoaded\", () => {\n    // ADD HISTORY EVENTS\n    window.addEventListener(\"popstate\", (evt) => {\n        ShowPageByLocation();\n    });\n    \n    // ADD MENU EVENTS\n    document.querySelectorAll(\"#menu .bar li\").forEach((x) => {\n       x.addEventListener(\"click\", () => {\n          ShowPage(x.getAttribute(\"target\")); \n       });\n    });\n    \n    ShowPageByLocation();\n});\n\nasync function ShowPageByLocation() {\n    let path = location.pathname;\n    path = path.substring(1).trim();\n    if (path.length <= 0) {\n        path = \"profile\";\n    }\n\n    console.log(path);\n    return await ShowPage(path, false);\n}\n\nasync function ShowPage(target, push = true) {\n    if (currentPage) {\n        currentPage.style.display = \"none\";\n    }\n    \n    let page = loadedPages[target];\n    if (page) {\n        page.style.display = null;\n    } else {\n        page = await CreatePage(target);\n        loadedPages[target] = page;\n    }\n    currentPage = page;\n    if (push) {\n        history.pushState(\"data\", null, \"/\" + target);\n    }\n}\n\nasync function CreatePage(target) {\n    let html = await RequestPage(target);\n    \n    let pages = document.querySelector(\"#pages\");\n    let div = document.createElement(\"div\");\n    div.classList.add(\"page\");\n    div.classList.add(\"fullscreen\");\n    div.innerHTML = html;\n    pages.appendChild(div);\n    \n    let func = pageCallbacks[target];\n    if (func) func(div);\n    \n    return div;\n}\n\nasync function RequestPage(target) {\n    return new Promise(function (resolve, reject) {\n        let xhr = new XMLHttpRequest();\n        xhr.open(\"GET\", \"/page/\" + target);\n        xhr.onload = function () {\n            if (this.status >= 200 && this.status < 300) {\n                resolve(xhr.response);\n            } else {\n                reject({\n                    status: this.status,\n                    statusText: xhr.statusText\n                });\n            }\n        };\n        xhr.onerror = function () {\n            reject({\n                status: this.status,\n                statusText: xhr.statusText\n            });\n        };\n        xhr.send();\n    });\n}\n\nfunction AddCallback(page, callback) {\n    pageCallbacks[page] = callback;\n}\n\n/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = ({\n    ShowPage,\n    AddCallback\n});\n\n\n//# sourceURL=webpack://portfolio/./js/navigation.js?");

/***/ }),

/***/ "./js/profile.js":
/*!***********************!*\
  !*** ./js/profile.js ***!
  \***********************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
eval("__webpack_require__.r(__webpack_exports__);\n/* harmony import */ var _navigation__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./navigation */ \"./js/navigation.js\");\n\n\nlet resizeObserver;\n\n_navigation__WEBPACK_IMPORTED_MODULE_0__[\"default\"].AddCallback(\"profile\", ProfileCallback)\n\nfunction ProfileCallback(root) {\n    let profile = root.querySelector(\":scope #profile\");\n    \n    resizeObserver = new ResizeObserver(ObserverCallback);\n    resizeObserver.observe(profile, { box: \"border-box\" });\n    \n    // OnResize(profile);\n}\n\nfunction ObserverCallback(entries) {\n    for (let entry of entries) {\n        SetSize(entry.target, entry.borderBoxSize[0].inlineSize, entry.borderBoxSize[0].blockSize);\n    }\n}\n\nfunction SetSize(element, width, height) {\n    element.style.setProperty(\"--real-width\", width + \"px\");\n    element.style.setProperty(\"--real-height\", height + \"px\");\n}\n\n\n//# sourceURL=webpack://portfolio/./js/profile.js?");

/***/ }),

/***/ "./js/theme.js":
/*!*********************!*\
  !*** ./js/theme.js ***!
  \*********************/
/***/ (() => {

eval("// AUTORUN\nUpdateTheme();\n\n// FUNCTIONS\nfunction GetDarkCookie() {\n    let result = document.cookie.split(\"; \").find((row) => row.startsWith(\"dark=\"))?.split(\"=\")[2] ?? false;\n    console.log(result);\n    return result;\n}\n\nfunction UpdateTheme() {\n    let cookie = GetDarkCookie();\n    document.body.classList.remove(cookie ? \"lightTheme\" : \"darkTheme\");\n    document.body.classList.add(cookie ? \"darkTheme\" : \"lightTheme\");\n}\n\n\n//# sourceURL=webpack://portfolio/./js/theme.js?");

/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
/******/ 	
/******/ 	// startup
/******/ 	// Load entry module and return exports
/******/ 	// This entry module can't be inlined because the eval devtool is used.
/******/ 	__webpack_require__("./js/theme.js");
/******/ 	__webpack_require__("./js/profile.js");
/******/ 	__webpack_require__("./js/navigation.js");
/******/ 	__webpack_require__("./js/menu.js");
/******/ 	__webpack_require__("./js/games.js");
/******/ 	__webpack_require__("./js/datedList.js");
/******/ 	__webpack_require__("./js/artwork.js");
/******/ 	var __webpack_exports__ = __webpack_require__("./js/Focus.js");
/******/ 	
/******/ })()
;