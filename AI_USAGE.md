# AI Usage

## Tools used

AI assistance was used during development and debugging. The tools included:

- ChatGPT Free Plan
- Google Gemini Free Plan
- GPT-6 LUNA model in GITHUB COPILOT free plan

## Tasks supported

AI assistance helped with:

- My understanding of assignment
- Designing database models and relationships
- Planning DRF serializers, views, and permissions
- Validation and Debugging pallet load, reload, and unload operations
- Generating boilerplate code for UI repository
- Implementing authentication workflow boilerplate code
- Creating Playwright test scenarios
- Preparing README.md and DESIGN.md

## How outputs were checked

AI-generated code was verified through logic inspection and commands.

Checks included:

- For backend repository command to check:-`python manage.py check`
- Django migration commands on local and temporary SQLite databases
- repeat execution of `python manage.py seed_demo_data`
- checking location, pallet, shuttle, user, and history counts
- For frontend repository command to check:- `npx tsc -b`
- Frontend builds :- `npm run build`
- Django API and browser testing
- Playwright test execution
- Review of backend routes and permission classes against frontend routes

## Concrete corrections

Multiple AI suggestions were corrected during implementation:

- Decisions related to model implementations on Pallets, User, Occupancy_History
- Loading Pallet accepting all five technician-entered fields in one operation.
- Unloading Pallet identifies the pallet through the selected storage location.
- A1 is not counted as storage capacity.
- A separate Warehouse table was omitted because the brief describes one warehouse only.
- Current occupancy is derived from active pallets; OccupancyHistory stores separate snapshots, instead of a separate table.
- Reloading reuses an existing unloaded pallet instead of creating a duplicate.

## Remaining uncertainty

- USER management can be restricted/allowed to anyone
- Many warehouses if there then it will be big project
- Pallets are assumed to have 1 type product only
- 
