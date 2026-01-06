from __future__ import annotations
from models.note import Note
from models.category import Category, category_note


def create_category(db, category: Category) -> Category:
    """
    Creates a new category in the database.

    Args:
        db: Session
            SQLAlchemy session.
        category: Category
            Category model instance to be created.

    Returns:
        category: Category
            The created category instance.
    """
    db.add(category)
    db.commit()
    db.refresh(category)
    return category


def get_categories(db) -> list[Category]:
    """
    Retrieves all categories from the database.

    Args:
        db: Session
            SQLAlchemy session.

    Returns:
        list[Category]
            A list of all category instances.
    """
    return db.query(Category).all()


def get_categories_from_note(db, note_id: int):
    """
    Retrieves all categories associated with a specific note.
    (In case a note can belong to multiple categories)

    Args:
        db: Session
            SQLAlchemy session.
        note_id: int
            The ID of the note.

    Returns:
        list[Category]
            A list of category instances associated with the note.
    """
    return (
        db.query(Category)
        .join(category_note, Category.id == category_note.c.id_category)
        .join(Note, Note.id == category_note.c.id_note)
        .filter(Note.id == note_id)
        .all()
    )

def get_category_by_id(db, category_id: int) -> Category | None:
    """
    Retrieves a category by its ID.

    Args:
        db: Session
            SQLAlchemy session.
        category_id: int
            The ID of the category.

    Returns:
        Category | None
            The category instance if found, otherwise None.
    """
    return db.query(Category).filter(Category.id == category_id).first()