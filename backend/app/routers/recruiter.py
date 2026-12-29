import logging
from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from app.services.candidate_service import analyze_resume_with_text_jd, analyze_resume_with_pdf_jd

logger = logging.getLogger(__name__)
router=APIRouter()

@router.post("/analyze/text_r")
async def analyze_resume(
    resume: list[UploadFile] = File(...),
    job_description: str = Form(...)
):
    """
    Analyze a candidate's resume against a job description (in text format).
    """
    logger.info("Candidate resume analysis requested. Received job description in text format")
    try: 
        result = await analyze_resume_with_text_jd(
            resume,
            job_description,
            sender="r"
        )
        logger.info("Candidate resume analysis completed successfully")
        return {
            "success": True,
            "data":result
        }
    except HTTPException:
        raise 
    except Exception:
        logger.exception("Error occurred while handling resume analysis")
        raise HTTPException(
            status_code=500,
            detail="Unable to analyze resume. Please try again later"
        )

@router.post("/analyze/pdf_r")
async def analyze_resume(
    resume: list[UploadFile] = File(...),
    job_description: UploadFile = File(...)
):
    """
    Analyze a candidate's resume against a job description (in PDF format).
    """
    logger.info("Candidate resume analysis requested. Received job description in text format")
    try: 
        result = await analyze_resume_with_pdf_jd(
            resume,
            job_description,
            sender="r"
        )
        logger.info("Candidate resume analysis completed successfully")
        return {
            "success": True,
            "data":result
        }
    except HTTPException:
        raise 
    except Exception:
        logger.exception("Error occurred while handling resume analysis")
        raise HTTPException(
            status_code=500,
            detail="Unable to analyze resume. Please try again later"
        )
    
    