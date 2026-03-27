from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import httpx
import asyncio
import os
import json
import base64
import traceback

app = FastAPI(title="ToonifyAI Backend API")

app.add_middleware(
    CORSMiddleware,
    # Credentials are not required for this API; keep CORS permissive by default.
    # For enterprise deployments, set CORS_ALLOW_ORIGINS to a comma-separated allowlist.
    allow_origins=os.getenv("CORS_ALLOW_ORIGINS", "*").split(","),
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    print("!!! GLOBAL ERROR CAUGHT !!!")
    traceback.print_exc()
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal Server Error"}
    )

class GenerationRequest(BaseModel):
    prompt: str
    style: str | None = "Stable"
    openai_key: str | None = None
    hf_token: str | None = None
    groq_key: str | None = None
    strict: bool = False

DEFAULT_NEGATIVE_QUALITY = (
    "ugly, blurry, poorly drawn, bad anatomy, watermark, text, signature, "
    "low resolution, deformed, mutated"
)

EMOTION_DESCRIPTORS = {
    "Happy": "vibrant warm colors, golden lighting, bright optimistic mood, high energy",
    "Sad": "muted desaturated tones, melancholic soft lighting, somber mood, cold shadows",
    "Angry": "fiery red and orange color grading, aggressive dramatic lighting, high contrast",
    "Scary": "dark atmospheric lighting, heavy fog, mysterious horror tint, tense shadows",
    "Peaceful": "soft golden hour lighting, pastel color palette, calm serene atmosphere",
    "Neutral": "balanced natural lighting, realistic colors, neutral tonal balance",
}

CASE_DESCRIPTORS = {
    "Landscape": "wide angle lens, expansive panoramic framing, deep depth of field",
    "Portrait": "close-up portrait framing, shallow depth-of-field, beautiful bokeh, 85mm lens",
    "Action Scene": "dynamic motion blur framing, fast shutter speed, high kinetic composition",
    "Macro Shot": "extreme macro photography, super shallow depth of field, sharp fine textures",
    "Aerial View": "high altitude perspective, top-down bird's eye view framing",
    # Backward-compatible fallback
    "Concept": "abstract artistic representation, unique visual metaphors, symbolic lighting",
}

class EnhanceRequest(BaseModel):
    prompt: str
    emotion: str
    case_type: str
    openai_key: str | None = None
    groq_key: str | None = None

@app.get("/")
async def root():
    return {"status": "online", "message": "ToonifyAI Enterprise API Gateway"}

@app.post("/generate-image")
async def generate_image(req: GenerationRequest):
    safe_prompt = str(req.prompt)
    print(f"RECIEVED GENERATION REQUEST: {safe_prompt[:50]}...")
    headers = {
        "User-Agent": "ToonifyAI/1.0 (Enterprise Media Pipeline; Industry Demo)",
        "Client-Agent": "ToonifyAI:1.0:industry-demo@toonify.ai"
    }
    
    async with httpx.AsyncClient(headers=headers, timeout=60.0) as client:
        # 1. OpenAI DALL-E 3 (Priority)
        # Client may optionally send tokens; otherwise fall back to server env vars.
        target_openai = req.openai_key or os.getenv("OPENAI_API_KEY") or os.getenv("VITE_OPENAI_API_KEY")
        if target_openai and isinstance(target_openai, str) and target_openai.startswith("sk-"):
            try:
                print("Attempting OpenAI DALL-E 3...")
                resp = await client.post(
                    "https://api.openai.com/v1/images/generations",
                    headers={"Authorization": f"Bearer {target_openai.strip()}"},
                    json={"model": "dall-e-3", "prompt": safe_prompt, "n": 1, "size": "1024x1024"},
                )
                if resp.status_code == 200:
                    print("SUCCESS: OpenAI")
                    return {"url": resp.json()["data"][0]["url"], "engine": "openai_dalle3"}
                print(f"DEBUG: OpenAI Failed ({resp.status_code})")
            except Exception as e:
                print(f"DEBUG: OpenAI Exception: {e}")

        # 2. Hugging Face FLUX (High Performance)
        target_hf = req.hf_token or os.getenv("HF_TOKEN") or os.getenv("VITE_HF_TOKEN")
        if target_hf and isinstance(target_hf, str) and target_hf.startswith("hf_"):
            try:
                print("Attempting Hugging Face FLUX...")
                resp = await client.post(
                    "https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-schnell",
                    headers={"Authorization": f"Bearer {target_hf.strip()}"},
                    json={"inputs": safe_prompt},
                )
                if resp.status_code == 200:
                    print("SUCCESS: Hugging Face")
                    encoded = base64.b64encode(resp.content).decode('utf-8')
                    return {"image": f"data:image/jpeg;base64,{encoded}", "engine": "hf_flux"}
                print(f"DEBUG: HF Failed ({resp.status_code})")
            except Exception as e:
                print(f"DEBUG: HF Exception: {e}")

        # 3. AI Horde (Absolute Technical Fallback)
        try:
            print("Attempting AI Horde Fallback...")
            horde_start = await client.post(
                "https://stablehorde.net/api/v2/generate/async",
                # Keep headers aligned with verify_cases.js to avoid 403s.
                headers={"apikey": "0000000000"},
                json={
                    # Keep the subject faithful; only guide the model with quality negatives.
                    "prompt": f"{safe_prompt} ### {DEFAULT_NEGATIVE_QUALITY}",
                    "params": {"sampler_name": "k_euler_a", "cfg_scale": 7.5, "width": 512, "height": 512, "steps": 25},
                    "nsfw": False,
                    "censor_nsfw": False,
                    "trusted_workers": False,
                    "models": ["Deliberate", "Dreamshaper", "stable_diffusion"],
                    "r2": True,
                    "shared": True
                }
            )
            if horde_start.status_code == 202:
                gen_id = horde_start.json()["id"]
                print(f"Horde Job Queued: {gen_id}. Polling...")
                for i in range(5):
                    await asyncio.sleep(4)
                    status_resp = await client.get(f"https://stablehorde.net/api/v2/generate/status/{gen_id}")
                    status = status_resp.json()
                    if status.get("done") and status.get("generations"):
                        print("SUCCESS: AI Horde")
                        return {"url": status["generations"][0]["img"], "engine": "ai_horde"}
                    print(f"Horde Wait ({i+1})...")
            print(f"DEBUG: Horde Failed ({horde_start.status_code})")
        except Exception as e:
            print(f"DEBUG: Horde Exception: {e}")

    # 4. SAFETY NET: Professional Placeholder Mode
    if req.strict:
        raise HTTPException(status_code=503, detail="All AI engines failed to generate an image.")

    print("CRITICAL: ALL ENGINES FAILED. TRIGGERING SAFETY NET.")
    safe_topic = safe_prompt.split(',')[0].strip().replace(' ', '+')
    placeholder_url = f"https://loremflickr.com/1024/1024/{safe_topic}"
    return {
        "url": placeholder_url,
        "engine": "safety_net_placeholder",
        "warning": "All AI engines exhausted. Using a placeholder for demo stability.",
    }

@app.post("/enhance-prompt")
async def enhance_prompt(req: EnhanceRequest):
    safe_prompt = str(req.prompt)
    emotion = req.emotion.strip() if req.emotion else "Neutral"
    case_type = req.case_type.strip() if req.case_type else "Landscape"
    emotion_desc = EMOTION_DESCRIPTORS.get(emotion, EMOTION_DESCRIPTORS["Neutral"])
    case_desc = CASE_DESCRIPTORS.get(case_type, CASE_DESCRIPTORS["Landscape"])
    # Strong instruction to preserve the exact subject.
    system_instr = (
        "You are a master AI Prompt Engineer for image generation.\n"
        "Rules:\n"
        "1) Preserve the SUBJECT text EXACTLY as provided by the user (do not paraphrase it).\n"
        "2) Append style descriptors after the subject; do NOT introduce new unrelated subjects.\n"
        "3) Output ONLY the final comma-separated prompt text.\n\n"
        f"SUBJECT (exact): {safe_prompt}\n"
        f"STYLE (emotion): {emotion_desc}\n"
        f"COMPOSITION (case): {case_desc}\n"
        "QUALITY: photorealistic, cinematic composition, dramatic lighting, award-winning photography, masterpiece, highly detailed"
    )
    
    async with httpx.AsyncClient(timeout=20.0) as client:
        # GPT-4o
        target_openai = req.openai_key or os.getenv("OPENAI_API_KEY") or os.getenv("VITE_OPENAI_API_KEY")
        if target_openai and isinstance(target_openai, str) and target_openai.startswith("sk-"):
            try:
                resp = await client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={"Authorization": f"Bearer {target_openai.strip()}"},
                    json={"model": "gpt-4o", "messages": [{"role": "user", "content": system_instr}]},
                )
                if resp.status_code == 200:
                    return {"prompt": resp.json()["choices"][0]["message"]["content"].strip()}
            except: pass

        # Groq Fallback
        target_groq = req.groq_key or os.getenv("GROQ_API_KEY") or os.getenv("VITE_GROQ_API_KEY")
        if target_groq and isinstance(target_groq, str):
            try:
                resp = await client.post(
                    "https://api.groq.com/openai/v1/chat/completions",
                    headers={"Authorization": f"Bearer {target_groq.strip()}"},
                    json={"model": "llama-3.3-70b-versatile", "messages": [{"role": "user", "content": system_instr}]},
                )
                if resp.status_code == 200:
                    return {"prompt": resp.json()["choices"][0]["message"]["content"].strip()}
            except: pass

    # Deterministic fallback that preserves subject.
    emotion_desc = EMOTION_DESCRIPTORS.get(req.emotion, EMOTION_DESCRIPTORS["Neutral"])
    case_desc = CASE_DESCRIPTORS.get(req.case_type, CASE_DESCRIPTORS["Landscape"])
    return {
        "prompt": (
            f"{safe_prompt}, {emotion_desc}, {case_desc}, "
            "photorealistic, cinematic composition, dramatic lighting, masterpiece, highly detailed"
        )
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
