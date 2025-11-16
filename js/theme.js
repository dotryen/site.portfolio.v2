// AUTORUN
UpdateTheme();

// FUNCTIONS
function GetDarkCookie() {
    let result = document.cookie.split("; ").find((row) => row.startsWith("dark="))?.split("=")[2] ?? false;
    console.log(result);
    return result;
}

function UpdateTheme() {
    let cookie = GetDarkCookie();
    document.body.classList.remove(cookie ? "lightTheme" : "darkTheme");
    document.body.classList.add(cookie ? "darkTheme" : "lightTheme");
}
