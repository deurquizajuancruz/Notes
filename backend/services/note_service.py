from __future__ import annotations
from models.note import Note, StateEnum
from models.category import Category
from services.category_service import get_category_by_id
from sqlalchemy import func
from typing import Optional, Literal

def create_note(db, note: Note, category_ids: list[int] | None = None) -> Note:
    """
    Creates a new note in the database.
    
    Args:
        db: Session
            SQLAlchemy session.
        note: Note
            Note model instance to be created.
    
    Returns:
        note: Note
            The created note instance.
    """
    ids = None
    if category_ids is not None:
        ids = category_ids
    elif note.categories:
        ids = note.categories

    if ids:
        categories = db.query(Category).filter(Category.id.in_(ids)).all()
        note.categories = []
        note.categories.extend(categories)
    db.add(note)
    db.commit()
    db.refresh(note)
    return note

def get_notes(db, filter: str) -> list[Note]:
    """
    Retrieves notes from the database using the provided filter.

    Args:
        db: Session
            SQLAlchemy session.
        filter: str
            The filter to apply when retrieving notes. If empty, all notes are retrieved.
    
    Returns:
        list[Note]:
            A list of Note instances matching the filter.
    """
    if not filter:
        return db.query(Note).order_by(Note.date_updated.desc()).all()
    
    # Convert string to enum
    try:
        state_enum = StateEnum(filter)
    except ValueError:
        # If invalid filter, return empty list
        return []
    
    return (
        db.query(Note)
        .filter(Note.state == state_enum)
        .order_by(Note.date_updated.desc())
        .all()
    )


def get_notes_by_category(db, category_id: int) -> list[Note]:
    """
    Retrieve notes associated with a given category id.

    Args:
        db: Session
        category_id: int

    Returns:
        list[Note]
    """
    from models.category import category_note
    return (
        db.query(Note)
        .join(category_note, Note.id == category_note.c.id_note)
        .filter(category_note.c.id_category == category_id)
        .order_by(Note.date_updated.desc())
        .all()
    )

def delete_note(db, note_id: int) -> bool:
    """
    Deletes a note from the database by its ID.

    Args:
        db: Session
            SQLAlchemy session.
        note_id: int
            ID of the note to be deleted.
    
    Returns:
        bool:
            True if the note was deleted, False if the note was not found.
    """
    note = db.query(Note).filter(Note.id == note_id).first()
    if note:
        db.delete(note)
        db.commit()
        return True
    return False

def get_note_by_id(db, note_id: int) -> Note:
    """
    Retrieves a note from the database by its ID.

    Args:
        db: Session
            SQLAlchemy session.
        note_id: int
            ID of the note to retrieve.

    Returns:
        Note:
            The Note if found, else None.
    """
    return db.query(Note).filter(Note.id == note_id).first()

def update_note(db, note: Note) -> Note:
    """
    Updates an existing note in the database.

    Args:
        db: Session
            SQLAlchemy session.
        note: Note
            Note model instance with updated data.

    Returns:
        Note:
            The updated Note.
    """
    db.commit()
    db.refresh(note)
    return note


def remove_category_from_note(db, note_id: int, category_id: int) -> bool:
    """
    Remove a category association from a note.

    Args:
        db: Session
            SQLAlchemy session.
        note_id: int
            ID of the note.
        category_id: int
            ID of the category to remove.

    Returns:
        True if removed, False if note or category not found or association didn't exist.
    """
    note = get_note_by_id(db, note_id)
    category = get_category_by_id(db, category_id)
    if not note or not category or category not in note.categories:
        return False

    try:
        note.categories.remove(category)
        db.commit()
        db.refresh(note)
        return True
    except Exception as e:
        db.rollback()
        return False

def add_category_to_note(db, note_id: int, category_id: int) -> bool:
    """Add a category association to a note if not present."""
    note = get_note_by_id(db, note_id)
    category = get_category_by_id(db, category_id)
    if not note or not category:
        return False
    if category in note.categories:
        return True
    try:
        note.categories.append(category)
        db.commit()
        db.refresh(note)
        return True
    except Exception:
        db.rollback()
        return False


def search_notes(
    db,
    query: str,
    state: Optional[str] = None,
    category_id: Optional[int] = None,
    skip: int = 0,
    limit: int = 50,
    sort: Literal["updated_desc", "created_desc", "title_asc"] = "updated_desc",
) -> list[Note]:
    """
    Full-text style search over title and content with optional filters.

    Args:
        db: Session
        query: str
        state: Optional[str] - filter by note state (e.g., 'active'/'archived')
        category_id: Optional[int] - restrict to a category
        skip: int - pagination offset
        limit: int - pagination size
        sort: one of ['updated_desc','created_desc','title_asc']

    Returns:
        list[Note]
    """
    q = db.query(Note)

    # Convert state string to enum
    if state:
        try:
            state_enum = StateEnum(state.lower())
            q = q.filter(Note.state == state_enum)
        except ValueError:
            # Invalid state, skip filter
            pass

    if category_id:
        from models.category import category_note as cn
        q = q.join(cn, Note.id == cn.c.id_note).filter(cn.c.id_category == category_id)

    if query:
        like = f"%{query}%"
        q = q.filter((Note.title.ilike(like)) | (Note.content.ilike(like)))

    if sort == "created_desc":
        q = q.order_by(Note.date_created.desc())
    elif sort == "title_asc":
        q = q.order_by(Note.title.asc())
    else:
        q = q.order_by(Note.date_updated.desc())

    q = q.offset(max(0, int(skip))).limit(max(1, int(limit)))
    return q.all()


def notes_stats(db) -> dict:
    """Return aggregate stats: total, active, archived, per-category counts."""
    total = db.query(func.count(Note.id)).scalar() or 0
    active = db.query(func.count(Note.id)).filter(Note.state == "ACTIVE").scalar() or 0
    archived = db.query(func.count(Note.id)).filter(Note.state == "ARCHIVED").scalar() or 0

    # Per-category counts
    from models.category import Category, category_note as cn
    rows = (
        db.query(Category.id, Category.name, func.count(cn.c.id_note))
        .join(cn, Category.id == cn.c.id_category, isouter=True)
        .group_by(Category.id, Category.name)
        .all()
    )
    categories = [
        {"id": cid, "name": name, "count": int(count or 0)} for cid, name, count in rows
    ]
    return {"total": int(total), "active": int(active), "archived": int(archived), "categories": categories}
