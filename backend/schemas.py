from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field

# --- СХЕМЫ ДЛЯ ПОЛЬЗОВАТЕЛЕЙ (для задачи Максима) ---

class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=30, description="Логин от 3 до 30 символв")
    password: str = Field(..., min_length=6, description="Пароль минимум 6 символов")

class UserResponse(BaseModel):
    id: int
    username: str

    class Config:
        from_attributes = True  # Позволяет Pydantic читать данные прямо из моделей SQLAlchemy


# --- СХЕМЫ ДЛЯ УПРАЖНЕНИЙ (для задачи Левы) ---

class ExerciseBase(BaseModel):
    title: str
    description: Optional[str] = None

class ExerciseResponse(ExerciseBase):
    id: int

    class Config:
        from_attributes = True


# --- СХЕМЫ ДЛЯ ТРЕНИРОВОК (для задачи Левы и стыковки с CV) ---

class WorkoutCreate(BaseModel):
    user_id: int
    exercise_id: int
    reps_count: int = Field(..., ge=0, description="Количество повторений (>= 0)")
    mistakes_count: int = Field(default=0, ge=0, description="Количество ошибок (>= 0)")
    ai_advice: Optional[str] = None

class WorkoutResponse(WorkoutCreate):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True