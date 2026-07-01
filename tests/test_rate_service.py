import asyncio

from app.models.quote import Box
from app.services.providers.mock_provider import MockRateProvider
from app.services.rate_service import RateService


def test_compare_returns_deterministic_rates_and_summary() -> None:
    service = RateService(MockRateProvider())
    boxes = [Box(length=10, width=8, height=6, weight=5, quantity=2)]

    result = asyncio.run(service.compare(boxes))

    assert [rate.total_cost for rate in result.rates] == [15.47, 25.65, 18.67, 41.36]
    assert result.cheapest_total == 15.47
    assert result.most_expensive_total == 41.36
    assert result.total_savings == 25.89
    assert [rate.is_cheapest for rate in result.rates] == [True, False, False, False]
    assert [rate.difference_from_cheapest for rate in result.rates] == [
        0.0,
        10.18,
        3.2,
        25.89,
    ]

    assert result.shipment_summary.model_dump() == {
        "total_boxes": 1,
        "total_units": 2,
        "total_weight": 10.0,
        "total_volume": 960.0,
        "largest_box_dimensions": "10 x 8 x 6 in",
        "estimated_shipment_type": "Parcel",
    }


def test_largest_box_uses_cubic_volume() -> None:
    service = RateService(MockRateProvider())
    boxes = [
        Box(length=10, width=10, height=5, weight=4, quantity=1),
        Box(length=20, width=10, height=10, weight=8, quantity=1),
    ]

    result = asyncio.run(service.compare(boxes))

    assert result.shipment_summary.largest_box_dimensions == "20 x 10 x 10 in"

