from pydantic import BaseModel

class Settings(BaseModel):
    secret_key: str = "change_this_secret_later"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

settings = Settings()
