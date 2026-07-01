from fastapi import APIRouter

from app.config.box_catalog import APPROVED_BOXES
from app.models.box_catalog import ApprovedBox

router = APIRouter(prefix="/boxes", tags=["boxes"])


@router.get("/catalog", response_model=list[ApprovedBox])
async def get_box_catalog() -> tuple[ApprovedBox, ...]:
    return APPROVED_BOXES

