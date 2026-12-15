import { apiRequest } from "./api.js";

const urlSelect = document.getElementById("monitor-url");
const dateInput = document.getElementById("statistics-date");

const statisticsForm = document.getElementById("statistics-form");
const statisticsButton = document.getElementById("statistics-button");
const statisticsMessage = document.getElementById("statistics-message");
const statisticsResult = document.getElementById("statistics-result");

const alertsButton = document.getElementById("alerts-button");
const alertsMessage = document.getElementById("alerts-message");
const alertsList = document.getElementById("alerts-list");

let statisticsRequestId = 0;
let alertsRequestId = 0;

dateInput.value = new Date().toISOString().slice(0, 10);

function showMessage(element, text, type = "info") {
    element.textContent = text;
    element.className = type;
}

function resetStatistics() {
    statisticsRequestId++;

    statisticsResult.hidden = true;
    statisticsMessage.textContent = "";

    statisticsButton.disabled = !urlSelect.value;
}

function resetAlerts() {
    alertsRequestId++;

    alertsList.replaceChildren();
    alertsMessage.textContent = "";

    alertsButton.disabled = !urlSelect.value;
}

export function setMonitoringURLs(urls) {
    const previousSelection = urlSelect.value;

    urlSelect.replaceChildren();

    for (const item of urls) {
        const option = document.createElement("option");

        option.value = item.id;
        option.textContent = item.url;

        urlSelect.appendChild(option);
    }

    if (urls.length === 0) {
        const option = document.createElement("option");

        option.value = "";
        option.textContent = "No URLs available";

        urlSelect.appendChild(option);
    }

    const selectionExists = urls.some(
        item => String(item.id) === previousSelection
    );

    if (selectionExists) {
        urlSelect.value = previousSelection;
    }

    urlSelect.disabled = urls.length === 0;

    if (!selectionExists || urls.length === 0) {
        resetStatistics();
        resetAlerts();
    }
}

function renderStatistics(data) {
    const total = data.total_checks;
    const successful = data.successful_checks;
    const failed = data.failed_checks;

    document.getElementById("statistics-heading").textContent =
        "Daily Statistics - " + data.date + " (UTC)";

    document.getElementById("total-checks").textContent = total;

    document.getElementById("successful-checks").textContent =
        successful;

    document.getElementById("failed-checks").textContent =
        failed;

    const chart = document.getElementById("statistics-chart");
    const noStatistics = document.getElementById("no-statistics");

    statisticsResult.hidden = false;

    if (total === 0) {
        chart.hidden = true;
        noStatistics.hidden = false;
        return;
    }

    chart.hidden = false;
    noStatistics.hidden = true;

    const successPercent = successful / total * 100;
    const failurePercent = failed / total * 100;

    document.getElementById("success-bar").style.width =
        successPercent + "%";

    document.getElementById("failure-bar").style.width =
        failurePercent + "%";

    document.getElementById("success-label").textContent =
        "Successful checks: " + successPercent.toFixed(1) + "%";

    document.getElementById("failure-label").textContent =
        "Failed checks: " + failurePercent.toFixed(1) + "%";
}

statisticsForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!urlSelect.value || !dateInput.value) {
        return;
    }

    const currentRequest = ++statisticsRequestId;

    statisticsButton.disabled = true;
    statisticsResult.hidden = true;

    showMessage(statisticsMessage, "Loading statistics...");

    try {
        const path = "/urls/" + urlSelect.value +
            "/statistics?date=" +
            encodeURIComponent(dateInput.value);

        const data = await apiRequest(path);

        if (currentRequest !== statisticsRequestId) {
            return;
        }

        renderStatistics(data);

        showMessage(
            statisticsMessage,
            "Statistics loaded successfully.",
            "success"
        );

    } catch (error) {
        if (currentRequest === statisticsRequestId) {
            showMessage(
                statisticsMessage,
                error.message,
                "error"
            );
        }

    } finally {
        if (currentRequest === statisticsRequestId) {
            statisticsButton.disabled = !urlSelect.value;
        }
    }
});

function renderAlerts(alerts) {
    alertsList.replaceChildren();

    for (const alert of alerts) {
        const card = document.createElement("article");
        card.className = "alert-card";

        const title = document.createElement("h3");
        title.textContent = "Failure threshold exceeded";

        const time = document.createElement("p");
        time.textContent = "Created at: " + alert.created_at;

        const failures = document.createElement("p");
        failures.textContent =
            "Failure count: " + alert.failure_count;

        const threshold = document.createElement("p");
        threshold.textContent =
            "Failure threshold: " + alert.failure_threshold;

        card.append(title, time, failures, threshold);

        alertsList.appendChild(card);
    }
}

alertsButton.addEventListener("click", async () => {
    if (!urlSelect.value) {
        return;
    }

    const currentRequest = ++alertsRequestId;

    alertsButton.disabled = true;
    alertsList.replaceChildren();

    showMessage(alertsMessage, "Loading alerts...");

    try {
        const alerts = await apiRequest(
            "/urls/" + urlSelect.value + "/alerts"
        );

        if (currentRequest !== alertsRequestId) {
            return;
        }

        renderAlerts(alerts);

        if (alerts.length === 0) {
            showMessage(alertsMessage, "No alerts found.", "");
        } else {
            showMessage(
                alertsMessage,
                alerts.length + " alert(s) found.",
                ""
            );
        }

    } catch (error) {
        if (currentRequest === alertsRequestId) {
            showMessage(alertsMessage, error.message, "error");
        }

    } finally {
        if (currentRequest === alertsRequestId) {
            alertsButton.disabled = !urlSelect.value;
        }
    }
});

urlSelect.addEventListener("change", () => {
    resetStatistics();
    resetAlerts();
});

dateInput.addEventListener("change", resetStatistics);

setMonitoringURLs([]);
