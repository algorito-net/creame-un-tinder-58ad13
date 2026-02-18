from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from pydantic import BaseModel
from typing import Optional
import uuid
from datetime import datetime

from app.database import get_db
from app.models import Swipe, Match, Puppy

router = APIRouter(prefix="/swipes", tags=["swipes"])


class SwipeCreate(BaseModel):
    swiper_id: str
    swiped_id: str
    direction: str  # "like" or "pass"


class SwipeResponse(BaseModel):
    id: str
    swiper_id: str
    swiped_id: str
    direction: str
    created_at: datetime
    match: bool
    match_id: Optional[str] = None

    class Config:
        from_attributes = True


@router.post("", response_model=SwipeResponse, status_code=status.HTTP_201_CREATED)
async def create_swipe(
    payload: SwipeCreate,
    db: AsyncSession = Depends(get_db),
):
    # Validate direction
    if payload.direction not in ("like", "pass"):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="direction must be 'like' or 'pass'",
        )

    # Validate swiper exists
    swiper_result = await db.execute(
        select(Puppy).where(Puppy.id == payload.swiper_id)
    )
    swiper = swiper_result.scalar_one_or_none()
    if not swiper:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Swiper puppy '{payload.swiper_id}' not found",
        )

    # Validate swiped exists
    swiped_result = await db.execute(
        select(Puppy).where(Puppy.id == payload.swiped_id)
    )
    swiped = swiped_result.scalar_one_or_none()
    if not swiped:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Swiped puppy '{payload.swiped_id}' not found",
        )

    # Prevent self-swipe
    if payload.swiper_id == payload.swiped_id:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="A puppy cannot swipe on itself",
        )

    # Check if swipe already exists
    existing_result = await db.execute(
        select(Swipe).where(
            and_(
                Swipe.swiper_id == payload.swiper_id,
                Swipe.swiped_id == payload.swiped_id,
            )
        )
    )
    existing_swipe = existing_result.scalar_one_or_none()
    if existing_swipe:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Swipe already recorded between these puppies",
        )

    # Record the swipe
    new_swipe = Swipe(
        id=str(uuid.uuid4()),
        swiper_id=payload.swiper_id,
        swiped_id=payload.swiped_id,
        direction=payload.direction,
    )
    db.add(new_swipe)
    await db.flush()

    is_match = False
    match_id: Optional[str] = None

    # Check for mutual match only if this swipe is a "like"
    if payload.direction == "like":
        mutual_result = await db.execute(
            select(Swipe).where(
                and_(
                    Swipe.swiper_id == payload.swiped_id,
                    Swipe.swiped_id == payload.swiper_id,
                    Swipe.direction == "like",
                )
            )
        )
        mutual_swipe = mutual_result.scalar_one_or_none()

        if mutual_swipe:
            # Check no match record already exists for this pair
            existing_match_result = await db.execute(
                select(Match).where(
                    (
                        and_(
                            Match.puppy_1_id == payload.swiper_id,
                            Match.puppy_2_id == payload.swiped_id,
                        )
                    )
                    | (
                        and_(
                            Match.puppy_1_id == payload.swiped_id,
                            Match.puppy_2_id == payload.swiper_id,
                        )
                    )
                )
            )
            existing_match = existing_match_result.scalar_one_or_none()

            if not existing_match:
                new_match = Match(
                    id=str(uuid.uuid4()),
                    puppy_1_id=payload.swiper_id,
                    puppy_2_id=payload.swiped_id,
                )
                db.add(new_match)
                await db.flush()
                match_id = new_match.id
                is_match = True
            else:
                # Match already existed
                match_id = existing_match.id
                is_match = True

    await db.commit()
    await db.refresh(new_swipe)

    return SwipeResponse(
        id=new_swipe.id,
        swiper_id=new_swipe.swiper_id,
        swiped_id=new_swipe.swiped_id,
        direction=new_swipe.direction,
        created_at=new_swipe.created_at,
        match=is_match,
        match_id=match_id,
    )