from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.deps import get_db
from app.core.auth import get_current_user, require_admin
from app.models.project import Project
from app.models.project_member import ProjectMember
from app.models.user import User
from app.schemas.projects import ProjectCreate, ProjectOut, ProjectMemberOut

router = APIRouter(prefix="/projects", tags=["projects"])

@router.post("", status_code=201)
def create_project(payload: ProjectCreate, db: Session = Depends(get_db), admin=Depends(require_admin)):
    exists = db.query(Project).filter(Project.name == payload.name).first()
    if exists:
        raise HTTPException(status_code=409, detail="Project name already exists")

    project = Project(name=payload.name, description=payload.description)
    db.add(project)
    db.commit()
    db.refresh(project)
    return {"id": project.id, "name": project.name, "description": project.description}

@router.get("", response_model=list[ProjectOut])
def list_projects(db: Session = Depends(get_db), user=Depends(get_current_user)):
    # admin sees all projects
    if user.role == "admin":
        projects = db.query(Project).all()
    else:
        # users see only their projects
        projects = (
            db.query(Project)
            .join(ProjectMember, ProjectMember.project_id == Project.id)
            .filter(ProjectMember.user_id == user.id)
            .all()
        )

    result: list[ProjectOut] = []
    for p in projects:
        members_out = []
        for m in p.members:
            members_out.append(ProjectMemberOut(user_id=m.user.id, email=m.user.email, role=m.role))
        result.append(ProjectOut(id=p.id, name=p.name, description=p.description, members=members_out))
    return result

@router.get("/{project_id}", response_model=ProjectOut)
def get_project(project_id: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # authorization: admin ok, otherwise must be a member
    if user.role != "admin":
        member = db.query(ProjectMember).filter(
            ProjectMember.project_id == project_id,
            ProjectMember.user_id == user.id
        ).first()
        if not member:
            raise HTTPException(status_code=403, detail="Not allowed")

    members_out = [ProjectMemberOut(user_id=m.user.id, email=m.user.email, role=m.role) for m in project.members]
    return ProjectOut(id=project.id, name=project.name, description=project.description, members=members_out)

@router.post("/{project_id}/members/{user_id}", status_code=201)
def add_member(project_id: int, user_id: int, db: Session = Depends(get_db), admin=Depends(require_admin)):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    exists = db.query(ProjectMember).filter(
        ProjectMember.project_id == project_id,
        ProjectMember.user_id == user_id
    ).first()
    if exists:
        raise HTTPException(status_code=409, detail="User already in project")

    pm = ProjectMember(project_id=project_id, user_id=user_id, role="member")
    db.add(pm)
    db.commit()
    return {"message": "member added", "project_id": project_id, "user_id": user_id}

@router.post("/{project_id}/lead/{user_id}")
def assign_lead(project_id: int, user_id: int, db: Session = Depends(get_db), admin=Depends(require_admin)):
    # ensure user is in the project
    pm = db.query(ProjectMember).filter(
        ProjectMember.project_id == project_id,
        ProjectMember.user_id == user_id
    ).first()
    if not pm:
        raise HTTPException(status_code=404, detail="User is not a member of this project")

    # set this user as lead
    pm.role = "lead"
    db.commit()
    return {"message": "lead assigned", "project_id": project_id, "user_id": user_id}
