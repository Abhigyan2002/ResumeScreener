
from pydantic import BaseModel


class RecruiterSuggestionSchema(BaseModel):
    comments: str
