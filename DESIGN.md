# Design Notes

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

`User` extends Django's `AbstractUser` and adds a `role` field with `ADMIN`, `AUDITOR`, or `TECHNICIAN`.

Passwords are stored using Django password hashing. API responses do not expose password values.

### Location

`Location` stores a row and column and derives its code from those values, such as `B2`. A database uniqueness constraint prevents duplicate row-column combinations.

A1 is marked `TRANSFER`; every other location is marked `STORAGE`.

### Pallet

A pallet has a separate Django database `id` and a user-entered `pallet_number`. This keeps the internal record identifier distinct from the warehouse-visible pallet number.

It stores:

- pallet number
- barcode
- product name
- quantity
- current location
- active/unloaded status
- loaded timestamp
- unloaded timestamp

Pallet number and barcode are unique. A conditional database constraint allows at most one pallet with status `IN_WAREHOUSE` at a location.

### Shuttle

The `Shuttle` model stores its identifier, status, and battery percentage. This brief did not require shuttle movement or hardware control.

### OccupancyHistory

`OccupancyHistory` stores a date and an occupied storage-count snapshot. It is separate from current warehouse occupancy:

```text
current occupied = active pallets in 24 storage locations
current free = 24 - current occupied
```

The chart is historical rather than a live count. The seed command supplies reproducible sample values for seven dates. The documented snapshot date and record meaning should be kept separate from a live warehouse map.

If a daily snapshot is generated, only the storage count is recorded; pallet-level details remain in the pallet and location tables.

## Main workflows

### Authentication

JWT access and refresh tokens provide API authentication. Protected API requests include the access token in the Authorization header.

The frontend refreshes an expired access token when a refresh token is available. Logout asks the backend to blacklist the refresh token and clears browser credentials.

Backend permissions enforce role restrictions independently of frontend route guards.

### Loading

The load dialog collects:

- pallet number
- barcode
- product name
- quantity
- destination storage location

The backend validates uniqueness, quantity, location format, and location availability. A1 and occupied locations cannot be used for storage. The operation is performed in a database transaction.

For an unloaded pallet, loading reuses the existing pallet record and clears `unloaded_at`. A new active pallet is created for a new pallet number.

### Unloading

The technician or admin selects an occupied storage location and unloads it. The API verifies that the location is storage and contains an active pallet, then:

- changes the pallet status to `UNLOADED`
- moves the pallet location to A1
- records `unloaded_at`

A1 is a transient point and is not counted as a storage location.

### Warehouse map synchronization

The map fetches locations and pallet details. An occupied location has both a red style and occupied text/state. A1 is visually distinct.

The frontend refreshes warehouse data after operations and can poll while active to show changes from another session under normal network conditions.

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

- physical shuttle integration
- shuttle movement animation
- complete pallet movement-event history
- two-person approval for administrator changes
- a production audit log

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
