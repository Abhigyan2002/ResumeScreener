# TalentLens – AI-Powered Resume Screening Platform

TalentLens is an AI-powered resume screening platform designed to simplify the recruitment process by analysing resumes against job descriptions and helping recruiters identify suitable candidates.

## Project Structure

```text
Resume Screener/
├── frontend/       # React + Vite frontend
├── backend/        # Python + FastAPI backend
└── README.md
```

## Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) (includes npm)
- [Python](https://www.python.org/) 3.12 or later
- [uv](https://docs.astral.sh/uv/) – Python package and environment manager

## Getting Started

Clone the repository:

```bash
git clone <repository-url>
cd "Resume Screener"
```

### 1. Run the Frontend

Navigate to the frontend directory:

```bash
cd frontend
```

Install the dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

### 2. Run the Backend

Open a separate terminal and navigate to the backend directory:

```bash
cd backend
```

Install the Python dependencies and create the virtual environment:

```bash
uv sync
```

Start the FastAPI development server:

```bash
uv run fastapi dev app/main.py
```

The backend API will be available at:

```text
http://localhost:8000
```

FastAPI interactive API documentation:

```text
http://localhost:8000/docs
```

## Environment Variables

Create a `.env` file inside the `backend/` directory and configure the required environment variables.

```env
GROQ_API_KEY=your_api_key_here
```

Do not commit API keys or other sensitive credentials to the repository.

## Tech Stack

**Frontend**
- React
- Vite
- Tailwind CSS
- Axios
- React Router

**Backend**
- Python
- FastAPI
- PyMuPDF
- Pydantic
- Groq API

---

*More features and documentation will be added as the project evolves.*