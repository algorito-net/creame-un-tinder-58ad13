from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import init_db
from app.routers import matches, puppies, swipes


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    await init_db()
    yield


app = FastAPI(
    title="Puppies Tinder API",
    description="A Tinder-like app for puppies 🐾",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(puppies.router, prefix="/api/puppies", tags=["puppies"])
app.include_router(swipes.router, prefix="/api/swipes", tags=["swipes"])
app.include_router(matches.router, prefix="/api/matches", tags=["matches"])


@app.get("/health", tags=["health"])
async def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "puppies-tinder-api"}