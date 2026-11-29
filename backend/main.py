from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import models
from database import engine, SessionLocal
from routers import users, workouts

# Автоматически создаем таблицы в trainer.db при запуске сервера
models.Base.metadata.create_all(bind=engine)

# Функция автонаполнения справочника упражнений при первом запуске
def init_exercises():
    db = SessionLocal()
    try:
        if db.query(models.Exercise).count() == 0:
            default_exercises = [
                models.Exercise(
                    title="Приседания",
                    description="Базовое упражнение на ноги и ягодицы. Контроль глубины приседа (угол в колене ~90*) и прямой спины."
                ),
                models.Exercise(
                    title="Отжимания",
                    description="Базовое упражнение на грудь и трицепс. Контроль сгибания рук в локтях и ровного положения корпусаа."
                
                ),
                models.Exercise(
                    title="Планка",
                    description="Статическое упражнение на мышцы кора. контроль прямой линии от плеч до пяток без прогиба в пояснице."
                ),
            ]
            db.add_all(default_exercises)
            db.commit()
    finally:
        db.close()


init_exercises()


app = FastAPI(
    title="ИИ-Тренер API",
    description="Бэкенд для проекта Сириус.Лето 2026–2027",
    version="0.1.0"
)

# Разрешаем запросы с любых доменов (на этапе разработки)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Регистрируем маршруты в основном приложении
app.include_router(users.router)
app.include_router(workouts.router)

@app.get("/")
def root():
    return {
        "status": "ok",
        "message": "Сервер ИИ-Тренера успешно запущен!"
    }