from abc import ABC, abstractmethod
from collections.abc import Sequence

from app.models.quote import Box, ProviderRate


class RateProvider(ABC):
    """Contract implemented by shipping-rate providers."""

    @property
    @abstractmethod
    def name(self) -> str:
        """Return the provider's stable identifier."""

    @abstractmethod
    async def get_rates(self, boxes: Sequence[Box]) -> list[ProviderRate]:
        """Return normalized rates for the supplied boxes."""
