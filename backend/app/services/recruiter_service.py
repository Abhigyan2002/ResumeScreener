from app.schemas.recruiter import RecruiterSuggestionSchema
from app.core.llm_config import client, MODEL
from app.schemas.candidate import CandidateResponseSchema
from app.schemas.common import ResponseSchema
from app.services.llm_service import generate_structured_output

async def generate_final_response_recruiter(
    results: list[ResponseSchema]|list[CandidateResponseSchema]
)->RecruiterSuggestionSchema:
    schema=RecruiterSuggestionSchema
    prompt = f"""
        You are an expert HR assistant. You have been provided with the results of multiple candidates' resumes analyzed against a job description. Your task is to generate a final response that includes a suggestion for the recruiter on whom to consider amongst the avaialable candidates. You shall also generate a ranking of the suitable candidates and arrange them on descending order of preference in the ranking_suggestions field of the schema. The suggestion should be based on the analysis results provided. Please provide your suggestion in a very concise manner, highlighting the strengths and weaknesses of each candidate. Your response should be structured in the given JSON format: {schema.model_json_schema()}. Do not provide any additional information or explanations outside the JSON structure. 
        
        These are the results of the candidates' resume analysis:
        {results}
        
        If there are multiple candidates then analyze the results considering matching_score and confidence_score and pros and cons list of each candidate. However, if only one candidate is available then provide the suggestion based on that candidate's analysis results whether to consider or not. If the candidate is not suitable for the job, please provide a brief explanation for the decision.
        
        You should provide the names of candidates that are suitable for the job in a descending order of preference based on the analysis results. If no candidates are suitable, please indicate that as well.
    """
    response= await generate_structured_output(
        prompt=prompt,
        schema=schema.model_json_schema()
    )
    result=schema.model_validate_json(response)
    return result
    