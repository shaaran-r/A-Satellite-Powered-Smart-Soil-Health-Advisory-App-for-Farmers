from fastapi import FastAPI
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer
from pinecone import Pinecone
from typing import List, Generator
from dataclasses import dataclass
from openai import OpenAI
import uvicorn
import os
import json
import requests
import asyncio
from typing import AsyncGenerator

# === Configuration ===
PINECONE_API_KEY = "pcsk_66LBtG_UxB69dxriTPmmyrMMQxjWGZXbWZ1C9EGDM7BzjbE6rF4icushWsFqD3JZD6q2CZ"
INDEX_NAME = "knowledge-base"
EMBEDDING_MODEL = "all-MiniLM-L6-v2"
OPENROUTER_API_KEY = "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"
GEMINI_KEY = "AIzaSyAfyMWOXgY2_hz4LJ7VtZ2F8gis4tISK_s"
OPENAI_MODEL = "deepseek/deepseek-chat-v3-0324:free"
INDEX_URL = "https://knowledge-base-ksibznm.svc.aped-4627-b74a.pinecone.io"

# === Setup ===
app = FastAPI()
pc = Pinecone(api_key=PINECONE_API_KEY)
index = pc.Index(INDEX_NAME)
embedder = SentenceTransformer(EMBEDDING_MODEL)

# Clear all proxy-related environment variables
proxy_vars = ['HTTP_PROXY', 'HTTPS_PROXY', 'http_proxy', 'https_proxy', 'NO_PROXY', 'no_proxy']
for var in proxy_vars:
    os.environ.pop(var, None)

import httpx
original_httpx_init = httpx.Client.__init__

def patched_httpx_init(self, **kwargs):
    kwargs.pop('proxies', None)
    kwargs.pop('proxy', None)
    return original_httpx_init(self, **kwargs)

httpx.Client.__init__ = patched_httpx_init

try:
    client = OpenAI(
        api_key=OPENROUTER_API_KEY,
        base_url="https://openrouter.ai/api/v1"
    )
except Exception as e:
    print(f"OpenRouter client initialization failed: {e}")
    client = None

class FarmerQuery(BaseModel):
    name: str
    location: str
    soil_type: str
    ndvi: float
    ndwi: float
    bsi: float
    nmdi: float = None
    erosion_risk_index: float = None
    salinity_index_si1: float = None
    slope: float = None
    summary: str = None
    weather_forecast: str
    question: str

@dataclass
class SoilRAGRetriever:
    def get_relevant_chunks(self, query: str, top_k: int = 10) -> List[str]:
        try:
            query_vector = embedder.encode(query).tolist()
            results = index.query(vector=query_vector, top_k=top_k, include_metadata=True)
            return [match['metadata']['text'] for match in results['matches']]
        except Exception as e:
            print(f"Error retrieving chunks: {e}")
            return []

async def stream_rag_response(query_text: str, user_context: str, farmer_name: str, location: str) -> AsyncGenerator[str, None]:
    try:
        retriever = SoilRAGRetriever()
        chunks = retriever.get_relevant_chunks(query_text, top_k=10)
        
        if not chunks:
            yield "I apologize, but I couldn't retrieve relevant information from the knowledge base at the moment. Please try again later."
            return

        prompt_template = f"""
You are a helpful and expert AI assistant supporting small farmers in India.

A farmer named {farmer_name} from {location} asks:
"{query_text}"

Here is the contextual data for the farmer:
{user_context}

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

        # Try OpenRouter first
        try:
            if client:
                response = client.chat.completions.create(
                    model=OPENAI_MODEL,
                    messages=[{"role": "user", "content": prompt_template}],
                    temperature=0.8,
                    stream=True
                )
                for chunk in response:
                    if chunk.choices[0].delta.content:
                        yield chunk.choices[0].delta.content
                        # Add a small delay to ensure proper streaming
                        await asyncio.sleep(0.01)
                return
            else:
                raise Exception("OpenRouter client not available")
                
        except Exception as e:
            print(f"OpenRouter failed: {e}")
            
        # Fall back to Gemini
        try:
            gemini_response = requests.post(
                "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent",
                params={"key": GEMINI_KEY},
                json={
                    "contents": [{"parts": [{"text": prompt_template}]}],
                    "generationConfig": {
                        "temperature": 0.8,
                        "maxOutputTokens": 2048,
                    }
                },
                timeout=30
            )
            
            if gemini_response.status_code == 200:
                response_data = gemini_response.json()
                if 'candidates' in response_data and response_data['candidates']:
                    content = response_data['candidates'][0]['content']['parts'][0]['text']
                    # Stream the content word by word for better user experience
                    words = content.split()
                    for i, word in enumerate(words):
                        yield word + (" " if i < len(words) - 1 else "")
                        await asyncio.sleep(0.05)  # Small delay between words
                else:
                    yield "No response generated from Gemini."
            else:
                yield f"Gemini API error: {gemini_response.status_code}"
                
        except Exception as e2:
            print(f"Gemini failed: {e2}")
            yield f"I apologize, but I'm experiencing technical difficulties. Please try again later. Error: {str(e2)}"
            
    except Exception as e:
        print(f"General error in stream_rag_response: {e}")
        yield f"An unexpected error occurred: {str(e)}"

@app.post("/recommend")
async def recommend_stream(data: FarmerQuery):
    try:
        context = (
            f"Farmer Name: {data.name}, Location: {data.location}, "
            f"Soil Type: {data.soil_type}, NDVI: {data.ndvi}, NDWI: {data.ndwi}, BSI: {data.bsi}, "
            f"NMDI: {data.nmdi}, Erosion Risk Index: {data.erosion_risk_index}, "
            f"Salinity Index SI1: {data.salinity_index_si1}, Slope: {data.slope}, "
            f"Summary: {data.summary}, Weather Forecast: {data.weather_forecast}."
        )

        return StreamingResponse(
            stream_rag_response(data.question, context, data.name, data.location),
            media_type="text/plain",
            headers={
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
                "Content-Type": "text/plain; charset=utf-8"
            }
        )
    except Exception as e:
        print(f"Error in recommend_stream: {e}")
        return {"error": f"Failed to process request: {str(e)}"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

# Add a test endpoint to verify streaming works
@app.get("/test-stream")
async def test_stream():
    async def generate():
        for i in range(10):
            yield f"Test message {i+1}\n"
            await asyncio.sleep(0.5)
    
    return StreamingResponse(generate(), media_type="text/plain")

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
