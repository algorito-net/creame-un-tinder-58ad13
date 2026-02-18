import uuid
from datetime import datetime
from enum import Enum as PyEnum

from sqlalchemy import (
    Column,
    String,
    Integer,
    Text,
    DateTime,
    ForeignKey,
    Enum,
    UniqueConstraint,
    Index,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship, DeclarativeBase
from sqlalchemy.sql import func


class Base(DeclarativeBase):
    pass


class SwipeDirection(str, PyEnum):
    like = "like"
    dislike = "dislike"
    superlike = "superlike"


class Puppy(Base):
    __tablename__ = "puppies"

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        nullable=False,
        index=True,
    )
    name = Column(String(100), nullable=False)
    breed = Column(String(150), nullable=False)
    age = Column(Integer, nullable=False)  # age in months
    bio = Column(Text, nullable=True)
    photo_url = Column(String(2048), nullable=True)
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    # Relationships
    swipes_made = relationship(
        "Swipe",
        foreign_keys="Swipe.swiper_id",
        back_populates="swiper",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    swipes_received = relationship(
        "Swipe",
        foreign_keys="Swipe.swiped_id",
        back_populates="swiped",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    matches_as_puppy1 = relationship(
        "Match",
        foreign_keys="Match.puppy1_id",
        back_populates="puppy1",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    matches_as_puppy2 = relationship(
        "Match",
        foreign_keys="Match.puppy2_id",
        back_populates="puppy2",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<Puppy id={self.id} name={self.name!r} breed={self.breed!r}>"


class Swipe(Base):
    __tablename__ = "swipes"

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        nullable=False,
        index=True,
    )
    swiper_id = Column(
        UUID(as_uuid=True),
        ForeignKey("puppies.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    swiped_id = Column(
        UUID(as_uuid=True),
        ForeignKey("puppies.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    direction = Column(
        Enum(SwipeDirection, name="swipe_direction_enum"),
        nullable=False,
    )
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    # Relationships
    swiper = relationship(
        "Puppy",
        foreign_keys=[swiper_id],
        back_populates="swipes_made",
    )
    swiped = relationship(
        "Puppy",
        foreign_keys=[swiped_id],
        back_populates="swipes_received",
    )

    __table_args__ = (
        UniqueConstraint("swiper_id", "swiped_id", name="uq_swipe_swiper_swiped"),
        Index("ix_swipes_swiper_swiped", "swiper_id", "swiped_id"),
        Index("ix_swipes_direction", "direction"),
    )

    def __repr__(self) -> str:
        return (
            f"<Swipe id={self.id} swiper={self.swiper_id} "
            f"swiped={self.swiped_id} direction={self.direction}>"
        )


class Match(Base):
    __tablename__ = "matches"

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        nullable=False,
        index=True,
    )
    puppy1_id = Column(
        UUID(as_uuid=True),
        ForeignKey("puppies.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    puppy2_id = Column(
        UUID(as_uuid=True),
        ForeignKey("puppies.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    # Relationships
    puppy1 = relationship(
        "Puppy",
        foreign_keys=[puppy1_id],
        back_populates="matches_as_puppy1",
    )
    puppy2 = relationship(
        "Puppy",
        foreign_keys=[puppy2_id],
        back_populates="matches_as_puppy2",
    )

    __table_args__ = (
        UniqueConstraint("puppy1_id", "puppy2_id", name="uq_match_puppy1_puppy2"),
        Index("ix_matches_puppy1_puppy2", "puppy1_id", "puppy2_id"),
    )

    def __repr__(self) -> str:
        return (
            f"<Match id={self.id} puppy1={self.puppy1_id} puppy2={self.puppy2_id}>"
        )