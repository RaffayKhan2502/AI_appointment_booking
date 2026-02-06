from typing import Optional, List, Any

# --- Mocking LangChain Components for Portability ---
# Replaces: from langchain.llms.base import LLM
class LLM:
    def _call(self, prompt: str, stop: Optional[List[str]] = None, **kwargs: Any) -> str:
        raise NotImplementedError("Subclasses must implement _call")

# Replaces: from langchain.memory import ConversationBufferMemory
class ConversationBufferMemory:
    def __init__(self):
        self.history = ""

    def save_context(self, inputs: dict, outputs: dict):
        # inputs is typically {"input": "..."}
        # outputs is typically {"response": "..."}
        user_input = inputs.get("input", "")
        response = outputs.get("response", "")
        self.history += f"Human: {user_input}\nAI: {response}\n"

    def load_memory_variables(self, inputs: dict):
        return {"history": self.history}

# Replaces: from langchain.prompts import PromptTemplate
class PromptTemplate:
    def __init__(self, input_variables, template):
        self.template = template
        self.input_variables = input_variables

    def format(self, **kwargs):
        return self.template.format(**kwargs)

# Replaces: from langchain.chains import ConversationChain
class ConversationChain:
    def __init__(self, prompt, llm, memory):
        self.prompt = prompt
        self.llm = llm
        self.memory = memory

    def predict(self, input: str) -> str:
        # 1. Load memory
        memory_vars = self.memory.load_memory_variables({})
        
        # 2. Format prompt
        # Assuming prompt has {history} and {input}
        full_prompt = self.prompt.format(history=memory_vars.get("history", ""), input=input)
        
        # 3. Call LLM
        response = self.llm._call(full_prompt)
        
        # 4. Save to memory
        self.memory.save_context({"input": input}, {"response": response})
        
        return response

# --- Application Logic ---

class MockContextAwareLLM(LLM):
    @property
    def _llm_type(self) -> str:
        return "mock_context_aware"

    def _call(self, prompt: str, stop: Optional[List[str]] = None, **kwargs: Any) -> str:
        # Simple rule-based logic to simulate an appointment booking agent
        # We need to extract the last human input from the prompt, which is formatted as:
        # ... history ...
        # Human: <input>
        # AI:
        
        lines = prompt.strip().split('\n')
        last_human_line = ""
        for line in lines:
            if line.startswith("Human:"):
                last_human_line = line
        
        # Remove "Human: " prefix
        last_input = last_human_line.replace("Human:", "").strip().lower()
        
        if "book" in last_input or "appointment" in last_input:
            return "Sure, I can help with that. What date and time would you like to book?"
        elif "tomorrow" in last_input or "am" in last_input or "pm" in last_input:
            return "I have checked the availability. That time slot is open. Shall I confirm the booking? (Yes/No)"
        elif "yes" in last_input or "confirm" in last_input:
            return "Great! Your appointment has been booked. Is there anything else?"
        elif "no" in last_input:
            return "Okay, let me know if you change your mind."
        elif "hello" in last_input or "hi" in last_input:
            return "Hello! I am your AI assistant. How can I help you today?"
        else:
            return f"I understand using a mock brain is limited, but I am here to help book appointments. You said: '{last_input}'. Please mention 'book appointment'."

# Singleton Agent to hold memory (In a real app, memory would be per-session in a DB or Redis)
class ChatAgent:
    def __init__(self):
        self.llm = MockContextAwareLLM()
        self.template = """The following is a friendly conversation between a human and an AI. 
The AI is talkative and provides lots of specific details from its context. 
If the AI does not know the answer to a question, it truthfully says it does not know.

Current conversation:
{history}
Human: {input}
AI:"""
        self.PROMPT = PromptTemplate(input_variables=["history", "input"], template=self.template)
        # We will create chains on the fly per session or store them.
        self.sessions = {}

    def get_response(self, session_id: str, user_input: str):
        if session_id not in self.sessions:
            memory = ConversationBufferMemory()
            self.sessions[session_id] = ConversationChain(
                prompt=self.PROMPT,
                llm=self.llm, 
                memory=memory
            )
        
        chain = self.sessions[session_id]
        response = chain.predict(input=user_input)
        
        # Determine "action" based on response content (simple heuristic)
        action = None
        if "booked" in response.lower():
            action = "BOOK_APPOINTMENT"
            
        return response, action

agent_instance = ChatAgent()

def process_message(session_id: str, user_message: str):
    return agent_instance.get_response(session_id, user_message)
