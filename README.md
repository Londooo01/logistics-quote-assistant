# Logistics Quote Assistant

A warehouse-focused application for comparing shipping costs across multiple
boxes. The MVP uses deterministic mock rates; it does not contact real carriers.

## Current milestone

Milestone 4 adds an approved warehouse box catalog, keyboard-first entry,
service-backed live shipment summaries, and a clearer parcel-rate comparison.
No real carrier, freight, persistence, or authentication integration is active.

## Run locally

Requires Python 3.11 or newer.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-dev.txt
uvicorn app.main:app --reload
```

Open `http://127.0.0.1:8000`. The health endpoint is available at
`http://127.0.0.1:8000/api/health`.

## Tests

```powershell
pytest
```

## Architecture

- `app/api`: HTTP routes and transport concerns
- `app/models`: Pydantic request and response contracts
- `app/services`: application-level rate comparison behavior
- `app/services/providers`: swappable carrier-provider adapters
- `app/config`: application configuration
- `app/static`: the lightweight browser interface

The application will depend on the `RateProvider` abstraction rather than a
specific carrier integration. The mock provider is the only provider intended
for the MVP. `ShippoProvider` is a nonfunctional placeholder documenting the
future integration boundary.
