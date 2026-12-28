
import logging

from fastapi import UploadFile

from app.services.resume_parser import parse_resume
from app.services.jd_parser import parse_jd
from app.services.llm_service import find_score

logger = logging.getLogger(__name__)


async def analyze_resume_with_text_jd(
    resume: UploadFile,
    job_description: str
):
    logger.info("Candidate analysis with text JD started")

    try:
        resume_text = parse_resume(resume)

        result = await find_score(
            resume=resume_text,
            job_description=job_description
        )

        logger.info("Candidate analysis completed")
        return result

    except Exception:
        logger.exception("Candidate analysis with text JD failed")
        raise


async def analyze_resume_with_pdf_jd(
    resume: UploadFile,
    job_description: UploadFile
):
    logger.info("Candidate analysis with PDF JD started")

    try:
        resume_text = parse_resume(resume)
        jd_text = parse_jd(job_description)

        result = await find_score(
            resume=resume_text,
            job_description=jd_text
        )

        logger.info("Candidate analysis completed")
        return result

    except Exception:
        logger.exception("Candidate analysis with PDF JD failed")
        raise
