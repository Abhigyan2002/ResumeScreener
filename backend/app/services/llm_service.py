
import asyncio
import logging

from app.core.llm_config import client, MODEL
from app.schemas.common import JD, Resume, ResponseSchema
from app.schemas.candidate import CandidateResponseSchema

logger = logging.getLogger(__name__)


async def generate_structured_output(
    prompt: str,
    schema: dict
) -> str:
    """Generate a JSON response from the LLM."""

    response = await client.chat.completions.create(
        model=MODEL,
        messages=[
            {
                "role": "system",
                "content": (
                    "You are an expert HR assistant. "
                    "Return only valid JSON matching the requested schema."
                )
            },
            {
                "role": "user",
                "content": f"""
                {prompt}

                Required JSON schema:
                {schema}
                """
            }
        ],
        response_format={"type": "json_object"}
    )

    return response.choices[0].message.content


async def find_score(
    resume: str,
    job_description: str,
    fileName: str,
    sender: str = "c",
) -> ResponseSchema|CandidateResponseSchema:

    logger.info("Starting resume matching analysis")

    try:
        # Stage 1: Extract structured information from JD
        jd_prompt = f"""
        Extract the relevant information from this job description.

        Job Description:
        {job_description}
        """

        # Stage 2: Extract structured information from resume
        resume_prompt = f"""
        Extract the relevant information from this resume.

        Resume:
        {resume}
        """

        # Execute both independent extraction calls concurrently
        jd_json, resume_json = await asyncio.gather(
            generate_structured_output(
                jd_prompt,
                JD.model_json_schema()
            ),
            generate_structured_output(
                resume_prompt,
                Resume.model_json_schema()
            )
        )

        # Validate extracted information
        jd_data = JD.model_validate_json(jd_json)
        resume_data = Resume.model_validate_json(resume_json)

        logger.info("JD and resume extraction completed")

        # Stage 3: Compare the structured information
        
        comparison_prompt = f"""
        You are a strict, objective and evidence-based technical
        recruitment evaluation engine.

        Your task is to evaluate how well a candidate's resume
        matches a given job description.

        JOB DESCRIPTION:
        {jd_data.model_dump_json(indent=2)}

        CANDIDATE RESUME:
        {resume_data.model_dump_json(indent=2)}
        
        CANDIDATE RESUME FILE NAME:
        {fileName}

        ========================================
        SCORING METHODOLOGY
        ========================================

        Calculate the final matching score using these fixed weights:

        1. Required technical skills: 40 points
        2. Relevant experience and projects: 25 points
        3. Educational qualifications: 15 points
        4. Preferred qualifications: 10 points
        5. Additional relevant skills: 10 points

        TOTAL: 100 points

        EVALUATION RULES:

        1. REQUIRED TECHNICAL SKILLS (40 POINTS)
        - Evaluate each required skill individually.
        - Full credit requires demonstrated proficiency.
        - Partial credit may be awarded for closely related
          or transferable skills.
        - Do not treat knowledge of one programming language
          as proficiency in another.
        - Missing core requirements must significantly
          affect this category.

        2. RELEVANT EXPERIENCE AND PROJECTS (25 POINTS)
        - Evaluate professional experience, internships
        and academic projects.
        - Consider relevance to the responsibilities in the JD.
        - Fresh graduates must not automatically be penalised
        for lacking professional experience.
        - Give credit for relevant project work.

        3. EDUCATIONAL QUALIFICATIONS (15 POINTS)
        - Evaluate the degree and field of study.
        - Award credit based on the qualifications requested
        in the JD.

        4. PREFERRED QUALIFICATIONS (10 POINTS)
        - Evaluate preferred skills separately from mandatory skills.
        - Missing preferred skills must not be penalised
        as heavily as missing required skills.

        5. ADDITIONAL RELEVANT SKILLS (10 POINTS)
        - Award credit for additional skills that are genuinely
        relevant to the position.
        - Do not award duplicate credit for the same competency.

        ========================================
        CONSISTENCY RULES
        ========================================

        - Base every evaluation on evidence in the resume.
        - Never invent qualifications, experience or skills.
        - Do not assume that an unmentioned skill is present.
        - Distinguish between demonstrated proficiency,
        basic familiarity and transferable knowledge.
        - Apply the same scoring methodology to every candidate.
        - Do not inflate scores to make candidates appear suitable.
        - Ensure the final score equals the sum of all five
        category scores.
        - Round the final score to the nearest integer.

        ========================================
        OUTPUT REQUIREMENTS
        ========================================

        matching_score:
        An integer between 0 and 100 representing the
        weighted evaluation.

        pros:
        List the candidate's strongest relevant qualifications.

        cons:
        List missing or insufficient qualifications that
        negatively affect the score.

        confidence_level:
        An integer between 0 and 100 representing confidence
        in the evaluation based on the completeness and
        reliability of the available information.

        """
        if sender == "c":
            response_schema = CandidateResponseSchema
            comparison_prompt +="""
                suggestions:
                A list of strings providing actionable suggestion for the candidate to improve their resume score and increase their chances of being schortlisted based on the specific job description uploaded. Each suggestion should be concise, practical, and directly related to the candidate's qualifications and experience as presented in the resume. Avoid generic advice; focus on specific areas where the candidate can enhance their resume to better align with the job requirements.
            """
            
        else:
            response_schema = ResponseSchema
        comparison_prompt += f"""Strictly adhere to the following JSON schema for your response: {response_schema.model_json_schema()}"""
        
        result_json = await generate_structured_output(
            comparison_prompt,
            response_schema.model_json_schema()
        )

        # Validate final response
        result = response_schema.model_validate_json(result_json)

        logger.info("Resume matching analysis completed successfully")

        return result

    except Exception:
        logger.exception("Resume matching analysis failed")
        raise
