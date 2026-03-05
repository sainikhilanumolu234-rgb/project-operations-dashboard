print("Running create_admin.py...")

from sqlalchemy.orm import Session
from app.db.session import SessionLocal, Base, engine
from app.models.user import User
from app.core.security import hash_password

Base.metadata.create_all(bind=engine)

def main():
    db: Session = SessionLocal()
    try:
        email = "admin@local.com"
        password = "Admin123"

        existing = db.query(User).filter(User.email == email).first()
        if existing:
            print("Admin already exists:", email)
            return

        user = User(email=email, hashed_password=hash_password(password), role="admin")
        db.add(user)
        db.commit()
        print("Admin created successfully:", email)
    finally:
        db.close()

if __name__ == "__main__":
    main()
