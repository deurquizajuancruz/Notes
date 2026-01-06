from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:1234@localhost:5432/enoters_db")

# Enable pool pre-ping to handle stale connections; echo can be toggled via env
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    echo=os.getenv("SQLALCHEMY_ECHO", "false").lower() == "true",
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    """Provide a database session for request-scoped use.

    This generator function creates a new database session from the SessionLocal factory,
    yields it to the caller, and guarantees the session is closed 
    when the caller is done or an exception occurs.    

    Yields:
        sqlalchemy.orm.Session: An active database session instance.

    Usage:
        In FastAPI route dependencies:
            def route(db: Session = Depends(get_db)):
                ...
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
