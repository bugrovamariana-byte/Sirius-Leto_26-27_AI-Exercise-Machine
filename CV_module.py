import time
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

mode = "squats"  # squats, pushups или plank
cnt = 0
pos = ""

t_plank = 0
t_prev = 0
running = False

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
        )  # перевод из BGR в RGB (MediaPipe работает с RGB)
        image.flags.writeable = False

        res = pose.process(image)  # передача в нейросеть для распознавания позы

        image.flags.writeable = True
        image = cv2.cvtColor(
            image, cv2.COLOR_RGB2BGR
        )  # перевод из RGB в BGR для вывода на экран через OpenCV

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

            # сюда подставляются углы с бэкенда (сейчас стоят заглушки для теста)
            knee_angle = 180
            elbow_angle = 180
            body_angle = 180

            # считаем приседания
            if mode == "squats":
                if knee_angle > 160:
                    pos = "up"
                if knee_angle < 95 and pos == "up":
                    pos = "down"
                    cnt = cnt + 1

            # считаем отжимания
            if mode == "pushups":
                if elbow_angle > 155:
                    pos = "up"
                if elbow_angle < 95 and pos == "up":
                    pos = "down"
                    cnt = cnt + 1

            # секундомер для планки
            if mode == "plank":
                lm = res.pose_landmarks.landmark
                shoulder_y = lm[mp_pose.PoseLandmark.LEFT_SHOULDER.value].y
                wrist_y = lm[mp_pose.PoseLandmark.LEFT_WRIST.value].y

                if body_angle > 160 and body_angle < 190 and shoulder_y < wrist_y - 0.05:
                    if running == False:
                        t_prev = time.time()
                        running = True
                    else:
                        now = time.time()
                        t_plank = t_plank + (now - t_prev)
                        t_prev = now
                else:
                    running = False  # пауза, если упал или прогнулся
        else:
            running = False

        # выводим текст в угол экрана
        if mode == "plank":
            text = "Plank: " + str(round(t_plank, 1)) + " sec"
        else:
            text = mode + ": " + str(cnt)

        cv2.putText(
            image, text, (20, 40), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2
        )

        cv2.imshow("AI Coach - CV Module (MediaPipe)", image)  # вывод видеоокна

        k = cv2.waitKey(10) & 0xFF
        if k == ord("q"):
            break  # остановка скрипта по нажатию "q"
        if k == ord("1"):
            mode = "squats"
            cnt = 0
            pos = ""
        if k == ord("2"):
            mode = "pushups"
            cnt = 0
            pos = ""
        if k == ord("3"):
            mode = "plank"
            t_plank = 0
            running = False

cap.release()
cv2.destroyAllWindows()
