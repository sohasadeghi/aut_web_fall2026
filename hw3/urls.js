import { setMonitoringURLs } from "./monitoring.js";
import { apiRequest } from "./api.js";

const urlsBody = document.getElementById("urls-body");
const urlsMessage = document.getElementById("urls-message");
const refreshButton = document.getElementById("refresh-button");

const createForm = document.getElementById("create-url-form");
const createMessage = document.getElementById("create-message");

const editForm = document.getElementById("edit-url-form");
const editMessage = document.getElementById("edit-message");
const cancelEdit = document.getElementById("cancel-edit");

let editingId = null;
let requestId = 0;
let sessionVersion = 0;

function showMessage(element, text, type = "info") {
    element.textContent = text;
    element.className = type;
}

function setFormLoading(form, loading) {
    const button = form.querySelector('button[type="submit"]');
    button.disabled = loading;
}

function createCell(row, value) {
    const cell = document.createElement("td");
    cell.textContent = value;
    row.appendChild(cell);

    return cell;
}

function getSettings(form) {
    const interval = form.elements.interval_seconds.valueAsNumber;
    const threshold = form.elements.failure_threshold.valueAsNumber;

    if (!Number.isInteger(interval) ||
        interval < 30 || interval > 300) {
        throw new Error("Interval must be an integer from 30 to 300.");
    }

    if (!Number.isInteger(threshold) ||
        threshold < 0 || threshold > 100) {
        throw new Error("Threshold must be an integer from 0 to 100.");
    }

    return {
        interval_seconds: interval,
        failure_threshold: threshold
    };
}

function validateURL(value) {
    if (!/^https?:\/\//.test(value) || value.length > 2048) {
        throw new Error("Enter a valid HTTP or HTTPS URL.");
    }

    try {
        const parsed = new URL(value);

        if (!parsed.hostname) {
            throw new Error();
        }
    } catch (error) {
        throw new Error("Enter a valid HTTP or HTTPS URL.");
    }

    return value;
}

function describeURL(item) {
    return "URL: " + item.url +
        " | ID: " + item.id +
        " | Status: " + item.status.toUpperCase() +
        " | Interval: " + item.interval_seconds + "s" +
        " | Threshold: " + item.failure_threshold +
        " | Last check: " + (item.last_checked_at || "Not checked yet") +
        " | HTTP code: " + (item.last_status_code === null
            ? "N/A" : item.last_status_code) +
        " | Failures: " + item.consecutive_failures;
}

function openEditForm(item) {
    if (editForm.querySelector('button[type="submit"]').disabled) {
        return;
    }

    editingId = item.id;

    document.getElementById("edit-url").value = item.url;

    editForm.elements.interval_seconds.value =
        item.interval_seconds;

    editForm.elements.failure_threshold.value =
        item.failure_threshold;

    editMessage.textContent = "";
    editForm.hidden = false;

    editForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

function renderURLs(urls) {
    setMonitoringURLs(urls);
    urlsBody.replaceChildren();

    for (const item of urls) {
        const row = document.createElement("tr");

        createCell(row, item.url);

        const statusCell = createCell(
            row,
            item.status.toUpperCase()
        );

        statusCell.className = "status-" + item.status;

        createCell(row, item.interval_seconds + "s");
        createCell(row, item.failure_threshold);

        createCell(
            row,
            item.last_checked_at || "Not checked yet"
        );

        createCell(
            row,
            item.last_status_code === null
                ? "N/A"
                : item.last_status_code
        );

        createCell(row, item.consecutive_failures);

        const actionCell = document.createElement("td");
        const editButton = document.createElement("button");

        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.className = "edit-button";

        editButton.addEventListener("click", () => {
            openEditForm(item);
        });

        actionCell.appendChild(editButton);
        row.appendChild(actionCell);

        urlsBody.appendChild(row);
    }
}

export function resetURLs() {
    setMonitoringURLs([]);
    requestId++;
    sessionVersion++;

    editingId = null;

    urlsBody.replaceChildren();
    urlsMessage.textContent = "";
    createMessage.textContent = "";
    editMessage.textContent = "";

    createForm.reset();
    editForm.reset();
    editForm.hidden = true;

    refreshButton.disabled = false;
    cancelEdit.disabled = false;

    setFormLoading(createForm, false);
    setFormLoading(editForm, false);
}

export async function loadURLs() {
    const currentRequest = ++requestId;

    refreshButton.disabled = true;

    showMessage(urlsMessage, "Loading URLs...");

    try {
        const urls = await apiRequest("/urls");

        if (currentRequest !== requestId) {
            return;
        }

        renderURLs(urls);

        if (urls.length === 0) {
            showMessage(
                urlsMessage,
                "No URLs registered yet.",
                ""
            );
        } else {
            showMessage(
                urlsMessage,
                urls.length + " of 20 URLs registered.",
                ""
            );
        }

    } catch (error) {
        if (currentRequest === requestId) {
            showMessage(urlsMessage, error.message, "error");
        }

    } finally {
        if (currentRequest === requestId) {
            refreshButton.disabled = false;
        }
    }
}

createForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const currentSession = sessionVersion;

    setFormLoading(createForm, true);
    showMessage(createMessage, "Adding URL...");

    try {
        const url = validateURL(
            createForm.elements.url.value.trim()
        );

        const settings = getSettings(createForm);

        const body = {
            url: url,
            interval_seconds: settings.interval_seconds,
            failure_threshold: settings.failure_threshold
        };

        const data = await apiRequest(
            "/urls",
            "POST",
            body
        );

        if (currentSession !== sessionVersion) {
            return;
        }

        showMessage(
            createMessage,
            "URL registered successfully. " + describeURL(data),
            "success"
        );

        createForm.reset();

        await loadURLs();

    } catch (error) {
        if (currentSession === sessionVersion) {
            showMessage(createMessage, error.message, "error");
        }

    } finally {
        if (currentSession === sessionVersion) {
            setFormLoading(createForm, false);
        }
    }
});

editForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (editingId === null) {
        return;
    }

    const currentSession = sessionVersion;
    const id = editingId;

    setFormLoading(editForm, true);
    cancelEdit.disabled = true;

    showMessage(editMessage, "Saving changes...");

    try {
        const settings = getSettings(editForm);

        const data = await apiRequest(
            "/urls/" + id,
            "PATCH",
            settings
        );

        if (currentSession !== sessionVersion) {
            return;
        }

        editForm.elements.interval_seconds.value =
            data.interval_seconds;

        editForm.elements.failure_threshold.value =
            data.failure_threshold;

        showMessage(
            editMessage,
            "Settings updated successfully. " + describeURL(data),
            "success"
        );

        await loadURLs();

    } catch (error) {
        if (currentSession === sessionVersion) {
            showMessage(editMessage, error.message, "error");
        }

    } finally {
        if (currentSession === sessionVersion) {
            setFormLoading(editForm, false);
            cancelEdit.disabled = false;
        }
    }
});

cancelEdit.addEventListener("click", () => {
    editingId = null;
    editForm.hidden = true;
    editMessage.textContent = "";
});

refreshButton.addEventListener("click", loadURLs);
