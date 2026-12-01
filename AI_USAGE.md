# AI Usage

## Tools used

AI assistance was used during development and debugging. The tools included:

- ChatGPT
- Google Gemini
- GitHub Copilot/Copilot SDK in VS Code
- Playwright and Django/React tooling for verification

The attached AI chat export was used as implementation history and to identify earlier design decisions. It was not treated as authoritative evidence of final behavior; repository code was inspected before documentation was written.

## Tasks supported

AI assistance helped with:

- interpreting the warehouse brief
- designing Django models and relationships
- planning DRF serializers, views, JWT authentication, and role permissions
- adding the separate pallet number and barcode fields
- implementing and debugging pallet load, reload, and unload operations
- choosing database-backed 5x5 locations and daily occupancy snapshots
- building a responsive React feature structure
- planning role-based navigation and shared warehouse data
- creating Playwright test scenarios
- debugging migrations, circular imports, token refresh, CORS, seeding, and deployment configuration
- preparing README and design text

## How outputs were checked

AI-generated code was verified through repository inspection and direct commands rather than accepted solely on appearance.

Recorded checks included:

- `python manage.py check`
- Django migration commands on local and temporary SQLite databases
- repeat execution of `python manage.py seed_demo_data`
- checking location, pallet, shuttle, user, and history counts
- `npx tsc -b`
- Vite frontend builds
- Django API and browser testing
- Playwright Chromium test execution
- review of backend routes and permission classes against frontend routes

The final submitted commit must contain the exact source and documentation described by this file.

## Concrete corrections

Several AI suggestions were corrected during implementation:

- The database primary key is not the user-facing pallet number; a separate unique pallet number field was added.
- Loading accepts all five technician-entered fields in one operation.
- Unloading identifies the pallet through the selected storage location.
- A1 is not counted as storage capacity.
- A separate Warehouse table was omitted because the brief describes one warehouse.
- Current occupancy is derived from active pallets; OccupancyHistory stores separate snapshots.
- Reloading reuses an existing unloaded pallet instead of creating a duplicate.
- Shuttle control endpoints were not added because the brief requires monitoring only.
- Demo passwords are supplied through environment variables and are not committed.
- Backend permission checks remain independent of React route hiding.

Earlier conversation outputs that suggested overcomplicated or incorrect behavior were checked against the actual source before changes were retained.

## Testing honesty

This document does not claim that every Playwright scenario passed unless an execution report was actually generated and reviewed.

The suite should be reported with:

- the executed Playwright command
- pass/fail counts
- generated JSON and HTML report paths
- failing or skipped scenarios
- known reproducibility gaps

Similarly, local success does not prove hosted success. Hosted CORS, allowed hosts, database persistence, secrets, and demo accounts must be verified separately.

## Remaining uncertainty

The final submission should confirm:

- the exact frontend and backend hosted URLs
- the exact committed UI and API SHAs
- the final Playwright pass/fail result
- whether the hosted database seed is persistent and reproducible
- whether hosted CORS and JWT refresh/logout behavior work in the browser
- whether every Playwright environment variable is supplied correctly

Any unfinished or deployment-specific limitation should be disclosed honestly in the UI README and submission form.
