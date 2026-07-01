# 📦 Logistics Quote Assistant

A FastAPI application inspired by real warehouse shipping workflows that helps warehouse employees compare parcel shipping costs, summarize shipments, and prepare shipping quotes more efficiently.

> Built from experience working as a Shipping Supervisor to reduce repetitive data entry and simplify shipping decisions.

---

## Problem

Warehouse employees often need to:

- Enter multiple box sizes manually
- Compare several carrier options
- Calculate shipment totals
- Determine the most cost-effective shipping method

This project streamlines that workflow while providing an architecture that can later integrate with real carrier APIs like Shippo.

---

## Features

### 📦 Multi-Box Shipment Entry

- Multiple box configurations
- Quantity support
- Approved packaging templates
- Keyboard-first workflow
- Inline validation

### 📊 Live Shipment Summary

- Total box configurations
- Total packages
- Total shipment weight
- Cubic volume
- Largest package
- Estimated shipment type
- Cheapest carrier
- Estimated savings

### 🚚 Carrier Comparison

- USPS Ground
- USPS Priority
- UPS Ground
- UPS 2 Day

Displays:

- Estimated cost
- Difference from cheapest option
- Cheapest carrier highlighting
- Total savings

---

## Architecture

```text
Browser UI
      │
FastAPI API
      │
Shipment Service
      │
Rate Service
      │
Rate Provider
 ┌──────────────┐
 │ Mock Provider│
 │ Shippo (Future)
 └──────────────┘
```

Business logic is isolated from carrier implementations using a Provider pattern so future integrations can replace mock pricing without changing the frontend.

---

## Tech Stack

- Python
- FastAPI
- Pydantic
- HTML
- CSS
- JavaScript
- Pytest

---

## Screenshots

(Add dashboard screenshots here.)

---

## Running Locally

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
uvicorn app.main:app --reload
```

Application:

http://127.0.0.1:8000

Health Endpoint:

http://127.0.0.1:8000/api/health

---

## Roadmap

- Real Shippo integration
- Freight / pallet workflow
- Parcel vs freight recommendations
- Quote history
- Packaging optimization
- Customer and order management
- Analytics dashboard

---

## Why I Built This

I built this project after repeatedly comparing shipping quotes in my day-to-day warehouse work.

Rather than creating a generic shipping calculator, I wanted to design software around a real operational workflow and build it using maintainable software architecture that can evolve from mock pricing to real carrier integrations.
