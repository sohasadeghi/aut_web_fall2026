import { API_BASE_URL } from "./config.js";

export function getToken() {
    return sessionStorage.getItem("access_token");
}

export function setToken(token) {
    sessionStorage.setItem("access_token", token);
}

export function clearToken() {
    sessionStorage.removeItem("access_token");
}

export async function apiRequest(
    path,
    method = "GET",
    body = null,
    requiresAuth = true
) {
    const headers = {
        "Accept": "application/json"
    };

    if (body !== null) {
        headers["Content-Type"] = "application/json";
    }

    if (requiresAuth) {
        const token = getToken();

        if (!token) {
            throw new Error("Please log in first.");
        }

        headers["Authorization"] = "Bearer " + token;
    }

    const options = { method, headers };

    if (body !== null) {
        options.body = JSON.stringify(body);
    }

    let response;

    try {
        response = await fetch(API_BASE_URL + path, options);
    } catch (error) {
        throw new Error("Unable to connect to the server.");
    }

    const data = await response.json().catch(() => null);

    if (response.status === 401 && requiresAuth) {
        clearToken();
        window.dispatchEvent(new Event("auth-expired"));
        throw new Error("Session expired. Please log in again.");
    }

    if (!response.ok) {
        if (data && data.message) {
            throw new Error(data.message);
        }

        throw new Error("HTTP Error: " + response.status);
    }

    return data;
}
