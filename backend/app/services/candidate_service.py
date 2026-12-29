
import logging

from fastapi import UploadFile

from app.services.resume_parser import parse_resume
from app.services.jd_parser import parse_jd
from app.services.llm_service import find_score
from app.services.recruiter_service import generate_final_response

logger = logging.getLogger(__name__)


async def analyze_resume_with_text_jd(
    resumes: list[UploadFile],
    job_description: str,
    sender: str = "c"
):
    logger.info("Candidate analysis with text JD started")
    results=[]
    for resume in resumes:
        
        try:
            resume_text = parse_resume(resume)

            result = await find_score(
                resume=resume_text,
                job_description=job_description,
                sender=sender
            )

            logger.info("Resume {resume.filename} analysis completed")
            results.append(result)
            
        except Exception:
            logger.exception("Candidate analysis with text JD failed")
            raise
    if sender == "r":
        final_result = await generate_final_response(
            results
        )
        results.append(final_result)
    return results

async def analyze_resume_with_pdf_jd(
    resumes: list[UploadFile],
    job_description: UploadFile,
    sender:str = "c"
):
    logger.info("Candidate analysis with PDF JD started")
    results = []
    for resume in resumes:
        try:
            resume_text = parse_resume(resume)
            jd_text = parse_jd(job_description)

            result = await find_score(
                resume=resume_text,
                job_description=jd_text,
                sender=sender
            )

            logger.info("Resume {resume.filename} analysis completed")
            results.append(result)
    
        except Exception:
            logger.exception("Candidate analysis with PDF JD failed")
            raise
    if sender == "r":
        final_result = await generate_final_response(
            results
        )
        results.append(final_result)
    return results
