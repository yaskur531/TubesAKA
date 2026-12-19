import asyncio
import json
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, Request
from fastapi.responses import StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, field_validator
from starlette.concurrency import run_in_threadpool

from benchmark import generate, measure

app = FastAPI()


class Trial(BaseModel):
    pattern: str = Field(min_length=1, max_length=10000)
    method: Literal["Iteratif", "Rekursif", "Keduanya"] = "Keduanya"

    @field_validator("pattern")
    @classmethod
    def normalize(cls, value):
        if not value.strip():
            raise ValueError("Isi kata kunci.")
        return value.strip().lower()

    n: int = Field(ge=1, le=10000)
    repeat: int = Field(default=10, ge=1, le=100)
    case: Literal["Best", "Average", "Worst", "Real"] = "Real"
    fixed: bool = True
    half: bool = False


@app.post("/api/test")
async def benchmark(query: Trial, request: Request):
    if query.half and query.case == "Worst" and query.n < 2:
        from fastapi import HTTPException
        raise HTTPException(422, "Mode n/2 memerlukan n ≥ 2.")
    text, pattern = generate(query.n, query.pattern, query.case, query.fixed, query.half)

    async def stream():
        rounds = measure(text, pattern, query.method, query.repeat, query.n)
        try:
            for step in range(query.repeat + 2):
                if await request.is_disconnected():
                    return
                row = await run_in_threadpool(next, rounds)
                yield json.dumps(row or {"step": step}) + "\n"
                await asyncio.sleep(0)
        except ValueError as error:
            yield json.dumps({"error": str(error)}) + "\n"

    return StreamingResponse(stream(), media_type="application/x-ndjson")


dist = Path(__file__).resolve().parents[1] / "frontend/dist"
if dist.exists():
    app.mount("/", StaticFiles(directory=dist, html=True))

