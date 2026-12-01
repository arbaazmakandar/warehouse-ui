# Design of Warehouse Management System

## Interpretation

The application implements the warehouse brief as a small persistent operations system, based on postgresql DB:

- The warehouse is a 5 x 5 grid with columns A-E and rows 1-5.
- A1 is the transfer point.
- The remaining 24 locations are storage locations.
- One active pallet can occupy each storage location.
- There can be Pallet of only one Product Name at a location
- The shuttle is monitored through database-backed status and battery values

All users can view the dashboard, warehouse map, pallets, and shuttle status. Admins can manage users and perform pallet stock operations. Auditors have read-only access. Admins and Technicians only can load and unload pallets. Technicians cannot view warehouse past 7 day history while Admins and Auditors can. Auditor cannot perform pallet stock operations

A user cannot change their own details. As was mentioned that user administration is available to admins.

## Architecture

The frontend is React and TypeScript with Vite, Tailwind CSS, shadcn/ui components, React Router, and Axios.

- Feature folders separate authentication, dashboard, warehouse, pallets, shuttles, history, and users.
- Pages receive shared warehouse data through React's layout outlet context.
- Axios attaches JWT access tokens and attempts to refresh expired access tokens.
- React route guards prevent direct UI access to restricted pages.

The backend is Django REST Framework:

- Models define users, locations, pallets, shuttles, and occupancy snapshots.
- Serializers validate requests and serialize responses.
- Views implement API operations and permissions.
- Django migrations persist the schema.
- Management commands seed demo users, locations, pallets, shuttles, and history.

Local evaluation uses SQLite through `SQLITE_PATH`. Hosted deployments may use PostgreSQL through `DATABASE_URL`.

## Data relationships

### User

`User` extends Django's `AbstractUser`, but the API exposes only the fields selected by `UserSerializer`:

- `id`: read-only primary key.
- `username`.
- `is_active`.
- `role`: maximum 20 characters; `ADMIN`, `AUDITOR`, or `TECHNICIAN`; defaults to `ADMIN`. Incoming role values are converted to uppercase.
- `password`: required, write-only input validated by Django's password validators; never returned in API responses.

Other inherited `AbstractUser` fields and relationships are not included in this serializer's API representation. Passwords are stored using Django password hashing.

### Location

- `id`: primary key.
- `code`: derived from column and row (for example, `B2`); not a stored field.
- `row`: positive small integer from 1 to 5.
- `column`: one-character choice from A to E.
- `location_type`: `STORAGE` or `TRANSFER`.
- `is_occupied`: computed from whether the location has a pallet with status `IN_WAREHOUSE`; not a stored field.

The `(row, column)` pair is unique. A1 is marked `TRANSFER`; every other location is marked `STORAGE`.

### Pallet

- `id`: read-only auto-incrementing primary key.
- `pallet_number`: maximum 50 characters; unique.
- `barcode`: maximum 100 characters; unique.
- `product_name`: maximum 200 characters.
- `quantity`: positive integer, minimum 1; no explicit maximum validator is configured.
- `location_code`: read-only representation of the related `Location.code`.
- `status`: read-only; `IN_WAREHOUSE` or `UNLOADED`.
- `loaded_at` and `unloaded_at`: read-only timestamps, nullable in the model.

The database stores a required location foreign key that references the Location row’s auto-generated id primary key. location_code is a derived, human-readable API field, not a database column or primary key. This keeps the relationship tied to the location record rather than its display code.This decision has been taken for a robust system implementation. Referenced locations cannot be deleted while pallets use them. A conditional database constraint allows at most one pallet with status `IN_WAREHOUSE` at a designated location_code.

Load Pallet uses input fields
`pallet_number` (maximum 50 characters),
`barcode` (maximum 100),
`product_name` (maximum 200),
`quantity` (minimum 1), and
`location_code` (maximum 2).

Unloading uses `location_code` (maximum 2).

### Shuttle

- `identifier`: maximum 50 characters and primary key.
- `status`: maximum 30 characters; `IDLE`, `MOVING`, `LOADING`, `UNLOADING`, or `MAINTENANCE`.
- `battery_percentage`: positive small integer from 0 to 100; defaults to 100.

The model stores monitoring data; it does not implement shuttle movement or hardware control.

### OccupancyHistory

- `date`: date field and primary key; no date range is configured.
- `occupied_count`: positive small integer from 0 to 24.

Each snapshot stores only its date and occupied storage-count value. Pallet details and current locations are stored separately in `Pallet` and `Location`; snapshots do not retain historical pallet-to-location assignments.

The chart is historical rather than a live count. The seed command supplies reproducible sample values for seven dates.

The `create_occupancy_snapshot` Django management command creates the snapshot for the current local date and retains only the latest seven records.

The backend GitHub Actions workflow at `warehouse-api/.github/workflows/daily-occupancy-snapshot.yml` runs this command daily at **6:00 AM Asia/Kolkata**. Its cron schedule is `0 6 * * *`, with the timezone set to `Asia/Kolkata`; the workflow can also be started manually through `workflow_dispatch`. The scheduled job checks out the backend, sets up Python, installs its dependencies, and connects to the configured database using GitHub Actions secrets before creating the snapshot.

## Main workflows

### Authentication

JWT access and refresh tokens provide API authentication. Protected API requests include the access token in the Authorization header.

The frontend refreshes an expired access token when a refresh token is available. Logout asks the backend to blacklist the refresh token and clears browser credentials.

Backend permissions enforce role restrictions independently of frontend route guards.

### Pallet Loading

The load dialog collects:

- pallet number
- barcode
- product name
- quantity
- destination storage location

The backend validates uniqueness, quantity, location format, and location availability. A1 and occupied locations cannot be used for storage. The operation is performed in a database transaction.

For an unloaded pallet, loading reuses the existing pallet record and clears `unloaded_at`. A new active pallet is created for a new pallet number.

### Pallet Unloading

The technician or admin selects an occupied storage location and unloads it. The API verifies that the location is storage and contains an active pallet, then:

- changes the pallet status to `UNLOADED`
- moves the pallet location to A1
- records `unloaded_at`

A1 is a transient point and is not counted as a storage location.

### Warehouse map synchronization

The map fetches locations and pallet details. An occupied location has both a red style and occupied text. A1 is visually distinct.

Current occupied locations is derived from `Location` and `Pallet`, not read from `OccupancyHistory`. For the live map and dashboard, `LocationSerializer` sets `is_occupied` by checking whether that location has a related `Pallet` with status `IN_WAREHOUSE`. The dashboard filters locations to `STORAGE`, counts those marked occupied, then calculates available locations as total storage locations minus occupied locations.

The daily snapshot command independently queries `Pallet` records with status `IN_WAREHOUSE` whose related `Location` is `STORAGE`, counts distinct locations, and saves that count in `OccupancyHistory.occupied_count`. This counts occupied storage slots, not the pallets' `quantity`; the transfer location A1 is excluded.

```text
current occupied = active pallets in 24 storage locations
current free = 24 - current occupied
```

The frontend refreshes warehouse data after operations and polls (3s intervals) while active to show changes from another session under normal network conditions.

### User administration

User management is restricted to admins. API and UI changes use role choices and Django password hashing.

The backend prevents an admin from changing their own role, deactivating themselves, or deleting themselves. A separate audit/history table for self-account attempts was not required.

## Validation and failure handling

- Quantity must be at least one.
- Pallet number and barcode must be unique.
- Location codes must identify valid locations.
- A1 cannot hold an active storage pallet.
- A storage location cannot have a second active pallet.
- Invalid, missing, expired, or unauthorized requests receive clear DRF errors.
- Loading and unloading use transactions so location and pallet changes are committed together.
- `select_for_update()` provides row-locking protection on databases that support it.
- SQLite lacks PostgreSQL-style row locking, so the conditional uniqueness constraint and transaction logic remain important safeguards.

The frontend distinguishes connection, timeout, validation, permission, and server failures where appropriate. Previously loaded data can remain visible with a refresh warning.

## Assumptions and trade-offs

- One warehouse is sufficient, so no Warehouse entity was added.
- A storage location has at most one active pallet.
- Pallet reload preserves the existing pallet record.
- Unloaded pallets return to A1 and leave active warehouse stock.
- Shuttle status is monitoring data, not remote hardware control.
- Historical occupancy values are synthetic and reproducible for the exercise.
- Browser local storage is used for demonstration JWTs. Secure HTTP-only cookies would be a different, more secure production architecture.

## Deferred work

Not implemented:

- Shuttle Operation
- Complete pallet movement-event history :- If a pallet is loaded, unloaded, re-loaded, its location and previous data
- User changing their own credentials
- A detailed audit log for warehouse

## Verification

Implementation verification is recorded across:

- Django system checks and migrations
- fresh SQLite setup and demo seeding
- repeat-seeding without destructive duplication
- backend role permissions
- load, reload, unload, and location constraints
- frontend TypeScript and production builds
- Chromium Playwright workflows
- hosted health, CORS, login, database persistence, and demo users

### Meaning of the historical occupancy chart

The historical occupancy chart shows the number of occupied storage locations on each recorded snapshot date. It does not show live occupancy and does not identify individual pallets or pallet movements. A rising value indicates that more of the 24 storage locations were occupied on that date; a falling value indicates that fewer locations were occupied.

The chart uses the snapshot's `occupied_count` and also derives free locations as `24 - occupied_count`. Utilization is the percentage of the 24 storage locations occupied on that date. Historical values may be synthetic demo data, so they explain past warehouse occupancy rather than a real-time operational status.
