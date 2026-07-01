from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_dashboard_is_served() -> None:
    response = client.get("/")

    assert response.status_code == 200
    assert "Logistics Quote Assistant" in response.text
    assert "Add box" in response.text
    assert "Compare rates" in response.text


def test_box_entry_script_is_served() -> None:
    response = client.get("/static/app.js")

    assert response.status_code == 200
    assert "function addBox" in response.text
    assert "/api/boxes/catalog" in response.text


def test_health_check() -> None:
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json() == {
        "status": "ok",
        "service": "Logistics Quote Assistant",
        "version": "0.1.0",
    }


def test_compare_rates_endpoint() -> None:
    response = client.post(
        "/api/quotes/compare",
        json={
            "boxes": [
                {
                    "length": 10,
                    "width": 8,
                    "height": 6,
                    "weight": 5,
                    "quantity": 2,
                }
            ]
        },
    )

    assert response.status_code == 200
    assert len(response.json()["rates"]) == 4
    assert response.json()["shipment_summary"]["estimated_shipment_type"] == "Parcel"


def test_compare_rates_rejects_invalid_boxes() -> None:
    response = client.post(
        "/api/quotes/compare",
        json={
            "boxes": [
                {
                    "length": 0,
                    "width": 8,
                    "height": 6,
                    "weight": 5,
                    "quantity": 0,
                }
            ]
        },
    )

    assert response.status_code == 422


def test_approved_box_catalog() -> None:
    response = client.get("/api/boxes/catalog")

    assert response.status_code == 200
    assert response.json() == [
        {
            "code": "small_mailer",
            "name": "Small Mailer",
            "length": 8.0,
            "width": 6.0,
            "height": 2.0,
        },
        {
            "code": "box_12_10_8",
            "name": "12 x 10 x 8",
            "length": 12.0,
            "width": 10.0,
            "height": 8.0,
        },
        {
            "code": "box_16_12_10",
            "name": "16 x 12 x 10",
            "length": 16.0,
            "width": 12.0,
            "height": 10.0,
        },
        {
            "code": "box_18_12_12",
            "name": "18 x 12 x 12",
            "length": 18.0,
            "width": 12.0,
            "height": 12.0,
        },
        {
            "code": "box_24_18_12",
            "name": "24 x 18 x 12",
            "length": 24.0,
            "width": 18.0,
            "height": 12.0,
        },
    ]


def test_shipment_summary_endpoint() -> None:
    response = client.post(
        "/api/quotes/summary",
        json={
            "boxes": [
                {
                    "length": 12,
                    "width": 10,
                    "height": 8,
                    "weight": 7.5,
                    "quantity": 3,
                }
            ]
        },
    )

    assert response.status_code == 200
    assert response.json() == {
        "total_boxes": 1,
        "total_units": 3,
        "total_weight": 22.5,
        "total_volume": 2880.0,
        "largest_box_dimensions": "12 x 10 x 8 in",
        "estimated_shipment_type": "Parcel",
    }
