from pydantic import BaseModel, Field


class ApprovedBox(BaseModel):
    code: str = Field(pattern=r"^[a-z0-9_]+$")
    name: str
    length: float = Field(gt=0)
    width: float = Field(gt=0)
    height: float = Field(gt=0)

