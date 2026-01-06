from config.database import get_db
from fastapi import APIRouter, Depends, HTTPException
from models.category import Category
from services import category_service
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
import re


router = APIRouter(prefix="/categories", tags=["categories"])


@router.post("/createCategory")
def create_category(category: dict, db: Session = Depends(get_db)) -> dict:
    """
    Creates a new category.

    Args:
        category: dict
            Input payload containing category fields (e.g., name, color).
        db: Session
            SQLAlchemy session.

    Returns:
        A dictionary indicating success and a message.

    Raises:
        HTTPException
            If a required field is missing or invalid, an HTTPException with status_code=400
            and a detail message is raised.
            If a SQLAlchemyError occurs the session is rolled back and an
            HTTPException with status_code=500 and a detail message containing
            the database error is raised.
            For any other unexpected error an HTTPException with status_code=500
            and a generic error message is raised.
    """
    name = category.get("name")
    color = category.get("color")

    if not name or type(name) is not str or name.strip() == "":
        raise HTTPException(
            status_code=400,
            detail="Category name is required and must be a non-empty string.",
        )

    hex_color_re = re.compile(r"^#(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$")
    if not color or not hex_color_re.match(color):
        raise HTTPException(
            status_code=400, detail="Category color is required and must be valid."
        )

    try:
        new_category = Category(
            name=name,
            color=color,
        )
        category_service.create_category(db, new_category)
        return {"success": True, "message": "Category created successfully."}
    except SQLAlchemyError as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Database error: {e}")
    except:
        raise HTTPException(
            status_code=500, detail=f"An error occurred while creating the category."
        )

@router.get("/getCategories")
def get_categories(db: Session = Depends(get_db)) -> dict:
    """
    Retrieves all categories from the database.

    Args:
        db: Session
            SQLAlchemy session.

    Returns:
        A dictionary containing a list of all categories.
    """
    categories = category_service.get_categories(db)
    return {"categories": [category.to_dict() for category in categories]}

@router.get("/getCategoryFromNote/{note_id}")
def get_category_from_note(note_id: int, db: Session = Depends(get_db)) -> dict:
    """
    Retrieves the category associated with a specific note.

    Args:
        note_id: int
            The ID of the note.
        db: Session
            SQLAlchemy session.

    Returns:
        A dictionary containing the category details.

    Raises:
        HTTPException
            If no category is found for the given note_id, an HTTPException with status_code=404
            and a detail message is raised.
    """
    categories = category_service.get_categories_from_note(db, note_id)
    if categories:
        return {"categories": [category.to_dict() for category in categories]}
    return {"categories": []}