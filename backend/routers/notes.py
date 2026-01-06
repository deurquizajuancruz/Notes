from datetime import date
from models.note import Note, StateEnum, NoteIn
from models.category import category_note
from config.database import get_db
from fastapi import APIRouter, Depends, HTTPException
from services import note_service
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from typing import Optional

router = APIRouter(prefix="/notes", tags=["notes"])


@router.post("/submitNote")
def submit_note(note: NoteIn, db: Session = Depends(get_db)) -> dict:
    """
    Submits a new note.

    Args:
        note: NoteIn
            Input payload containing note fields (e.g., title, content).
        db: Session
            SQLAlchemy session.

    Returns:
        A dictionary indicating success and a message.

    Raises:
        HTTPException
            If a SQLAlchemyError occurs the session is rolled back and an
            HTTPException with status_code=500 and a detail message containing
            the database error is raised.
            For any other unexpected error an HTTPException with status_code=500
            and a generic error message is raised.
    """
    try:
        category_ids = note.categories if hasattr(note, 'categories') else None
        note_model = Note(
            title=note.title,
            content=note.content,
            state=StateEnum.ACTIVE,
            date_created=date.today(),
            date_updated=date.today(),
        )
        note_service.create_note(db, note_model, category_ids=category_ids)
        return {"success": True, "message": "Note submitted successfully."}
    except SQLAlchemyError as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Database error: {e}")
    except:
        raise HTTPException(
            status_code=500, detail=f"An error occurred while submitting the note."
        )


@router.get("/getNotes/{filter}")
def get_notes(filter: str, db: Session = Depends(get_db)) -> dict:
    """
    Retrieves the notes from the database based on a filter string.

    Args:
        filter: str
            Filter to apply when retrieving notes. If the value is "all" (case-sensitive),
            the function requests all notes; otherwise the provided filter is converted
            to upper-case and passed to the underlying note_service.
        db: Session
            SQLAlchemy Session.

    Returns:
        A dictionary indicating success and the list of notes.

    Raises:
        HTTPException
            If a SQLAlchemyError is raised by the data layer, the session is rolled
            back and an HTTPException with status_code=500 is raised and includes
            the original database error message.
            For any other unexpected error, an HTTPException with status_code=500 is
            raised with a generic error message.
    """
    try:
        if filter == "all":
            notes = note_service.get_notes(db, "")
        else:
            # Keep the original enum values ('active','archived')
            notes = note_service.get_notes(db, filter.lower())
        return {"success": True, "notes": [n.to_dict() for n in notes]}
    except SQLAlchemyError as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Database error: {e}")
    except:
        raise HTTPException(
            status_code=500, detail=f"An error occurred while retrieving notes."
        )


@router.get("/search")
def search_notes(
    q: str,
    state: Optional[str] = None,
    category_id: Optional[int] = None,
    skip: int = 0,
    limit: int = 50,
    sort: str = "updated_desc",
    db: Session = Depends(get_db),
) -> dict:
    """Search notes by text with optional filters and pagination."""
    try:
        notes = note_service.search_notes(
            db,
            query=q,
            state=state,
            category_id=category_id,
            skip=skip,
            limit=limit,
            sort=sort,
        )
        return {"success": True, "notes": [n.to_dict() for n in notes]}
    except SQLAlchemyError as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Database error: {e}")
    except Exception:
        raise HTTPException(status_code=500, detail="An error occurred while searching notes.")


@router.get("/getNotesByCategory/{category_id}")
def get_notes_by_category(category_id: int, db: Session = Depends(get_db)) -> dict:
    """
    Retrieve notes that belong to a given category id.
    """
    try:
        notes = note_service.get_notes_by_category(db, category_id)
        return {"success": True, "notes": [n.to_dict() for n in notes]}
    except SQLAlchemyError as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Database error: {e}")
    except:
        raise HTTPException(status_code=500, detail=f"An error occurred while retrieving notes by category.")


@router.patch("/updateNote/{note_id}")
def update_note(note_id: int, note: NoteIn, db: Session = Depends(get_db)) -> dict:
    """
    Updates an existing note in the database.

    Args:
        note_id: int
            ID of the note to update.
        note: NoteIn
            Pydantic/input schema containing updated title and content.
        db: Session
            SQLAlchemy session.

    Returns:
        A dictionary indicating success, a message, and the updated note.

    Raises:
        HTTPException
            If no note with the given ID exists.
            If a database error occurs. The database session will be
            rolled back in this case.
            For any other unexpected errors while updating the note.
    """
    try:
        existing_note = note_service.get_note_by_id(db, note_id)
        if not existing_note:
            raise HTTPException(status_code=404, detail="Note not found.")
        existing_note.title = note.title
        existing_note.content = note.content
        existing_note.date_updated = date.today()
        updated_note = note_service.update_note(db, existing_note)
        return {
            "success": True,
            "message": "Note updated successfully.",
            "note": updated_note.to_dict(),
        }
    except SQLAlchemyError as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Database error: {e}")
    except:
        raise HTTPException(
            status_code=500, detail=f"An error occurred while updating the note."
        )


@router.patch("/changeState/{note_id}")
def change_note_state(note_id: int, db: Session = Depends(get_db)) -> dict:
    """
    Changes the state of an existing note.

    Args:
        note_id: int
            The identifier of the note to change its state.
        db: Session
            SQLAlchemy session.

    Returns:
        A dictionary indicating success, a message, and the updated note.

    Raises:
        HTTPException:
            If no note with the given ID exists.
            If a SQLAlchemyError occurs while updating the database. In this case
            the session is rolled back and the exception details are included in the
            response message.
            For any other unexpected error while archiving/activating the note.
    """
    try:
        existing_note = note_service.get_note_by_id(db, note_id)
        if not existing_note:
            raise HTTPException(status_code=404, detail="Note not found.")
        if existing_note.state == StateEnum.ARCHIVED:
            existing_note.state = StateEnum.ACTIVE
            message = "Note activated successfully."
        else:
            existing_note.state = StateEnum.ARCHIVED
            message = "Note archived successfully."
        existing_note.date_updated = date.today()
        updated_note = note_service.update_note(db, existing_note)
        return {"success": True, "message": message, "note": updated_note.to_dict()}
    except SQLAlchemyError as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Database error: {e}")
    except:
        raise HTTPException(
            status_code=500, detail=f"An error occurred while archiving the note."
        )


@router.post("/deleteNote/{note_id}")
def delete_note(note_id: int, db: Session = Depends(get_db)) -> dict:
    """
    Deletes an existing note from the database.

    Args:
        note_id: int
            The identifier of the note to delete.
        db: Session
            SQLAlchemy session.

    Returns:
        A dictionary indicating success and a message.

    Raises:
        HTTPException:
            If no note with the given ID exists.
            If a SQLAlchemyError occurs while deleting the note. In this case
            the session is rolled back and the exception details are included in the
            response message.
            For any other unexpected error while deleting the note.
    """
    try:
        deleted_note = note_service.delete_note(db, note_id)
        if not deleted_note:
            raise HTTPException(status_code=404, detail="Note not found.")
        return {"success": True, "message": "Note deleted successfully."}
    except SQLAlchemyError as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Database error: {e}")
    except:
        raise HTTPException(
            status_code=500, detail=f"An error occurred while deleting the note."
        )

@router.post("/removeCategory/{note_id}/{category_id}")
def remove_category_from_note(note_id: int, category_id: int, db: Session = Depends(get_db)) -> dict:
    """
    Remove a category from a note.

    Args:
        note_id: int
            ID of the note.
        category_id: int
            ID of the category to remove from the note.
        db: Session
            SQLAlchemy session.

    Returns:
        A dictionary indicating success and a message.
    
    Raises:
        HTTPException:
            If the note or category is not found, or if the association does not exist.
            If a SQLAlchemyError occurs while updating the database. In this case,
            the session is rolled back and the exception details are included in the
            response message.
            For any other unexpected error while removing the category from the note.
    """
    try:
        removed = note_service.remove_category_from_note(db, note_id, category_id)
        if not removed:
            raise HTTPException(status_code=404, detail="Note or category not found, or association did not exist.")
        return {"success": True}
    except SQLAlchemyError as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Database error: {e}")
    except Exception:
        raise HTTPException(status_code=500, detail=f"An error occurred while removing the category from the note.")


@router.get("/stats")
def notes_stats(db: Session = Depends(get_db)) -> dict:
    """Return aggregate stats for notes and categories."""
    try:
        stats = note_service.notes_stats(db)
        return {"success": True, "stats": stats}
    except SQLAlchemyError as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Database error: {e}")
    except Exception:
        raise HTTPException(status_code=500, detail="An error occurred while retrieving stats.")


@router.post("/addCategory/{note_id}/{category_id}")
def add_category_to_note(note_id: int, category_id: int, db: Session = Depends(get_db)) -> dict:
    """Add a category to a note."""
    try:
        added = note_service.add_category_to_note(db, note_id, category_id)
        if not added:
            raise HTTPException(status_code=404, detail="Note or category not found.")
        return {"success": True}
    except SQLAlchemyError as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Database error: {e}")
    except Exception:
        raise HTTPException(status_code=500, detail="An error occurred while adding the category to the note.")

