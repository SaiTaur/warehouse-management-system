# Design decisions

## Interpretation and assumptions
- The floor is a 5×5 coordinate grid. A1 is marked as transfer point and excluded from the 24-slot storage capacity. Each storage location holds at most one pallet.
- Load is an atomic application operation representing palletization at A1 and immediate shuttle transfer. Unload deletes the stock record after the pallet returns to A1; there is no persistent A1 tray.
- Pallet number and barcode are globally unique; quantity must be a positive whole number. Location codes are case-normalized.
- All roles can read locations and shuttle status. Only admin/technician can mutate stock; admin/auditor can read dashboard; admin alone can manage users. The backend is authoritative for these rules.
- Polling every four seconds meets the five-second cross-session visibility requirement under normal local/network conditions.

## Architecture and data
React/Vite UI calls a Django REST Framework API using JWT bearer tokens. Django ORM persists locations, pallets, shuttle telemetry, user role profiles and occupancy snapshots. SQLite is used by default locally; `DATABASE_URL` selects PostgreSQL for hosting.
- Location has unique grid code and transfer flag.
- Pallet has unique number/barcode and one-to-one location relation.
- UserProfile stores one of admin/auditor/technician.
- Shuttle stores identifier, status and battery percentage.
- OccupancySnapshot stores one daily occupied/free sample.

## Validation and failure handling
Backend rejects A1 as a storage destination, unknown locations, duplicate pallet numbers/barcodes, occupied destinations, missing fields and non-positive quantities. Atomic transactions and row-level select-for-update are used around stock writes (SQLite itself does not provide PostgreSQL-equivalent row locks). Unload from an empty location returns conflict. Errors are returned as actionable HTTP responses. Client refreshes state after successful operations and polls in the background.

## History definition
Seven deterministic synthetic daily snapshots are seeded relative to the seed date, one point per day, with occupied counts `[9,11,10,13,12,14,12]` and free count `24 - occupied`. They demonstrate chart rendering and reproducible evaluation; they are not reconstructed historical inventory events. The live summary is calculated from current pallet rows, and the current-day synthetic point may not equal live occupancy.

## Trade-offs / deferred work
This is an assessment-scale system: one shuttle, synchronous operations, polling, simple JWT access tokens and no physical automation. Refresh tokens are available from SimpleJWT but the UI currently relies on the eight-hour access token. No audit-event ledger, barcode scanner integration, pagination, password-reset email flow, refresh-token rotation UI, or WebSocket transport. A production system should add audit events, stronger token lifecycle, rate limiting, robust password policy, database-backed role provisioning, operational monitoring and backup/restore.
