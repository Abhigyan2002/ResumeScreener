
import os
import pymupdf
from dotenv import load_dotenv
from groq import Groq

# Load environment variables from .env
load_dotenv()

# Get Groq API key
my_api_key = os.getenv("GROQ_API_KEY")

if not my_api_key:
    raise ValueError("API key kaha hai bhai!")

# Initialize Groq client
client = Groq(api_key=my_api_key)

# Select LLM model
model = "openai/gpt-oss-120b"

# Prepare user message
from pydantic import BaseModel
class JD(BaseModel):
    Role : str
    Preferred_Qualification:str
    Required_skills:list[str]
    Experience_Required:str

schema  = JD.model_json_schema() 
response_format ={
    "type" : "json_object"
}


Job_Desc ="We are looking for an enthusiastic Salesforce Developer with 0–2 years of experience applications." \
" The candidate should have strong knowledge of Salesforce,Apex ,MySQL, and REST APIs. A B.Tech/B.E. degree in Computer Science or IT is preferred." \
" Knowledge of Git, Docker,Machine learning and AI and AWS will be an added advantage. Responsibilities include developing REST APIs, managing databases, debugging applications, writing clean code, and collaborating with development teams." 




role = "system"
sys_prompt = f"""You are an expert HR assistant who would be extracting the information from the Job Description{Job_Desc} provided and would produce a json format strictly based on the {schema} "Do not include any additional information.".
"""
sys_message = {
    "role":role,
    "content":sys_prompt
}
messages = [sys_message]
response =  client.chat.completions.create(
    model = model,
    messages = messages,
    response_format = response_format
)
JDResponse = response.choices[0].message.content
class Resume(BaseModel):
    name:str
    phone:str
    Education:str
    Experience:str
    technical_skills:list[str]
    certification:list[str]
schemaR = Resume.model_json_schema()

folder_path = "Student_Resumes"
for file in os.listdir(folder_path):
    if file.lower().endswith(".pdf") :
        pdf_path = os.path.join(folder_path,file)
        doc = pymupdf.open(pdf_path)
        resumetext =""
        for page in doc:
            resumetext+=page.get_text()
        doc.close()
        
        role = "system"
        resumeprompt = f"""You have to extract text from {resumetext} and provide the info strictly based on {schemaR} in Json """

        messageR = {
            "role":role,
            "content":resumeprompt

        }
        messages = [messageR]
        response =  client.chat.completions.create(
            model = model,
            messages = messages,
            response_format = response_format
        )
        ResumeResponse = response.choices[0].message.content
        role = "user"
        promptmy = f"""
        Compare the Job Description: {JDResponse}
        with the Resume: {ResumeResponse} properly 

        Calculate the matching score out of 100. And return Answer like Matching score : 80; Experience: 2 years
        and please give a proper score strictly provide exprience in integer from resumes.


        Do not provide explanations, tables, key factors, or additional information.
        """       
        messagemy = {
            "role":role,
            "content":promptmy
        }
        messages = [messagemy]
        response =  client.chat.completions.create(
            model = model,
            messages = messages,

            )
       
        print(response.choices[0].message.content)
        



