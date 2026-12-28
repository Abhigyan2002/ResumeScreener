
import os

from dotenv import load_dotenv
from groq import AsyncGroq

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

if not GROQ_API_KEY:
    raise ValueError("GROQ_API_KEY is missing.")

# Asynchronous Groq client
client = AsyncGroq(api_key=GROQ_API_KEY)

MODEL = "openai/gpt-oss-120b"
