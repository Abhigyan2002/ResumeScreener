
from pydantic import BaseModel, ConfigDict, Field
from app.schemas.common import ResponseSchema

class CandidateResponseSchema(BaseModel):
    responseSchema:ResponseSchema
    suggestions: list[str]
