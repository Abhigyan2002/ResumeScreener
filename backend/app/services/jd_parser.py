
import logging

import pymupdf
from fastapi import UploadFile, HTTPException

logger = logging.getLogger(__name__)


def parse_jd(file: UploadFile) -> str:

    logger.info("Starting job description PDF extraction")

    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid PDF file."
        )

    try:
        with pymupdf.open(stream=file.file.read(), filetype="pdf") as doc:

            jd_text = "\n".join(
                page.get_text() for page in doc
            )

        if not jd_text.strip():
            raise HTTPException(
                status_code=422,
                detail="No readable text found in the uploaded PDF."
            )

        logger.info("Job description PDF extraction completed")
        # logger.info(f"Extracted job description text: {jd_text.strip()}...")
        return jd_text.strip()

    except HTTPException:
        raise

    except Exception:
        logger.exception("Failed to extract job description from PDF")

        raise HTTPException(
            status_code=422,
            detail="Unable to process the uploaded PDF."
        )
