from fastapi import APIRouter, Depends
from app.core.auth import require_admin

router = APIRouter(prefix="/admin", tags=["admin"])

@router.get("/ping")
def ping_admin(admin_user = Depends(require_admin)):
    return {"message": "admin ok", "email": admin_user.email}
