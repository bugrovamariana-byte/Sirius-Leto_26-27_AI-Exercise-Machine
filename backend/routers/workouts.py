from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import models
import schemas
from database import get_db

router = APIRouter(
    prefix="/workouts",
    tags=["Упражнения и тренировки (Задача Левы)"]
)

# ЗАДАЧА ЛЕВЫ 1: Получить список всех доступных упражнений
@router.get("/exercises", response_model=List[schemas.ExerciseResponse])
def get_exercises(db: Session = Depends(get_db)):
    # Вернуть все записи из таблицы models.Exercise
    return db.query(models.Exercise).all()


# ЗАДАЧА ЛЕВЫ 2: Сохранить результат завершенной тренировки
@router.post("/", response_model=schemas.WorkoutResponse, status_code=status.HTTP_201_CREATED)
def create_workout(workout: schemas.WorkoutCreate, db: Session = Depends(get_db)):
    # 1. Проверить, существуют ли user_id и exercise_id
    # 2. Сохранить подход в таблицу models.Workout
    raise HTTPException(status_code=501, detail="Лева еще пишет сохранение тренировки")


# ЗАДАЧА ЛЕВЫ 3: История тренировок конкретного пользователя
@router.get("/history/{user_id}", response_model=List[schemas.WorkoutResponse])
def get_user_workouts(user_id: int, db: Session = Depends(get_db)):
    # Вернуть все тренировки пользователя с этим user_id
    return db.query(models.Workout).filter(models.Workout.user_id == user_id).all()