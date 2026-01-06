from config.database import Base
from datetime import date
import enum
from pydantic import BaseModel, Field
from sqlalchemy import Integer, String, Enum, Date
from sqlalchemy.orm import MappedColumn, Mapped, relationship
from models.category import category_note
from typing import List, Optional

class StateEnum(enum.Enum):
    ACTIVE = "active"
    ARCHIVED = "archived"


class NoteIn(BaseModel):
    title: str = Field(..., min_length=1)
    content: str = Field(..., min_length=1)
    categories: Optional[List[int]] = None


class Note(Base):
    __tablename__ = "notes"

    id: Mapped[int] = MappedColumn(
        Integer, primary_key=True, index=True, autoincrement=True
    )
    title: Mapped[str] = MappedColumn(String, nullable=False)
    content: Mapped[str] = MappedColumn(String, nullable=False)
    state: Mapped[StateEnum] = MappedColumn(Enum(StateEnum), nullable=False)
    date_created: Mapped[date] = MappedColumn(Date, nullable=False)
    date_updated: Mapped[date] = MappedColumn(Date, nullable=False)

    categories = relationship(
        "Category", secondary=category_note, back_populates="notes"
    )

    def __repr__(self):
        return f"<Note ({self.id}, title={self.title}, content={self.content}, state={self.state}, created={self.date_created}, updated={self.date_updated})>"

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "content": self.content,
            "state": self.state.value,
            "date_created": str(self.date_created),
            "date_updated": str(self.date_updated),
        }
