from fastapi import FastAPI

from app.db.session import Base, engine
from app.models import user, project, project_member  # important: import models so tables register

from app.api.auth import router as auth_router
from app.api.admin import router as admin_router
from app.api.users import router as users_router
from app.api.projects import router as projects_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Project Operations Dashboard")

app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(users_router)
app.include_router(projects_router)

@app.get("/health")
def health():
    return {"status": "ok"}


from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)