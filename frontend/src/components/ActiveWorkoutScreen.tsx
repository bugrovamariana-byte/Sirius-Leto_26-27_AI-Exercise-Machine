import { useRef, useState } from 'react';
import { Activity, Camera, CheckSquare, Pause, Play } from 'lucide-react';
import type { Exercise, AnalyzeFrameResponse } from '../types/api';
import { MOCK_ERRORS_BY_EXERCISE } from '../mocks/mockData';

interface ActiveProps {
    exercise: Exercise;
    target: number;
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
        <div className="workout-layout">
            <div className="workout-video-column">
                <div className="top-bar-title">
                    <button className="back-icon-btn" onClick={onBack} title="Назад к выбору">
                        &lt;
                    </button>
                    <span className="brand-title">Vision Coach</span>
                    <div className="live-indicator">
                        <Activity size={14} />
                        <span>{paused ? 'ПАУЗА' : 'АНАЛИЗ ПОТОКА'}</span>
                    </div>
                    <span className="mobile-ex-badge">{exercise.title.toUpperCase()}</span>
                </div>

                <div className="camera-viewport">
                    <video ref={videoRef} autoPlay playsInline muted className={cameraActive ? 'video-feed' : 'hidden'} />

                    {!cameraActive && (
                        <div className="camera-placeholder">
                            <div className="scan-grid-bg" />
                            <div className="skeleton-demo-badge">Скелет MediaPipe готов (33 точки)</div>
                            <button className="btn-camera-cta" onClick={toggleCamera}>
                                <Camera size={16} />
                                <span>Включить веб-камеру</span>
                            </button>
                        </div>
                    )}

                    <div className="telemetry-overlay">
                        <div>УГОЛ В СУСТАВЕ: <span className="neon-green">{feedback.isCorrect ? '87°' : '124°'}</span></div>
                        <div>СЧЁТЧИК: <span className="neon-green">{reps}</span></div>
                    </div>

                    {!feedback.isCorrect && (
                        <div className="error-banner-overlay">
                            {feedback.feedbackMessage.toUpperCase()}
                        </div>
                    )}
                </div>

                <div className="simulation-panel">
                    <span className="sim-label">Тест-панель (заглушка CV):</span>
                    {exercise.unit === 'reps' && (
                        <button className="btn-glass small" onClick={onAddRep}>
                            +1 Повторение
                        </button>
                    )}
                    <button className="btn-danger-outline small" onClick={triggerError}>
                        Симулировать ошибку
                    </button>
                    <details className="json-inline">
                        <summary>JSON</summary>
                        <pre>{JSON.stringify({ exercise: exercise.id, reps, status: feedback.isCorrect ? 'Отлично' : 'Ошибка' }, null, 2)}</pre>
                    </details>
                </div>
            </div>

            <div className="workout-stats-column">
                <div className="exercise-title-box">
                    {exercise.title.toUpperCase()}
                </div>

                <div className="stat-card-highlight">
                    <span className="stat-label">
                        {exercise.unit === 'reps' ? 'ПОВТОРЕНИЯ:' : 'УДЕРЖАНИЕ (СЕК):'}
                    </span>
                    <div className="stat-huge-number">{reps} <span className="stat-target">/ {target}</span></div>
                    <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
                    </div>
                    <span className="progress-caption">Выполнено: {progressPercent}%</span>
                </div>

                <div className="stat-card-highlight">
                    <span className="stat-label">ВРЕМЯ ПОДХОДА:</span>
                    <div className="stat-time">{formatTime(seconds)}</div>
                </div>

                <div className={feedback.isCorrect ? 'status-card ok' : 'status-card err'}>
                    <span className="stat-label">ТЕХНИКА ВЫПОЛНЕНИЯ:</span>
                    <div className={feedback.isCorrect ? 'status-good' : 'status-bad'}>
                        {feedback.isCorrect ? 'Отлично' : feedback.feedbackMessage}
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
    );
}
