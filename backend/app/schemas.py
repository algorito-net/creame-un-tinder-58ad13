from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, HttpUrl, field_validator


# ---------------------------------------------------------------------------
# Enums
# ---------------------------------------------------------------------------


class Gender(str, Enum):
    male = "male"
    female = "female"
    unknown = "unknown"


class SwipeDirection(str, Enum):
    like = "like"
    dislike = "dislike"
    superlike = "superlike"


class Size(str, Enum):
    tiny = "tiny"        # < 5 kg
    small = "small"      # 5 – 10 kg
    medium = "medium"    # 10 – 25 kg
    large = "large"      # 25 – 45 kg
    giant = "giant"      # > 45 kg


# ---------------------------------------------------------------------------
# Puppy schemas
# ---------------------------------------------------------------------------


class PuppyBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=64, examples=["Mochi"])
    breed: str = Field(..., min_length=1, max_length=128, examples=["Golden Retriever"])
    age_months: int = Field(..., ge=0, le=240, examples=[4], description="Age in months")
    gender: Gender = Field(default=Gender.unknown)
    size: Size = Field(default=Size.medium)
    bio: Optional[str] = Field(None, max_length=500, examples=["Loves cuddles and belly rubs 🐾"])
    photo_url: Optional[str] = Field(None, max_length=2048, examples=["https://cdn.example.com/mochi.jpg"])
    owner_name: str = Field(..., min_length=1, max_length=128, examples=["María García"])
    location: Optional[str] = Field(None, max_length=128, examples=["Madrid, Spain"])
    is_vaccinated: bool = Field(default=False)
    is_neutered: bool = Field(default=False)

    @field_validator("photo_url", mode="before")
    @classmethod
    def coerce_photo_url(cls, v: object) -> Optional[str]:
        if v is None or v == "":
            return None
        return str(v)


class PuppyCreate(PuppyBase):
    """Payload to register a new puppy profile."""
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "name": "Mochi",
                "breed": "Shiba Inu",
                "age_months": 6,
                "gender": "male",
                "size": "small",
                "bio": "Doge vibes only 🍩",
                "photo_url": "https://cdn.example.com/mochi.jpg",
                "owner_name": "Carlos López",
                "location": "Barcelona, Spain",
                "is_vaccinated": True,
                "is_neutered": False,
            }
        }
    )


class PuppyRead(PuppyBase):
    """Full puppy profile returned from the API."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_at: datetime
    updated_at: datetime

    # Computed / aggregated fields
    total_likes: int = Field(default=0, ge=0)
    total_matches: int = Field(default=0, ge=0)


class PuppyPublicRead(BaseModel):
    """Minimal puppy data exposed during swiping (hides owner details)."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    breed: str
    age_months: int
    gender: Gender
    size: Size
    bio: Optional[str] = None
    photo_url: Optional[str] = None
    location: Optional[str] = None
    is_vaccinated: bool
    is_neutered: bool


# ---------------------------------------------------------------------------
# Swipe schemas
# ---------------------------------------------------------------------------


class SwipeCreate(BaseModel):
    """Payload sent when a user swipes on a puppy."""

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "swiper_puppy_id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
                "swiped_puppy_id": "7cb92a11-1234-4abc-9def-000000000001",
                "direction": "like",
            }
        }
    )

    swiper_puppy_id: UUID = Field(..., description="The puppy who is swiping")
    swiped_puppy_id: UUID = Field(..., description="The puppy being swiped on")
    direction: SwipeDirection

    @field_validator("swiped_puppy_id")
    @classmethod
    def puppies_must_differ(cls, v: UUID, info) -> UUID:
        swiper = info.data.get("swiper_puppy_id")
        if swiper is not None and v == swiper:
            raise ValueError("A puppy cannot swipe on itself.")
        return v


class SwipeRead(BaseModel):
    """Persisted swipe record."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    swiper_puppy_id: UUID
    swiped_puppy_id: UUID
    direction: SwipeDirection
    created_at: datetime


# ---------------------------------------------------------------------------
# Match schemas
# ---------------------------------------------------------------------------


class MatchRead(BaseModel):
    """A mutual match between two puppies."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    puppy_a_id: UUID
    puppy_b_id: UUID
    created_at: datetime

    # Populated when reading a specific puppy's matches
    puppy_a: Optional[PuppyPublicRead] = None
    puppy_b: Optional[PuppyPublicRead] = None


# ---------------------------------------------------------------------------
# Swipe result (response after a swipe action)
# ---------------------------------------------------------------------------


class SwipeResult(BaseModel):
    """Response returned after processing a swipe.

    When *is_match* is ``True``, *match* is populated with the newly created
    (or pre-existing) match record and both puppy profiles.
    """

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "swipe": {
                    "id": "aabbccdd-0000-0000-0000-000000000001",
                    "swiper_puppy_id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
                    "swiped_puppy_id": "7cb92a11-1234-4abc-9def-000000000001",
                    "direction": "like",
                    "created_at": "2026-02-18T10:00:00Z",
                },
                "is_match": True,
                "is_superlike": False,
                "match": {
                    "id": "bbccddee-0000-0000-0000-000000000002",
                    "puppy_a_id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
                    "puppy_b_id": "7cb92a11-1234-4abc-9def-000000000001",
                    "created_at": "2026-02-18T10:00:01Z",
                    "puppy_a": None,
                    "puppy_b": None,
                },
            }
        }
    )

    swipe: SwipeRead
    is_match: bool = Field(default=False, description="True when both puppies liked each other")
    is_superlike: bool = Field(
        default=False,
        description="True when the swipe that triggered the match was a super-like",
    )
    match: Optional[MatchRead] = Field(
        default=None,
        description="Populated only when is_match is True",
    )


# ---------------------------------------------------------------------------
# Pagination helpers
# ---------------------------------------------------------------------------


class PaginatedPuppies(BaseModel):
    items: list[PuppyPublicRead]
    total: int
    page: int = Field(ge=1)
    page_size: int = Field(ge=1, le=100)
    has_next: bool


class PaginatedMatches(BaseModel):
    items: list[MatchRead]
    total: int
    page: int = Field(ge=1)
    page_size: int = Field(ge=1, le=100)
    has_next: bool