# Warehouse Management System — Frontend

A responsive web-based Warehouse Management System for monitoring warehouse occupancy, managing pallets, tracking shuttle status, and administering user access.

## Features

- **Dashboard:** Overview of warehouse inventory.
- **Warehouse Locations:** Visualize the warehouse storage grid and inspect individual locations for pallet details.
- **Pallet Inventory:** Load/Unload, search, and inspect pallets.
- **Shuttle Monitoring:** View shuttle status and battery levels.
- **Warehouse History:** Review daily warehouse occupancy snapshots for past 7 days.
- **User Management:** Create, view, update, and delete user accounts.
- **Authentication:** JWT-based authentication with automatic access-token refresh.
- **Role-Based Access:** Different permissions for Admin, Auditor, and Technician users.

Please find like to DESIGN.md here https://github.com/arbaazmakandar/warehouse-ui/blob/main/DESIGN.md

## Technology Stack

- React 19.3.1
- TypeScript 6.0.3
- Vite 8.4.0
- Tailwind CSS 4.3.5
- shadcn/ui (shadcn CLI 4.23.1; Base UI 1.9.0)
- React Router 8.5.3
- Axios 1.21.1
- Lucide React 1.83.0

### Testing

- Playwright 1.65.1

## User Roles

| Feature                  | Admin | Auditor | Technician |
| ------------------------ | ----- | ------- | ---------- |
| Dashboard (Overview)     | Yes   | Yes     | Yes        |
| View warehouse locations | Yes   | Yes     | Yes        |
| View pallets             | Yes   | Yes     | Yes        |
| Load / Unload pallets    | Yes   | No      | Yes        |
| Monitor shuttles         | Yes   | Yes     | Yes        |
| View warehouse history   | Yes   | Yes     | No         |
| Manage users(CRUD)       | Yes   | No      | No         |

## Prerequisites

- Node.js (LTS recommended)
- npm
- Running Warehouse Management System backend

## Setup

### 1. Clone the repository

```bash
git clone <frontend-repository-url>
cd warehouse-ui
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
VITE_BACKEND_URL=http://localhost:8000
```

Update the URL if your backend runs on a different address/port.

### 4. Start the development server

```bash
npm run dev
```

The frontend will be available at:

`http://localhost:5173`

## Backend

Please find backend setup instructions in this README.md file from here

https://github.com/arbaazmakandar/warehouse-api/blob/main/README.md

This frontend communicates with a Django REST Framework backend.

Backend repository: https://github.com/arbaazmakandar/warehouse-api

Make sure the backend server is running and CORS is configured to allow the frontend origin.

## Project Structure

```text
src/
├── assets/
├── auth/
├── components/
│   ├── common/
│   └── ui/
├── features/
│   ├── dashboard/
│   ├── history/
│   ├── pallets/
│   ├── shuttle/
│   ├── users/
│   └── warehouse/
├── layouts/
├── pages/
└──services/
```

The application follows a feature-oriented structure, keeping related components, services, types, and business logic organized within their respective modules.
The separate `services` folder contains a centralized Axios API client that manages common HTTP configuration and automatically attaches JWT access tokens to requests.
It also handles automatic token refreshing on 401 responses, prevents duplicate refresh requests, and redirects users to login when the refresh token is rejected.

## Authentication and API Communication

- JWT access and refresh tokens are used for authentication.
- Axios interceptors attach access tokens to authenticated requests.
- Expired access tokens are refreshed automatically.
- Role-based route protection restricts access to authorized features.

## End-to-End Testing

The frontend uses **Playwright** with Chromium for browser-based end-to-end testing.

The tests interact with the running frontend and backend to verify authentication, role-based access, user management, pallet operations, warehouse location updates, and form validation.

### Test prerequisites

- Frontend and Backend must both be running.
- Test accounts must exist in the backend.
- Playwright Chromium must be installed.

Install the browser if required:

```bash
npx playwright install chromium
```

### Test environment variables

The tests read the following environment variables:

| Variable                      | Description                      |
| ----------------------------- | -------------------------------- |
| `UI_URL`                      | Frontend URL used by Playwright. |
| `EVAL_ADMIN_USERNAME`         | Admin test username              |
| `EVAL_ADMIN_PASSWORD`         | Admin test password              |
| `EVAL_AUDITOR_USERNAME`       | Auditor test username            |
| `EVAL_AUDITOR_PASSWORD`       | Auditor test password            |
| `EVAL_TECHNICIAN_USERNAME`    | Technician test username         |
| `EVAL_TECHNICIAN_PASSWORD`    | Technician test password         |
| `PLAYWRIGHT_JSON_OUTPUT_FILE` | JSON report output path          |

Set the test credentials in the "warehouse-ui/.env" before executing the tests.

### Running the tests

Start the backend and frontend servers in separate terminals. Then execute the tests from the frontend project directory:

```bash
npm test
```

The test command runs Playwright in non-interactive mode.

### Test reports

Playwright generates test execution reports:

- **JSON report:** `test-results/results.json`
- **HTML report:** `playwright-report/`

Open the HTML report using:

```bash
npx playwright show-report
```

## Notes

- Please find AI_USAGE.md here https://github.com/arbaazmakandar/warehouse-ui/blob/main/AI_USAGE.md
- The frontend requires the backend API to be available.
- Refer to `.env.example` for the expected environment variable.
