import { useState } from 'react';
import type { Exercise, WorkoutRecord } from '../types/api';

interface SummaryProps {
    exercise: Exercise;
    reps: number;
    target: number;
    seconds: number;
    errors: string[];
    onDiscard: () => void;
    onSave: () => void;
}

export function SummaryScreen({ exercise, reps, target, seconds, errors, onDiscard, onSave }: SummaryProps) {
    return (
        <div className="card">
            <h1>Итоги тренировки</h1>
            <div className="summary-grid">
                <div className="summary-item">
                    <span>Упражнение</span>
                    <strong>{exercise.title}</strong>
                </div>
                <div className="summary-item">
                    <span>Выполнено</span>
                    <strong>
                        {reps} из {target} {exercise.unit === 'reps' ? 'повт.' : 'сек.'}
                    </strong>
                </div>
                <div className="summary-item">
                    <span>Длительность</span>
                    <strong>{seconds} сек.</strong>
                </div>
            </div>

            <div className="errors-list">
                <h3>Зафиксированные ошибки ({errors.length}):</h3>
                {errors.length === 0 ? (
                    <p className="no-errors">Отличная работа! Ошибок техники не обнаружено.</p>
                ) : (
                    <ul>
                        {errors.map((err, index) => (
                            <li key={index}>{err}</li>
                        ))}
                    </ul>
                )}
            </div>

            <div className="action-row">
                <button className="secondary-btn" onClick={onDiscard}>
                    Не сохранять
                </button>
                <button className="primary-btn" onClick={onSave}>
                    Сохранить в журнал
                </button>
            </div>
        </div>
    );
}

interface HistoryProps {
    history: WorkoutRecord[];
    onClear: () => void;
}

export function HistoryScreen({ history, onClear }: HistoryProps) {
    const [confirmClear, setConfirmClear] = useState(false);

    const handleConfirmClear = () => {
        onClear();
        setConfirmClear(false);
    };

    return (
        <div className="card">
            <div className="history-header">
                <h1>Журнал тренировок</h1>

                {history.length > 0 && (
                    <button className="btn-danger-outline" onClick={() => setConfirmClear(true)}>
                        Очистить журнал
                    </button>
                )}
            </div>

            {confirmClear && (
                <div className="modal-backdrop" onClick={() => setConfirmClear(false)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <h3>Точно хотите очистить журнал?</h3>
                        <p className="subtitle">Все сохранённые записи тренировок будут удалены без возможности восстановления.</p>
                        <div className="modal-actions">
                            <button className="btn-modal-yes" onClick={handleConfirmClear}>
                                Да
                            </button>
                            <button className="btn-modal-no" onClick={() => setConfirmClear(false)}>
                                Нет
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {history.length === 0 ? (
                <p className="subtitle">Журнал пока пуст. Завершите тренировку, чтобы добавить запись.</p>
            ) : (
                <div className="history-list">
                    {history.map((item) => (
                        <div key={item.id} className="history-item">
                            <div className="history-header">
                                <strong>{item.exerciseTitle}</strong>
                                <span className="history-date">{item.date}</span>
                            </div>
                            <p>
                                Результат: <b>{item.completedAmount} / {item.targetAmount}</b> ({item.durationSeconds} сек.)
                            </p>
                            <p className="history-errors">Замечания: {item.errors.join(', ')}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
