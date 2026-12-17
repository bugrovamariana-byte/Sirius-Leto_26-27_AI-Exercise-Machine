import { useRef, useState } from 'react';
import {
    Activity,
    AlertTriangle,
    ArrowLeft,
    Camera,
    CheckCircle2,
    CheckSquare,
    Clock,
    Dumbbell,
    Pause,
    Play,
} from 'lucide-react';
import type { Exercise, AnalyzeFrameResponse } from '../types/api';
import { MOCK_ERRORS_BY_EXERCISE } from '../mocks/mockData';

interface ActiveProps {
    exercise: Exercise;
    target: number;
    countdown: number;
    onSkipCountdown: () => void;
    reps: number;
    seconds: number;
    paused: boolean;
    feedback: AnalyzeFrameResponse;
    onTogglePause: () => void;
    onAddRep: () => void;
    onAddError: (errText: string) => void;
    onBack: () => void;
    onFinish: () => void;
}

export function ActiveWorkoutScreen({
    exercise,
    target,
    countdown,
    onSkipCountdown,
    reps,
    seconds,
    paused,
    feedback,
    onTogglePause,
    onAddRep,
    onAddError,
    onBack,
    onFinish,
}: ActiveProps) {
    const [cameraActive, setCameraActive] = useState(false);
    const videoRef = useRef<HTMLVideoElement | null>(null);

    const progressPercent = Math.min(100, Math.round((reps / target) * 100));

    const formatTime = (sec: number) => {
        const mins = Math.floor(sec / 60).toString().padStart(2, '0');
        const rem = (sec % 60).toString().padStart(2, '0');
        return `${mins}:${rem}`;
    };

    const toggleCamera = async () => {
        if (cameraActive) {
            if (videoRef.current?.srcObject) {
                (videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
                videoRef.current.srcObject = null;
            }
            setCameraActive(false);
            return;
        }
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            if (videoRef.current) videoRef.current.srcObject = stream;
            setCameraActive(true);
        } catch {
            alert('Нет доступа к камере. Используйте кнопки симуляции ниже.');
        }
    };

    const triggerError = () => {
        const list = MOCK_ERRORS_BY_EXERCISE[exercise.id] || ['Держите спину ровнее!'];
        const randomErr = list[Math.floor(Math.random() * list.length)];
        onAddError(randomErr);
    };

    const handleFinish = () => {
        if (videoRef.current?.srcObject) {
            (videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
        }
        onFinish();
    };

    return (
        <div className="dashboard-container">
            <div className="dashboard-topbar">
                <div className="workout-topbar-left">
                    <button className="btn-back-pro" onClick={onBack} title="Назад к выбору">
                        <ArrowLeft size={18} />
                        <span>Назад</span>
                    </button>
                    <div>
                        <div className={paused ? 'status-pill paused' : 'status-pill'}>
                            <span className="pulse-dot" />
                            <span>
                                {countdown > 0
                                    ? `Подготовка: ${countdown} сек.`
                                    : paused
                                        ? 'Тренировка на паузе'
                                        : 'ИИ-анализ техники: Активен'}
                            </span>
                        </div>
                        <h1>{exercise.title} — Активный подход</h1>
                    </div>
                </div>
            </div>

            <div className="workout-pro-grid">
                <div className="workout-video-column">
                    <div className="camera-viewport-pro">
                        <video ref={videoRef} autoPlay playsInline muted className={cameraActive ? 'video-feed' : 'hidden'} />

                        {!cameraActive && (
                            <div className="camera-placeholder">
                                <div className="scan-grid-bg" />
                                <div className="skeleton-demo-badge">Распознавание позы готово (33 точки)</div>
                                <button className="btn-camera-cta" onClick={toggleCamera}>
                                    <Camera size={16} />
                                    <span>Включить веб-камеру</span>
                                </button>
                            </div>
                        )}

                        {countdown > 0 && (
                            <div className="countdown-overlay">
                                <span className="countdown-label">ПРИГОТОВЬТЕСЬ И ОТОЙДИТЕ ОТ КАМЕРЫ</span>
                                <div className="countdown-digit">{countdown}</div>
                                <button className="btn-glass" onClick={onSkipCountdown}>
                                    Пропустить отсчёт
                                </button>
                            </div>
                        )}

                        <div className="telemetry-overlay">
                            <div>УГОЛ В СУСТАВЕ: <span className="neon-green">{feedback.isCorrect ? '87°' : '124°'}</span></div>
                            <div>СЧЁТЧИК: <span className="neon-green">{reps}</span></div>
                        </div>

                        {!feedback.isCorrect && countdown === 0 && (
                            <div className="error-banner-overlay">
                                {feedback.feedbackMessage.toUpperCase()}
                            </div>
                        )}
                    </div>

                    <div className="simulation-panel">
                        <span className="sim-label">Тест-панель (заглушка CV):</span>
                        {exercise.unit === 'reps' && (
                            <button className="btn-glass small" onClick={onAddRep} disabled={countdown > 0}>
                                +1 Повторение
                            </button>
                        )}
                        <button className="btn-danger-outline small" onClick={triggerError} disabled={countdown > 0}>
                            Симулировать ошибку
                        </button>
                        <details className="json-inline">
                            <summary>JSON</summary>
                            <pre>{JSON.stringify({ exercise: exercise.id, reps, status: feedback.isCorrect ? 'Отлично' : 'Ошибка' }, null, 2)}</pre>
                        </details>
                    </div>
                </div>

                <div className="workout-stats-column-pro setup-glass-card">
                    <div className="metric-card-pro">
                        <div className="metric-card-top">
                            <span className="muscle-badge">
                                {exercise.unit === 'reps' ? 'Повторения' : 'Удержание (сек)'}
                            </span>
                            <Dumbbell size={18} className="meta-icon" />
                        </div>
                        <div className="stat-huge-number">
                            {reps} <span className="stat-target">/ {target}</span>
                        </div>
                        <div className="progress-track">
                            <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
                        </div>
                        <span className="progress-caption">Выполнение цели: {progressPercent}%</span>
                        <Activity size={72} className="bg-watermark-icon" />
                    </div>

                    <div className="metric-card-pro">
                        <div className="metric-card-top">
                            <span className="muscle-badge">Время подхода</span>
                            <Clock size={18} className="meta-icon" />
                        </div>
                        <div className="stat-time">{formatTime(seconds)}</div>
                        <Clock size={64} className="bg-watermark-icon" />
                    </div>

                    <div className={feedback.isCorrect ? 'status-card-pro ok' : 'status-card-pro err'}>
                        <div className="metric-card-top">
                            <span className="stat-label">ТЕХНИКА ВЫПОЛНЕНИЯ</span>
                            {feedback.isCorrect ? (
                                <CheckCircle2 size={18} className="ok-icon" />
                            ) : (
                                <AlertTriangle size={18} className="err-icon" />
                            )}
                        </div>
                        <div className={feedback.isCorrect ? 'status-good' : 'status-bad'}>
                            {countdown > 0 ? 'Ожидание старта...' : feedback.isCorrect ? 'Отлично' : feedback.feedbackMessage}
                        </div>
                    </div>

                    <div className="workout-controls">
                        <button className="btn-finish flex-btn" onClick={handleFinish}>
                            <CheckSquare size={17} />
                            <span>ЗАВЕРШИТЬ</span>
                        </button>
                        <button className="btn-pause flex-btn" onClick={onTogglePause}>
                            {paused ? <Play size={17} /> : <Pause size={17} />}
                            <span>{paused ? 'ПРОДОЛЖИТЬ' : 'ПАУЗА'}</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
