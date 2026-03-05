from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.deps import get_db
from app.core.auth import require_admin
from app.core.security import hash_password
from app.models.user import User
from app.schemas.users import UserCreate

router = APIRouter(prefix="/users", tags=["users"])

@router.post("", status_code=201)
def create_user(payload: UserCreate, db: Session = Depends(get_db), admin=Depends(require_admin)):
    email = payload.email.lower()

    existing = db.query(User).filter(User.email == email).first()
    if existing:
        raise HTTPException(status_code=409, detail="User already exists")

    user = User(
        email=email,
        hashed_password=hash_password(payload.password),
        role=payload.role
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"id": user.id, "email": user.email, "role": user.role}

@router.get("")
def list_users(db: Session = Depends(get_db), admin=Depends(require_admin)):
    users = db.query(User).order_by(User.id.asc()).all()
    return [{"id": u.id, "email": u.email, "role": u.role} for u in users]
