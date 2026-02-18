from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, not_, exists
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel, Field, HttpUrl

from app.database import get_db
from app.models import Puppy, Swipe

router = APIRouter(prefix="/puppies", tags=["puppies"])


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------

class PuppyCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    breed: str = Field(..., min_length=1, max_length=100)
    age_months: int = Field(..., ge=0, le=240)
    gender: str = Field(..., pattern="^(male|female)$")
    size: str = Field(..., pattern="^(tiny|small|medium|large|giant)$")
    bio: Optional[str] = Field(None, max_length=500)
    photo_url: Optional[str] = Field(None, max_length=2048)
    owner_name: str = Field(..., min_length=1, max_length=100)
    location: str = Field(..., min_length=1, max_length=200)


class PuppyResponse(BaseModel):
    id: UUID
    name: str
    breed: str
    age_months: int
    gender: str
    size: str
    bio: Optional[str]
    photo_url: Optional[str]
    owner_name: str
    location: str

    model_config = {"from_attributes": True}


class PuppyListResponse(BaseModel):
    items: list[PuppyResponse]
    total: int
    page: int
    page_size: int
    has_next: bool


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@router.get("", response_model=PuppyListResponse, summary="List puppies (excluding already-swiped)")
async def list_puppies(
    page: int = Query(1, ge=1, description="Page number (1-indexed)"),
    page_size: int = Query(10, ge=1, le=50, description="Number of results per page"),
    viewer_puppy_id: Optional[UUID] = Query(
        None,
        description="ID of the puppy performing the swipes — used to exclude already-swiped profiles",
    ),
    breed: Optional[str] = Query(None, description="Filter by breed (case-insensitive, partial match)"),
    size: Optional[str] = Query(None, pattern="^(tiny|small|medium|large|giant)$", description="Filter by size"),
    gender: Optional[str] = Query(None, pattern="^(male|female)$", description="Filter by gender"),
    db: AsyncSession = Depends(get_db),
):
    """
    Return a paginated list of puppies.

    - Excludes the viewer's own puppy profile (when `viewer_puppy_id` is provided).
    - Excludes puppies the viewer has already swiped on (left or right).
    - Supports optional filtering by breed, size, and gender.
    """
    offset = (page - 1) * page_size

    stmt = select(Puppy)

    # Exclude viewer's own profile
    if viewer_puppy_id is not None:
        stmt = stmt.where(Puppy.id != viewer_puppy_id)

        # Exclude already-swiped puppies
        already_swiped = select(Swipe.swipee_id).where(
            Swipe.swiper_id == viewer_puppy_id
        )
        stmt = stmt.where(not_(Puppy.id.in_(already_swiped)))

    # Optional filters
    if breed:
        stmt = stmt.where(Puppy.breed.ilike(f"%{breed}%"))
    if size:
        stmt = stmt.where(Puppy.size == size)
    if gender:
        stmt = stmt.where(Puppy.gender == gender)

    # Count total matching records
    count_stmt = select(Puppy.id).select_from(stmt.subquery())
    total_result = await db.execute(count_stmt)
    total = len(total_result.all())

    # Fetch paginated results (newest first)
    stmt = stmt.order_by(Puppy.created_at.desc()).offset(offset).limit(page_size)
    result = await db.execute(stmt)
    puppies = result.scalars().all()

    return PuppyListResponse(
        items=[PuppyResponse.model_validate(p) for p in puppies],
        total=total,
        page=page,
        page_size=page_size,
        has_next=(offset + page_size) < total,
    )


@router.post("", response_model=PuppyResponse, status_code=status.HTTP_201_CREATED, summary="Create a puppy profile")
async def create_puppy(
    payload: PuppyCreate,
    db: AsyncSession = Depends(get_db),
):
    """
    Create a new puppy profile.
    """
    puppy = Puppy(
        name=payload.name,
        breed=payload.breed,
        age_months=payload.age_months,
        gender=payload.gender,
        size=payload.size,
        bio=payload.bio,
        photo_url=payload.photo_url,
        owner_name=payload.owner_name,
        location=payload.location,
    )
    db.add(puppy)
    await db.commit()
    await db.refresh(puppy)
    return PuppyResponse.model_validate(puppy)


@router.get("/{puppy_id}", response_model=PuppyResponse, summary="Get a puppy by ID")
async def get_puppy(
    puppy_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    """
    Retrieve a single puppy profile by its UUID.
    """
    result = await db.execute(select(Puppy).where(Puppy.id == puppy_id))
    puppy = result.scalar_one_or_none()

    if puppy is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Puppy with id '{puppy_id}' not found.",
        )

    return PuppyResponse.model_validate(puppy)