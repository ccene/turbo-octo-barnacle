function checkStringInURL() {
    const targetString = "turbo-octo-barnacle";
    return window.location.href.includes(targetString);
}

function goBack() {
        window.location.href = "../index.html";
}

function goToForms() {
    if (checkStringInURL()) {
        window.location.href = "./src/index.html";
    } else {
        window.location.href = "../../storybook/src/index.html";
    }

}
function goToStorybook() {
    if (checkStringInURL()) {
        window.location.href = "./storybook-static/index.html";
    } else {
        window.open("http://localhost:6006/", '_blank');
    }

}