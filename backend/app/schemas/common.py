
from pydantic import BaseModel, ConfigDict, Field


class JD(BaseModel):
    model_config = ConfigDict(extra="forbid")

    role: str
    preferred_qualification: str
    required_skills: list[str]
    experience_required: str


class Resume(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str
    phone: str
    education: str
    experience: str
    technical_skills: list[str]
    certifications: list[str]


class ResponseSchema(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str
    matching_score: int = Field(ge=0, le=100)
    pros: list[str]
    cons: list[str]
    confidence_level: int = Field(ge=0, le=100)
    fileName: str
