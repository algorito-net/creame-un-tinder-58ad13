from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_
from sqlalchemy.orm import selectinload
from typing import List, Optional
from datetime import datetime
import uuid

from app.database import get_db
from app.models import Match, Puppy, User

router = APIRouter(prefix="/matches", tags=["matches"])


async def get_current_user_id(db: AsyncSession) -> uuid.UUID:
    """
    Placeholder for auth dependency.
    In production, extract user_id from JWT token.
    """
    result = await db.execute(select(User).limit(1))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
        )
    return user.id


class PuppyDetail:
    pass


from pydantic import BaseModel, ConfigDict


class PuppyOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    breed: str
    age_months: int
    gender: str
    size: str
    bio: Optional[str]
    photo_url: Optional[str]
    owner_name: str
    location: Optional[str]
    is_vaccinated: bool
    is_neutered: bool


class MatchOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    matched_at: datetime
    puppy_a: PuppyOut
    puppy_b: PuppyOut
    matched_with: PuppyOut  # the other puppy (not the current user's)


class MatchListResponse(BaseModel):
    matches: List[MatchOut]
    total: int


@router.get(
    "",
    response_model=MatchListResponse,
    summary="List all mutual matches",
    description="Returns all mutual matches for the current user's puppies, with full puppy details for both sides.",
)
async def list_matches(
    db: AsyncSession = Depends(get_db),
) -> MatchListResponse:
    """
    Retrieve all mutual matches involving the current user's puppies.

    A mutual match exists when two puppies have both swiped right on each other.
    Returns full puppy details for both sides of each match.
    """
    current_user_id = await get_current_user_id(db)

    # Get all puppies belonging to the current user
    user_puppies_result = await db.execute(
        select(Puppy).where(Puppy.owner_id == current_user_id)
    )
    user_puppies = user_puppies_result.scalars().all()

    if not user_puppies:
        return MatchListResponse(matches=[], total=0)

    user_puppy_ids = [p.id for p in user_puppies]

    # Fetch all mutual matches where at least one puppy belongs to current user
    # Load related puppies eagerly
    matches_result = await db.execute(
        select(Match)
        .where(
            and_(
                Match.is_mutual == True,
                or_(
                    Match.puppy_a_id.in_(user_puppy_ids),
                    Match.puppy_b_id.in_(user_puppy_ids),
                ),
            )
        )
        .options(
            selectinload(Match.puppy_a),
            selectinload(Match.puppy_b),
        )
        .order_by(Match.matched_at.desc())
    )
    matches = matches_result.scalars().all()

    match_outs: List[MatchOut] = []
    for match in matches:
        puppy_a = match.puppy_a
        puppy_b = match.puppy_b

        if puppy_a is None or puppy_b is None:
            continue

        # Determine which puppy is "mine" and which is the match
        if puppy_a.id in user_puppy_ids:
            matched_with = puppy_b
        else:
            matched_with = puppy_a

        puppy_a_out = PuppyOut(
            id=puppy_a.id,
            name=puppy_a.name,
            breed=puppy_a.breed,
            age_months=puppy_a.age_months,
            gender=puppy_a.gender,
            size=puppy_a.size,
            bio=puppy_a.bio,
            photo_url=puppy_a.photo_url,
            owner_name=puppy_a.owner_name if hasattr(puppy_a, "owner_name") else "",
            location=puppy_a.location,
            is_vaccinated=puppy_a.is_vaccinated,
            is_neutered=puppy_a.is_neutered,
        )

        puppy_b_out = PuppyOut(
            id=puppy_b.id,
            name=puppy_b.name,
            breed=puppy_b.breed,
            age_months=puppy_b.age_months,
            gender=puppy_b.gender,
            size=puppy_b.size,
            bio=puppy_b.bio,
            photo_url=puppy_b.photo_url,
            owner_name=puppy_b.owner_name if hasattr(puppy_b, "owner_name") else "",
            location=puppy_b.location,
            is_vaccinated=puppy_b.is_vaccinated,
            is_neutered=puppy_b.is_neutered,
        )

        matched_with_out = puppy_b_out if matched_with.id == puppy_b.id else puppy_a_out

        match_outs.append(
            MatchOut(
                id=match.id,
                matched_at=match.matched_at,
                puppy_a=puppy_a_out,
                puppy_b=puppy_b_out,
                matched_with=matched_with_out,
            )
        )

    return MatchListResponse(matches=match_outs, total=len(match_outs))


@router.get(
    "/{match_id}",
    response_model=MatchOut,
    summary="Get a single match by ID",
    description="Returns full details for a specific mutual match, including both puppies.",
)
async def get_match(
    match_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
) -> MatchOut:
    """
    Retrieve a single mutual match by its ID.
    Only accessible if one of the matched puppies belongs to the current user.
    """
    current_user_id = await get_current_user_id(db)

    # Get all puppies belonging to the current user
    user_puppies_result = await db.execute(
        select(Puppy).where(Puppy.owner_id == current_user_id)
    )
    user_puppies = user_puppies_result.scalars().all()
    user_puppy_ids = [p.id for p in user_puppies]

    # Fetch the match
    match_result = await db.execute(
        select(Match)
        .where(Match.id == match_id)
        .options(
            selectinload(Match.puppy_a),
            selectinload(Match.puppy_b),
        )
    )
    match = match_result.scalar_one_or_none()

    if not match:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Match {match_id} not found.",
        )

    if not match.is_mutual:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Match is not mutual yet.",
        )

    # Authorization: ensure the current user owns one of the puppies
    if match.puppy_a_id not in user_puppy_ids and match.puppy_b_id not in user_puppy_ids:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have access to this match.",
        )

    puppy_a = match.puppy_a
    puppy_b = match.puppy_b

    if puppy_a is None or puppy_b is None:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Match data is incomplete.",
        )

    if puppy_a.id in user_puppy_ids:
        matched_with = puppy_b
    else:
        matched_with = puppy_a

    puppy_a_out = PuppyOut(
        id=puppy_a.id,
        name=puppy_a.name,
        breed=puppy_a.breed,
        age_months=puppy_a.age_months,
        gender=puppy_a.gender,
        size=puppy_a.size,
        bio=puppy_a.bio,
        photo_url=puppy_a.photo_url,
        owner_name=puppy_a.owner_name if hasattr(puppy_a, "owner_name") else "",
        location=puppy_a.location,
        is_vaccinated=puppy_a.is_vaccinated,
        is_neutered=puppy_a.is_neutered,
    )

    puppy_b_out = PuppyOut(
        id=puppy_b.id,
        name=puppy_b.name,
        breed=puppy_b.breed,
        age_months=puppy_b.age_months,
        gender=puppy_b.gender,
        size=puppy_b.size,
        bio=puppy_b.bio,
        photo_url=puppy_b.photo_url,
        owner_name=puppy_b.owner_name if hasattr(puppy_b, "owner_name") else "",
        location=puppy_b.location,
        is_vaccinated=puppy_b.is_vaccinated,
        is_neutered=puppy_b.is_neutered,
    )

    matched_with_out = puppy_b_out if matched_with.id == puppy_b.id else puppy_a_out

    return MatchOut(
        id=match.id,
        matched_at=match.matched_at,
        puppy_a=puppy_a_out,
        puppy_b=puppy_b_out,
        matched_with=matched_with_out,
    )


@router.delete(
    "/{match_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Unmatch / remove a match",
    description="Removes a mutual match. Both puppies will no longer appear as matched.",
)
async def delete_match(
    match_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
) -> None:
    """
    Delete (unmatch) a mutual match by its ID.
    Only the owner of one of the matched puppies can perform this action.
    """
    current_user_id = await get_current_user_id(db)

    user_puppies_result = await db.execute(
        select(Puppy).where(Puppy.owner_id == current_user_id)
    )
    user_puppies = user_puppies_result.scalars().all()
    user_puppy_ids = [p.id for p in user_puppies]

    match_result = await db.execute(
        select(Match).where(Match.id == match_id)
    )
    match = match_result.scalar_one_or_none()

    if not match:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Match {match_id} not found.",
        )

    if match.puppy_a_id not in user_puppy_ids and match.puppy_b_id not in user_puppy_ids:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have access to this match.",
        )

    await db.delete(match)
    await db.commit()