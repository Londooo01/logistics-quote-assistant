from typing import Literal

from pydantic import BaseModel, Field


class Box(BaseModel):
    length: float = Field(gt=0)
    width: float = Field(gt=0)
    height: float = Field(gt=0)
    weight: float = Field(gt=0)
    quantity: int = Field(ge=1)


class QuoteRequest(BaseModel):
    boxes: list[Box] = Field(min_length=1)


class ShipmentSummary(BaseModel):
    total_boxes: int
    total_units: int
    total_weight: float
    total_volume: float
    largest_box_dimensions: str
    estimated_shipment_type: Literal["Parcel"]


class ProviderRate(BaseModel):
    service_code: str
    carrier: str
    service: str
    total_cost: float


class ComparedRate(ProviderRate):
    difference_from_cheapest: float
    is_cheapest: bool


class QuoteResponse(BaseModel):
    shipment_summary: ShipmentSummary
    rates: list[ComparedRate]
    cheapest_total: float
    most_expensive_total: float
    total_savings: float

