from fastapi import APIRouter

from app.models.quote import QuoteRequest, QuoteResponse, ShipmentSummary
from app.services.providers.mock_provider import MockRateProvider
from app.services.rate_service import RateService

router = APIRouter(prefix="/quotes", tags=["quotes"])
rate_service = RateService(MockRateProvider())


@router.post("/compare", response_model=QuoteResponse)
async def compare_rates(request: QuoteRequest) -> QuoteResponse:
    return await rate_service.compare(request.boxes)


@router.post("/summary", response_model=ShipmentSummary)
async def summarize_shipment(request: QuoteRequest) -> ShipmentSummary:
    return rate_service.summarize(request.boxes)
