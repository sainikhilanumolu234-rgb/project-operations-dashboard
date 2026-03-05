from pydantic import BaseModel
from typing import Optional, List

class ProjectCreate(BaseModel):
    name: str
    description: Optional[str] = None

class ProjectMemberOut(BaseModel):
    user_id: int
    email: str
    role: str

class ProjectOut(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    members: List[ProjectMemberOut] = []
