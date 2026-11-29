from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# Путь к файлу базы данных (создастся автоматически в папке backend)
SQLALCHEMY_DATABASE_URL = "sqlite:///./trainer.db"

# check_same_thread=False нужен специально для SQLite при работе с FastAPI
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)

# Фабрика сессий для общения с БД
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Базовый класс, от которого наследуются все модели таблиц
Base = declarative_base()

# Зависимость (Dependency) для получения сессии БД в эндпоинтах
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()