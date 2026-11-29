from datetime import datetime
from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Text
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)

    # Связь с тренировками пользователя
    workouts = relationship("Workout", back_populates="user")


class Exercise(Base):
    __tablename__ = "exercises"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, unique=True, nullable=False)  # Например: "Приседания"
    description = Column(Text, nullable=True)

    # Связь с тренировками по этому упражнению
    workouts = relationship("Workout", back_populates="exercise")


class Workout(Base):
    __tablename__ = "workouts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    exercise_id = Column(Integer, ForeignKey("exercises.id"), nullable=False)
    reps_count = Column(Integer, default=0)       # Количество засчитанных повторений
    mistakes_count = Column(Integer, default=0)   # Количество зафиксированных ошибок
    ai_advice = Column(Text, nullable=True)       # Итоговый совет от методиста/ИИ
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="workouts")
    exercise = relationship("Exercise", back_populates="workouts")