
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from src.llm import llm_client
from src.prompt.prompt import SYSTEM_PROMPT, build_user_prompt

app = FastAPI()


# Allow frontend to communicate with backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500", "http://localhost:5500"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request structure
class ChatRequest(BaseModel):
    message: str
    history: list[dict] = []


# Chat endpoint
@app.post("/chat")
def chat(request: ChatRequest):

    # Start with system prompt
    messages = [
        {"role": "system", "content": SYSTEM_PROMPT}
    ]

    # Add previous conversation
    messages.extend(request.history)

    # Add current user message
    messages.append(
        {"role": "user", "content": build_user_prompt(request.message)}
    )

    # Send conversation to Groq
    response = llm_client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=messages
    )

    # Extract AI response
    ai_response = response.choices[0].message.content

    return {"response": ai_response}
 