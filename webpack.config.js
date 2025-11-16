const path = require("path");
const glob = require("glob");

module.exports = {
    entry: glob.sync("js/**.js", { dotRelative: true }),
    output: {
        path: path.resolve(__dirname, "public"),
        filename: "bundle.js"
    },

    watch: true,
    watchOptions: {
        ignored: [ "/node_modules/", "/pages/", "/public/" ]
    },
    mode: "development",
}
