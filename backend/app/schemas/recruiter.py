
from pydantic import BaseModel


class RecruiterSuggestionSchema(BaseModel):
    comments: str
    ranking_suggestions: list[str]
