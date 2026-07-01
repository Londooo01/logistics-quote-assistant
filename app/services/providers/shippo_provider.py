from collections.abc import Sequence

from app.models.quote import Box, ProviderRate
from app.services.providers.base import RateProvider


class ShippoProvider(RateProvider):
    """Placeholder for a future Shippo adapter; not used by the MVP."""

    @property
    def name(self) -> str:
        return "shippo"

    async def get_rates(self, boxes: Sequence[Box]) -> list[ProviderRate]:
        raise NotImplementedError("Shippo integration is outside the MVP scope.")

