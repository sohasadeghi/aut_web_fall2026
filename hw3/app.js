import {
    apiRequest,
    getToken,
    setToken,
    clearToken
} from "./api.js";

import {
    loadURLs,
    resetURLs
} from "./urls.js";

const registerForm = document.getElementById("register-form");
const loginForm = document.getElementById("login-form");
const authSection = document.getElementById("auth-section");
const dashboardSection = document.getElementById("dashboard-section");
const logoutButton = document.getElementById("logout-button");
const message = document.getElementById("message");

function showMessage(text, type = "info") {
    message.textContent = text;
    message.className = type;
}

function updateView() {
    const isLoggedIn = Boolean(getToken());

    authSection.hidden = isLoggedIn;
    dashboardSection.hidden = !isLoggedIn;

    if (isLoggedIn) {
        loadURLs();
    } else {
        resetURLs();
    }
}

function getCredentials(form) {
    return {
        username: form.elements.username.value,
        password: form.elements.password.value
    };
}

function setLoading(form, loading) {
    const button = form.querySelector("button");
    button.disabled = loading;
}

registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    setLoading(registerForm, true);
    showMessage("Registering...");

    try {
        const data = await apiRequest(
            "/users",
            "POST",
            getCredentials(registerForm),
            false
        );

        showMessage(
            "User " + data.username + " registered successfully.",
            "success"
        );

        registerForm.reset();

    } catch (error) {
        showMessage(error.message, "error");

    } finally {
        setLoading(registerForm, false);
    }
});

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    setLoading(loginForm, true);
    showMessage("Logging in...");

    try {
        const data = await apiRequest(
            "/login",
            "POST",
            getCredentials(loginForm),
            false
        );

        setToken(data.access_token);

        loginForm.reset();

        updateView();
        showMessage("Login successful.", "success");

    } catch (error) {
        showMessage(error.message, "error");

    } finally {
        setLoading(loginForm, false);
    }
});

logoutButton.addEventListener("click", () => {
    clearToken();
    updateView();
    showMessage("Logged out successfully.", "success");
});

window.addEventListener("auth-expired", () => {
    updateView();
    showMessage("Session expired. Please log in again.", "error");
});

updateView();
