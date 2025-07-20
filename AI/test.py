from fastapi import FastAPI
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer
from pinecone import Pinecone
from typing import List
from dataclasses import dataclass
from openai import OpenAI
import uvicorn
import os

# === Configuration ===
PINECONE_API_KEY = "pcsk_66LBtG_UxB69dxriTPmmyrMMQxjWGZXbWZ1C9EGDM7BzjbE6rF4icushWsFqD3JZD6q2CZ"
INDEX_NAME = "knowledge-base"
EMBEDDING_MODEL = "all-MiniLM-L6-v2"
OPENROUTER_API_KEY = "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"
OPENAI_MODEL = "deepseek/deepseek-chat-v3-0324:free"
INDEX_URL = "https://knowledge-base-ksibznm.svc.aped-4627-b74a.pinecone.io"

# === Setup ===
app = FastAPI()
pc = Pinecone(api_key=PINECONE_API_KEY)
index = pc.Index(INDEX_NAME)
embedder = SentenceTransformer(EMBEDDING_MODEL)

# Fix for True Foundry proxy issues - Most robust approach
# Clear all proxy-related environment variables
proxy_vars = ['HTTP_PROXY', 'HTTPS_PROXY', 'http_proxy', 'https_proxy', 'NO_PROXY', 'no_proxy']
for var in proxy_vars:
    os.environ.pop(var, None)

# Import after clearing environment variables  
import httpx

# Monkey patch to prevent proxy injection
original_httpx_init = httpx.Client.__init__

def patched_httpx_init(self, **kwargs):
    # Remove any proxy-related arguments
    kwargs.pop('proxies', None)
    kwargs.pop('proxy', None)
    return original_httpx_init(self, **kwargs)

httpx.Client.__init__ = patched_httpx_init

# Now create the OpenAI client
try:
    client = OpenAI(
        api_key=OPENROUTER_API_KEY,
        base_url="https://openrouter.ai/api/v1"
    )
except Exception as e:
    # If all else fails, create a minimal client
    import requests
    print(f"Warning: OpenAI client creation failed with {e}, falling back to requests")
    client = None

# === Request Schema ===
class FarmerQuery(BaseModel):
    name: str
    location: str
    soil_type: str
    ndvi: float
    weather_forecast: str
    question: str

# === Retriever ===
@dataclass
class SoilRAGRetriever:
    def get_relevant_chunks(self, query: str, top_k: int = 10) -> List[str]:
        query_vector = embedder.encode(query).tolist()
        results = index.query(vector=query_vector, top_k=top_k, include_metadata=True)
        return [match['metadata']['text'] for match in results['matches']]

# === Streaming Generator ===
def stream_rag_response(query_text: str, user_context: str, farmer_name: str, location: str):
    retriever = SoilRAGRetriever()
    chunks = retriever.get_relevant_chunks(query_text, top_k=10)

    # Build prompt with improved conversational format
    prompt_template = f"""
You are a helpful and expert AI assistant supporting small farmers in India.

A farmer named {farmer_name} from {location} asks:
"{query_text}"

Below is relevant expert knowledge retrieved from a specialized knowledge base. Use this information only. Do NOT make up or assume anything outside it.

--- Retrieved Knowledge Base (Do not mention these directly) ---
{chr(10).join(f"[{i+1}] {chunk}" for i, chunk in enumerate(chunks))}

--- Your Task ---
Step 1: First, give a brief **summary** of important findings from the retrieved knowledge that are relevant to this question. Highlight insights about soil condition, nutrients, weather preparation, pests, or any local patterns.

Step 2: Based on those findings, give a **clear, actionable recommendation** to the farmer in the following format:

1. **Nutrient Management**  
   - Specific fertilizer suggestions (e.g., "Apply 50 kg urea/ha in two splits")  
   - Compost/FYM guidance  
   - Micronutrient use if relevant  

2. **Water & Timing**  
   - Irrigation strategies  
   - Land preparation timing  
   - Monsoon-related advice  

3. **Threat Alert**  
   - Pest/disease risks to monitor  
   - Treatment actions (e.g., "apply tricyclazole for blast disease")  
   - Deficiency symptoms to watch for  

4. **Cost-Saving Tip**  
   - Any free tools, mobile apps (e.g., "Use Sentinel-2 satellite data")  
   - Smart resource usage ideas  

Final Instruction:
- Use the farmer's name conversationally (e.g., "Ramesh bhai").
- Be warm, supportive, and specific.
- Do NOT reference or list the chunk numbers.
- Do NOT invent facts or advice beyond what was retrieved.
- Avoid vague generic advice — everything must come from the retrieved data.
"""

    try:
        if client is None:
            # Fallback to direct HTTP request if OpenAI client failed
            import requests
            import json
            
            headers = {
                "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                "Content-Type": "application/json"
            }
            
            payload = {
                "model": OPENAI_MODEL,
                "messages": [{"role": "user", "content": prompt_template}],
                "temperature": 0.8,
                "stream": True
            }
            
            response = requests.post(
                "https://openrouter.ai/api/v1/chat/completions",
                headers=headers,
                json=payload,
                stream=True
            )
            
            for line in response.iter_lines():
                if line:
                    line = line.decode('utf-8')
                    if line.startswith('data: '):
                        line = line[6:]  # Remove 'data: ' prefix
                        if line.strip() == '[DONE]':
                            break
                        try:
                            data = json.loads(line)
                            if 'choices' in data and len(data['choices']) > 0:
                                delta = data['choices'][0].get('delta', {})
                                if 'content' in delta:
                                    yield delta['content']
                        except json.JSONDecodeError:
                            continue
        else:
            response = client.chat.completions.create(
                model=OPENAI_MODEL,
                messages=[{"role": "user", "content": prompt_template}],
                temperature=0.8,
                stream=True
            )

            for chunk in response:
                if chunk.choices[0].delta.content:
                    yield chunk.choices[0].delta.content
    except Exception as e:
        yield f"Error generating response: {str(e)}"

# === API Endpoint ===
@app.post("/recommend")
async def recommend_stream(data: FarmerQuery):
    context = (
        f"Farmer Name: {data.name}, Location: {data.location}, "
        f"Soil Type: {data.soil_type}, NDVI: {data.ndvi}, "
        f"Weather Forecast: {data.weather_forecast}."
    )

    return StreamingResponse(
        stream_rag_response(data.question, context, data.name, data.location),
        media_type="text/plain"
    )

# === Health Check Endpoint ===
@app.get("/health")
async def health_check():
    return {"status": "healthy"}

# === Run the server ===
if __name__ == "__main__":
    uvicorn.run("test:app", host="0.0.0.0", port=8000, reload=True)
