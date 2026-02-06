from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Optional
import uvicorn
from agent import process_message

app = FastAPI()

class ChatRequest(BaseModel):
    user_message: str
    session_id: str
    user_id: Optional[str] = None

class ChatResponse(BaseModel):
    bot_response: str
    action_to_take: Optional[str] = None

@app.post("/process_message", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    try:
        response_text, action = process_message(request.session_id, request.user_message)
        return ChatResponse(bot_response=response_text, action_to_take=action)
    except Exception as e:
        print(f"Error processing message: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
