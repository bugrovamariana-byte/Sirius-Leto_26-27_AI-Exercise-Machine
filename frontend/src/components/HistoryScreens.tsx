import { useState } from 'react';
import {
    Activity,
    AlertTriangle,
    Award,
    CheckCircle2,
    Clock,
    Dumbbell,
    LogOut,
    Play,
    Save,
    Trash2,
    X,
} from 'lucide-react';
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
    const percent = Math.min(100, Math.round((reps / target) * 100));

    return (
        <div className="dashboard-container">
            <div className="dashboard-topbar">
                <div>
                    <div className="status-pill">
                        <Award size={14} />
                        <span>Подход завершён • Отчёт Vision CV</span>
                    </div>
                    <h1>Итоги тренировки</h1>
                    <p className="subtitle">Детальный разбор выполнения упражнения и фиксация отклонений техники</p>
                </div>
            </div>

            <div className="summary-cards-pro">
                <div className="metric-card-pro">
                    <div className="metric-card-top">
                        <span className="muscle-badge">Упражнение</span>
                        <Dumbbell size={18} className="meta-icon" />
                    </div>
                    <div className="metric-main-val">{exercise.title}</div>
                    <p className="metric-sub">{exercise.description}</p>
                    <Dumbbell size={72} className="bg-watermark-icon" />
                </div>

                <div className="metric-card-pro">
                    <div className="metric-card-top">
                        <span className="muscle-badge">Результат подхода</span>
                        <Activity size={18} className="meta-icon" />
                    </div>
                    <div className="metric-main-val">
                        {reps} <span className="stat-target">/ {target} {exercise.unit === 'reps' ? 'повт.' : 'сек.'}</span>
                    </div>
                    <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${percent}%` }} />
                    </div>
                    <p className="metric-sub">Выполнение цели: {percent}%</p>
                    <Activity size={72} className="bg-watermark-icon" />
                </div>

                <div className="metric-card-pro">
                    <div className="metric-card-top">
                        <span className="muscle-badge">Время под нагрузкой</span>
                        <Clock size={18} className="meta-icon" />
                    </div>
                    <div className="metric-main-val">{seconds} сек.</div>
                    <p className="metric-sub">Средний темп: {reps > 0 ? (seconds / reps).toFixed(1) : '0'} сек / повт.</p>
                    <Clock size={72} className="bg-watermark-icon" />
                </div>
            </div>

            <div className="analysis-glass-panel">
                <div className="section-label">АНАЛИЗ ТЕХНИКИ И ЗАМЕЧАНИЯ ИИ ({errors.length})</div>
                {errors.length === 0 ? (
                    <div className="analysis-ok-box">
                        <CheckCircle2 size={24} className="ok-icon" />
                        <div>
                            <strong>Идеальная техника выполнения!</strong>
                            <p>Нейросеть не зафиксировала нарушений углов в суставах на протяжении всего подхода.</p>
                        </div>
                    </div>
                ) : (
                    <div className="analysis-errors-grid">
                        {errors.map((err, index) => (
                            <div key={index} className="analysis-error-card">
                                <AlertTriangle size={20} className="err-icon" />
                                <div>
                                    <strong>Замечание #{index + 1}</strong>
                                    <p>{err}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="summary-footer-actions">
                <button className="btn-discard-pro" onClick={onDiscard}>
                    <X size={18} />
                    <span>Не сохранять</span>
                </button>
                <button className="btn-save-pro" onClick={onSave}>
                    <Save size={18} />
                    <span>Сохранить в журнал</span>
                </button>
            </div>
        </div>
    );
}

interface HistoryProps {
    history: WorkoutRecord[];
    onDeleteOne: (id: string) => void;
    onEndSession: () => void;
    onNewWorkout: () => void;
}

const FILTER_TABS = [
    { id: 'all', label: 'Все упражнения' },
    { id: 'squats', label: 'Приседания' },
    { id: 'pushups', label: 'Отжимания' },
    { id: 'plank', label: 'Планка' },
];

export function HistoryScreen({ history, onDeleteOne, onEndSession, onNewWorkout }: HistoryProps) {
    const [confirmReset, setConfirmReset] = useState(false);
    const [filterId, setFilterId] = useState<string>('all');

    const filteredHistory =
        filterId === 'all' ? history : history.filter((item) => item.exerciseId === filterId);

    const handleConfirmEndSession = () => {
        setConfirmReset(false);
        onEndSession();
    };

    return (
        <div className="dashboard-container">
            <div className="dashboard-topbar">
                <div>
                    <div className="status-pill">
                        <span className="pulse-dot" />
                        <span>Активная сессия • Локальный журнал</span>
                    </div>
                    <h1>Журнал тренировок</h1>
                    <p className="subtitle">Все выполненные подходы за текущую тренировочную сессию</p>
                </div>

                <div className="history-top-actions">
                    <button className="btn-new-workout" onClick={onNewWorkout}>
                        <Play size={16} fill="currentColor" />
                        <span>Новая тренировка</span>
                    </button>

                    <button className="btn-danger-outline flex-btn" onClick={() => setConfirmReset(true)}>
                        <LogOut size={15} />
                        <span>Завершить сессию</span>
                    </button>
                </div>
            </div>

            {history.length > 0 && (
                <div className="filter-tabs-bar">
                    {FILTER_TABS.map((tab) => {
                        const count =
                            tab.id === 'all'
                                ? history.length
                                : history.filter((i) => i.exerciseId === tab.id).length;
                        return (
                            <button
                                key={tab.id}
                                className={filterId === tab.id ? 'filter-tab active' : 'filter-tab'}
                                onClick={() => setFilterId(tab.id)}
                            >
                                <span>{tab.label}</span>
                                <span className="tab-count">{count}</span>
                            </button>
                        );
                    })}
                </div>
            )}

            {confirmReset && (
                <div className="modal-backdrop" onClick={() => setConfirmReset(false)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <h3>Завершить сессию и начать с чистого листа?</h3>
                        <p className="subtitle">Все сохранённые в журнале результаты будут очищены, и вы вернётесь на главный экран.</p>
                        <div className="modal-actions">
                            <button className="btn-modal-yes" onClick={handleConfirmEndSession}>
                                Да
                            </button>
                            <button className="btn-modal-no" onClick={() => setConfirmReset(false)}>
                                Нет
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {filteredHistory.length === 0 ? (
                <div className="empty-state-pro">
                    <Dumbbell size={44} className="empty-icon" />
                    <h3>{history.length === 0 ? 'Журнал текущей сессии пуст' : 'Нет записей по выбранному упражнению'}</h3>
                    <p className="subtitle">Запустите тренировку, чтобы проверить технику и сохранить результат.</p>
                    <button className="btn-new-workout" onClick={onNewWorkout}>
                        <Play size={16} fill="currentColor" />
                        <span>Перейти к выбору упражнения</span>
                    </button>
                </div>
            ) : (
                <div className="history-grid-pro">
                    {filteredHistory.map((item) => {
                        const pct = Math.min(100, Math.round((item.completedAmount / item.targetAmount) * 100));
                        const hasErrors = item.errors[0] !== 'Ошибок не зафиксировано';
                        return (
                            <div key={item.id} className="history-card-pro">
                                <div className="ex-card-top">
                                    <span className="muscle-badge">{item.date}</span>
                                    <button
                                        className="btn-delete-item"
                                        onClick={() => onDeleteOne(item.id)}
                                        title="Удалить эту запись"
                                    >
                                        <Trash2 size={15} />
                                    </button>
                                </div>

                                <div className="history-card-title">{item.exerciseTitle}</div>

                                <div className="history-card-metrics">
                                    <div>
                                        <span className="stat-label">ВЫПОЛНЕНО</span>
                                        <strong>{item.completedAmount} / {item.targetAmount}</strong>
                                    </div>
                                    <div>
                                        <span className="stat-label">ВРЕМЯ</span>
                                        <strong>{item.durationSeconds} сек.</strong>
                                    </div>
                                    <div>
                                        <span className="stat-label">ЦЕЛЬ</span>
                                        <strong>{pct}%</strong>
                                    </div>
                                </div>

                                <div className="progress-track">
                                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                                </div>

                                <div className={hasErrors ? 'history-note warn' : 'history-note ok'}>
                                    {hasErrors ? <AlertTriangle size={15} /> : <CheckCircle2 size={15} />}
                                    <span>{item.errors.join(', ')}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
