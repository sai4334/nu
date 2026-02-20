"""
Deprecated SQLAlchemy wrapper — replaced by MongoDB. Kept for compatibility.
Use `backend.mongo` for database operations.
"""

def init_db(app):
    # no-op for SQLAlchemy
    return
