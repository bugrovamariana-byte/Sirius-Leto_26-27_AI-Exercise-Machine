from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import models
import schemas
from database import get_db

router = APIRouter(
    prefix="/users",
    tags=["Пользователи (Задача Максима)"]
)

# ЗАДАЧА МАКСИМА 1: Регистрация нового пользователя
@router.post("/register", response_model=schemas.UserResponse, status_code=status.HTTP_201_CREATED)
def register_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    # 1. Проверить, нет ли уже пользователя с таким user.username в БД
    # 2. Захешировать пароль (не хранить в открытом виде!)
    # 3. Создать объект models.User, добавить в db, сделать commit() и refresh()
    raise HTTPException(status_code=501, detail="Максим еще пишет регистрацию")


# ЗАДАЧА МАКСИМА 2: Вход в аккаунт (логин)
@router.post("/login")
def login_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    # 1. Найти пользователя по user.username
    # 2. Сверить хеш пароля
    # 3. Вернуть успешный статус или JWT-токен
    raise HTTPException(status_code=501, detail="Максим еще пишет авторизацию")