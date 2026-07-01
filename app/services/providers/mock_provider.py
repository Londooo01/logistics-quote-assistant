from collections.abc import Sequence

from app.models.quote import Box, ProviderRate
from app.services.providers.base import RateProvider


class MockRateProvider(RateProvider):
    """Deterministic parcel pricing used only for the MVP."""

    _SERVICES = (
        ("usps_ground", "USPS", "Ground", 4.25, 0.62, 0.0008, False),
        ("usps_priority", "USPS", "Priority", 8.15, 0.82, 0.0012, False),
        ("ups_ground", "UPS", "Ground", 6.10, 0.58, 0.0007, True),
        ("ups_2_day", "UPS", "2 Day", 14.25, 1.18, 0.0011, True),
    )

    @property
    def name(self) -> str:
        return "mock"

    async def get_rates(self, boxes: Sequence[Box]) -> list[ProviderRate]:
        rates: list[ProviderRate] = []

        for code, carrier, service, base, weight_rate, volume_rate, use_dim_weight in self._SERVICES:
            total = sum(
                self._price_box(
                    box,
                    base=base,
                    weight_rate=weight_rate,
                    volume_rate=volume_rate,
                    use_dim_weight=use_dim_weight,
                )
                * box.quantity
                for box in boxes
            )
            rates.append(
                ProviderRate(
                    service_code=code,
                    carrier=carrier,
                    service=service,
                    total_cost=round(total, 2),
                )
            )

        return rates

    @staticmethod
    def _price_box(
        box: Box,
        *,
        base: float,
        weight_rate: float,
        volume_rate: float,
        use_dim_weight: bool,
    ) -> float:
        volume = box.length * box.width * box.height
        dimensional_weight = volume / 139
        billable_weight = max(box.weight, dimensional_weight) if use_dim_weight else box.weight
        return base + (billable_weight * weight_rate) + (volume * volume_rate)
