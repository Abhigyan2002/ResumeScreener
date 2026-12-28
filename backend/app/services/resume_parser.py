
import logging

import pymupdf
from fastapi import UploadFile, HTTPException

logger = logging.getLogger(__name__)


def parse_resume(file: UploadFile) -> str:

    logger.info("Starting resume PDF extraction")

    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid PDF file."
        )

    try:
        with pymupdf.open(stream=file.file.read(), filetype="pdf") as doc:

            resume_text = "\n".join(
                page.get_text() for page in doc
            )

        if not resume_text.strip():
            raise HTTPException(
                status_code=422,
                detail="No readable text found in the uploaded PDF."
            )

        logger.info("Resume PDF extraction completed")
        # logger.info(f"Extracted resume text: {resume_text.strip()}...")
        return resume_text.strip()

    except HTTPException:
        raise

    except Exception:
        logger.exception("Failed to extract resume from PDF")

        raise HTTPException(
            status_code=422,
            detail="Unable to process the uploaded PDF."
        )
