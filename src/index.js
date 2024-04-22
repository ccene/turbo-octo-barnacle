function goBack() {
    window.location.href = "./index.html";
}
function checkStringInURL() {
    const targetString = "turbo-octo-barnacle";
    return window.location.href.includes(targetString);
}
const targetURL = "https://ccene.github.io/turbo-octo-barnacle/";
function goToForms() {
    if (window.location.href.indexOf(targetURL) !== -1) {
        window.location.href = "./src/index.html";
    } else {
        window.location.href = "../../storybook/src/index.html";
    }

}
function goToStorybook() {
    if (window.location.href.indexOf(targetURL) !== -1) {
        window.location.href = "./storybook-static/index.html";
    } else {
        window.open("http://localhost:6006/", '_blank');
    }

}