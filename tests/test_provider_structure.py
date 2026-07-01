import asyncio

import pytest

from app.services.providers.mock_provider import MockRateProvider
from app.services.providers.shippo_provider import ShippoProvider
from app.services.rate_service import RateService


def test_rate_service_accepts_mock_provider() -> None:
    provider = MockRateProvider()

    service = RateService(provider)

    assert service.provider is provider
    assert service.provider.name == "mock"


def test_shippo_provider_is_an_explicit_placeholder() -> None:
    provider = ShippoProvider()

    with pytest.raises(NotImplementedError, match="outside the MVP"):
        asyncio.run(provider.get_rates([]))
