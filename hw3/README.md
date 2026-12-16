# HTTP Monitor Dashboard

Internet Engineering - Homework 3
Fall 2026 - سها صادقی - ۴۰۰۳۱۰۷  

## Overview

HTTP Monitor is a browser-based dashboard for managing
and monitoring website availability.

The frontend communicates with a mock REST API defined
in the provided OpenAPI specification.

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- Fetch API
- Web Storage API (sessionStorage)
- OpenAPI 3.0
- Stoplight Prism

No frontend frameworks or chart libraries are used.

## Features

- User registration
- User login and logout
- Bearer token authentication
- Automatic logout on protected HTTP 401 responses
- Listing monitored URLs
- Registering new URLs
- Editing monitoring settings
- Daily monitoring statistics
- CSS-based bar charts
- Monitoring alerts
- Client-side form validation
- Loading, empty and error states
- Responsive user interface

## Project Structure

    hw3/
    |-- index.html
    |-- style.css
    |-- config.js
    |-- api.js
    |-- app.js
    |-- urls.js
    |-- monitoring.js
    |-- http-monitor.yaml
    |-- README.md

## Prerequisites

- Node.js 24.18 or newer, as required by the assignment
- npm
- Python 3
- A modern web browser

## Running the Mock Server

Open a terminal in the project directory and run:

    npx @stoplight/prism-cli@5.16.0 mock http-monitor.yaml

The mock API will be available at:

    http://localhost:4010

Keep this terminal running.

## Running the Frontend

Open another terminal in the same project directory:

    python3 -m http.server 5500 --bind 127.0.0.1

Open the following address in a browser:

    http://127.0.0.1:5500

## API Configuration

The API base URL is defined in config.js:

    export const API_BASE_URL = "http://localhost:4010";

To connect to the actual Go backend in Homework 4,
change it to:

    export const API_BASE_URL = "http://localhost:8080";

No changes to the request logic are required.

## API Endpoints

| Method | Endpoint | Authentication |
|--------|----------|----------------|
| POST | /users | No |
| POST | /login | No |
| GET | /urls | Yes |
| POST | /urls | Yes |
| PATCH | /urls/{id} | Yes |
| GET | /urls/{id}/statistics?date=YYYY-MM-DD | Yes |
| GET | /urls/{id}/alerts | Yes |

## Authentication

The access token returned by the login endpoint is
stored in sessionStorage.

Protected requests include the Authorization header
using the Bearer token format.

The token is removed on logout or when a protected
endpoint returns HTTP 401.

## Validation

Username:
- 3 to 32 characters
- English letters, digits and underscores

Password:
- 8 to 64 characters

Website URL:
- Must start with http:// or https://
- Maximum length of 2048 characters

Monitoring interval:
- Integer between 30 and 300 seconds

Failure threshold:
- Integer between 0 and 100

Each user can register at most 20 URLs.
The server enforces this limit.

## Daily Statistics

The selected date is sent in YYYY-MM-DD format.
Statistics are calculated by the server using UTC.

The frontend displays total, successful and failed
checks. The bar chart is rendered using HTML and CSS.

When the total number of checks is zero, the chart
is hidden and an appropriate message is displayed.

## Mock Server Limitations

Prism returns example responses defined in the
OpenAPI specification.

Registration, URL creation and monitoring settings
updates may not persist between requests.

The displayed response may differ from the
submitted values because the mock server uses
static examples.

The frontend displays the actual API response
and does not implement monitoring logic itself.

## Testing

Example credentials:

    Username: demo_user
    Password: example-password

Example statistics date:

    2026-12-05

HTTP error responses can be requested from Prism
using the Prefer header, for example:

    Prefer: code=401
    Prefer: code=409
    Prefer: code=404

## Use of Artificial Intelligence

ChatGPT was used as a programming assistant for:

- Understanding the assignment requirements
- Interpreting the OpenAPI specification
- Planning the project structure
- Generating draft HTML, CSS and JavaScript code
- Debugging JavaScript syntax and browser caching
- Designing the dashboard and CSS charts
- Preparing testing commands
- Drafting project documentation

AI model: OpenAI GPT-6.2

Number of model parameters: Not publicly disclosed.

The implementation must be reviewed, understood
and tested by the student before submission.

