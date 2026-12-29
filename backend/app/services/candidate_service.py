
from app.core.llm_config import client, MODEL
from app.schemas.candidate import CandidateOverallResponseSchema, CandidateResponseSchema
from app.schemas.common import ResponseSchema
from app.services.llm_service import generate_structured_output

async def generate_final_response_candidate(
    results: list[ResponseSchema]|list[CandidateResponseSchema]
)->CandidateOverallResponseSchema:
    schema=CandidateOverallResponseSchema
    prompt = f"""
        You are an expert HR assistant. You have been provided with the results of multiple candidates' resumes analyzed against a job description. Your task is to generate a final response that includes a suggestion for the candidate to how to improve their resume to match the job description. The suggestion should be based on the analysis results provided. There can be multiple resume versions of the same candidate. Please provide your suggestion in a concise manner, highlighting the strengths and weaknesses available in each resumes and how can they make one resume which would be suitable for the job that can include the pros already present in the resumes. You can also suggest to expand their knowledge in certain areas if required. You should suggest one resume of the candidate which would be suitable for the job among what is already available. If you detect multiple candidate resumes then point that out including the number of unique candidates based on the name and then also suggest which resume would be most suitable per candidate. Your response should be structured strictly in the given JSON format:
        {schema.model_json_schema()}. Do not provide any additional information or explanations outside the JSON structure.
        
        These are the results of the candidates' resume analysis:
        {results}
    """
    response= await generate_structured_output(
        prompt=prompt,
        schema=schema.model_json_schema()
    )
    result=schema.model_validate_json(response)
    return result
    