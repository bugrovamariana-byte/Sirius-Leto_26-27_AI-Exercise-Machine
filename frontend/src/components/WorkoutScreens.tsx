import { useRef, useState } from 'react';
import type { Exercise, AnalyzeFrameResponse } from '../types/api';
import { MOCK_EXERCISES, MOCK_ERRORS_BY_EXERCISE } from '../mocks/mockData';

interface SelectProps {
    selected: Exercise;
    target: string;
    onSelect: (ex: Exercise) => void;
    onChangeTarget: (val: string) => void;
    onStart: () => void;
}

export function SelectScreen({ selected, target, onSelect, onChangeTarget, onStart }: SelectProps) {
    return (
        <div className="glass-panel">
            <div className="panel-header">
                <h1>Vision Coach — Выбор упражнения</h1>
                <p className="subtitle">Укажите цель подхода и запустите контроль техники</p>
            </div>

            <div className="exercise-grid">
                {MOCK_EXERCISES.map((ex) => (
                    <div
                        key={ex.id}
                        className={selected.id === ex.id ? 'exercise-card selected' : 'exercise-card'}
                        onClick={() => onSelect(ex)}
                    >
                        <h3>{ex.title}</h3>
                        <p>{ex.description}</p>
                    </div>
                ))}
            </div>

            <div className="target-input-group">
                <label htmlFor="target">
                    Цель ({selected.unit === 'reps' ? 'повторений' : 'секунд'}):
                </label>
                <input
                    id="target"
                    type="number"
                    min={1}
                    max={300}
                    value={target}
                    onChange={(e) => onChangeTarget(e.target.value)}
                />
            </div>

            <button className="btn-finish full-width" onClick={onStart}>
                НАЧАТЬ ТРЕНИРОВКУ
            </button>
        </div>
    );
}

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
                    <button className="back-icon-btn" onClick={onBack} title="Назад">
                        &lt;
                    </button>
                    <span className="brand-title">Vision Coach</span>
                    <span className="mobile-ex-badge">{exercise.title.toUpperCase()}</span>
                </div>

                <div className="camera-viewport">
                    <video ref={videoRef} autoPlay playsInline muted className={cameraActive ? 'video-feed' : 'hidden'} />
                    {!cameraActive && (
                        <div className="camera-placeholder">
                            <div className="skeleton-demo-badge">Скелет MediaPipe готов (33 точки)</div>
                            <p>Камера выключена (демо-режим)</p>
                            <button className="btn-glass" onClick={toggleCamera}>
                                Включить веб-камеру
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

                <div className="stat-block">
                    <span className="stat-label">
                        {exercise.unit === 'reps' ? 'ПОВТОРЕНИЯ:' : 'УДЕРЖАНИЕ (СЕК):'}
                    </span>
                    <div className="stat-big-number">{reps} <span className="stat-target">/ {target}</span></div>
                </div>

                <div className="stat-block">
                    <span className="stat-label">ВРЕМЯ:</span>
                    <div className="stat-time">{formatTime(seconds)}</div>
                </div>

                <div className="stat-block">
                    <span className="stat-label">ТЕХНИКА:</span>
                    <div className={feedback.isCorrect ? 'status-good' : 'status-bad'}>
                        {feedback.isCorrect ? 'Отлично' : feedback.feedbackMessage}
                    </div>
                </div>

                <div className="workout-controls">
                    <button className="btn-finish" onClick={handleFinish}>
                        ЗАВЕРШИТЬ
                    </button>
                    <button className="btn-pause" onClick={onTogglePause}>
                        {paused ? 'ПРОДОЛЖИТЬ' : 'ПАУЗА'}
                    </button>
                </div>
            </div>
        </div>
    );
}
