from collections.abc import Sequence

from app.models.quote import (
    Box,
    ComparedRate,
    QuoteResponse,
    ShipmentSummary,
)
from app.services.providers.base import RateProvider


class RateService:
    """Coordinates rate comparisons through a replaceable provider."""

    def __init__(self, provider: RateProvider) -> None:
        self._provider = provider

    @property
    def provider(self) -> RateProvider:
        return self._provider

    async def compare(self, boxes: Sequence[Box]) -> QuoteResponse:
        provider_rates = await self._provider.get_rates(boxes)
        cheapest_total = min(rate.total_cost for rate in provider_rates)
        most_expensive_total = max(rate.total_cost for rate in provider_rates)

        compared_rates = [
            ComparedRate(
                **rate.model_dump(),
                difference_from_cheapest=round(rate.total_cost - cheapest_total, 2),
                is_cheapest=rate.total_cost == cheapest_total,
            )
            for rate in provider_rates
        ]

        return QuoteResponse(
            shipment_summary=self.summarize(boxes),
            rates=compared_rates,
            cheapest_total=cheapest_total,
            most_expensive_total=most_expensive_total,
            total_savings=round(most_expensive_total - cheapest_total, 2),
        )

    @staticmethod
    def summarize(boxes: Sequence[Box]) -> ShipmentSummary:
        largest_box = max(boxes, key=lambda box: box.length * box.width * box.height)
        total_units = sum(box.quantity for box in boxes)

        return ShipmentSummary(
            total_boxes=len(boxes),
            total_units=total_units,
            total_weight=round(sum(box.weight * box.quantity for box in boxes), 2),
            total_volume=round(
                sum(box.length * box.width * box.height * box.quantity for box in boxes),
                2,
            ),
            largest_box_dimensions=(
                f"{largest_box.length:g} x {largest_box.width:g} x {largest_box.height:g} in"
            ),
            estimated_shipment_type="Parcel",
        )
