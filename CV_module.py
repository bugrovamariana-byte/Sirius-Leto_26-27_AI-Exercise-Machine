import cv2
import mediapipe as mp

mp_drawing = mp.solutions.drawing_utils
mp_pose = mp.solutions.pose

cap = None  # подключение к веб-камере
for index in [0, 1, 2]:
    temp_cap = cv2.VideoCapture(index, cv2.CAP_V4L2)
    if temp_cap.isOpened():
        ret, _ = temp_cap.read()
        if ret:
            cap = temp_cap
            print(f"камера подключена по индексу: {index}")
            break
    temp_cap.release()

if cap is None:
    print("ошибка")
    exit()

with mp_pose.Pose(
    min_detection_confidence=0.5, min_tracking_confidence=0.5
) as pose:  # настройка модели Pose
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            print("не удалось получить изображение")
            break

        image = cv2.cvtColor(
            frame, cv2.COLOR_BGR2RGB
        )  # перевод из RGB в BRG (MediaPipe работает с RGB)

        image.flags.writeable = False

        res = pose.process(image)  # передача в нейростеть для распознавания позы

        image.flags.writeable = True
        image = cv2.cvtColor(
            image, cv2.COLOR_RGB2BGR
        )  # перевод из RGB в BRG для вывода на экран через OpenCV

        if res.pose_landmarks:
            mp_drawing.draw_landmarks(
                image,
                res.pose_landmarks,
                mp_pose.POSE_CONNECTIONS,  # отрисовка скелета
                mp_drawing.DrawingSpec(
                    color=(0, 255, 0), thickness=2, circle_radius=2
                ),  # цвет точек (зеленый)
                mp_drawing.DrawingSpec(
                    color=(0, 200, 0), thickness=2, circle_radius=2
                ),  # цвета линий
            )

        cv2.imshow("AI Coach - CV Module (MediaPipe)", image)  # вывод видеоокон

        if cv2.waitKey(10) & 0xFF == ord("q"):
            break  # остановка скрипта по нажатию "q"

cap.release()
cv2.destroyAllWindows()
