from config.database import Base
from sqlalchemy import Integer, String, Column, ForeignKey, Table
from sqlalchemy.orm import relationship, Mapped, MappedColumn

category_note = Table(
    "category_note",
    Base.metadata,
    Column("id_category", Integer, ForeignKey("categories.id"), primary_key=True),
    Column("id_note", Integer, ForeignKey("notes.id"), primary_key=True),
)

class Category(Base):
    __tablename__ = "categories"

    id: Mapped[int] = MappedColumn(Integer, primary_key=True, index=True, autoincrement=True)
    name: Mapped[str] = MappedColumn(String, nullable=False)
    color: Mapped[str] = MappedColumn(String, nullable=False)

    notes = relationship("Note", secondary=category_note, back_populates="categories")

    def __repr__(self):
        return f"<Category (id={self.id}, name={self.name}, color={self.color})>"
    
    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "color": self.color,
        }
