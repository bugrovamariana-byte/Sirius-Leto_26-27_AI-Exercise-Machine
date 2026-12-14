import { Activity, Camera, CheckCircle2, Flame, Play, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import type { Exercise } from '../types/api';
import { MOCK_EXERCISES } from '../mocks/mockData';

const EXERCISE_META: Record<string, { muscles: string; level: string; points: string }> = {
    squats: {
        muscles: 'Ноги и ягодицы',
        level: 'Базовый',
        points: 'Колени • Спина • Таз',
    },
    pushups: {
        muscles: 'Грудь и трицепс',
        level: 'Средний',
        points: 'Локти • Плечи • Корпус',
    },
    plank: {
        muscles: 'Кор и пресс',
        level: 'Статика',
        points: 'Поясница • Шея • Таз',
    },
};

interface SelectProps {
    selected: Exercise;
    target: string;
    onSelect: (ex: Exercise) => void;
    onChangeTarget: (val: string) => void;
    onStart: () => void;
}

export function SelectScreen({ selected, target, onSelect, onChangeTarget, onStart }: SelectProps) {
    const presets = selected.unit === 'reps' ? ['10', '15', '20', '30'] : ['30', '45', '60', '90'];

    return (
        <div className="dashboard-container">
            <div className="dashboard-topbar">
                <div>
                    <div className="status-pill">
                        <span className="pulse-dot" />
                        <span>Система Vision CV: Готова к работе</span>
                    </div>
                    <h1>Vision Coach — ИИ-тренер по технике</h1>
                    <p className="subtitle">Выберите упражнение и настройте параметры подхода для анализа по камере</p>
                </div>
            </div>

            <div className="dashboard-main-grid">
                <div className="exercises-column">
                    <div className="section-label">1. ВЫБЕРИТЕ УПРАЖНЕНИЕ</div>
                    <div className="exercise-cards-grid-3">
                        {MOCK_EXERCISES.map((ex) => {
                            const isSelected = selected.id === ex.id;
                            const meta = EXERCISE_META[ex.id] || { muscles: 'Всё тело', level: 'Базовый', points: '33 точки' };
                            return (
                                <div
                                    key={ex.id}
                                    className={isSelected ? 'exercise-card-pro selected' : 'exercise-card-pro'}
                                    onClick={() => onSelect(ex)}
                                >
                                    <div className="ex-card-top">
                                        <span className="muscle-badge">{meta.muscles}</span>
                                        {isSelected && <span className="selected-badge">Выбрано</span>}
                                    </div>

                                    <div className="ex-card-body">
                                        <h3>{ex.title}</h3>
                                        <p>{ex.description}</p>
                                    </div>

                                    <div className="ex-card-meta">
                                        <div className="meta-row">
                                            <Flame size={14} className="meta-icon" />
                                            <span>Уровень: {meta.level}</span>
                                        </div>
                                        <div className="meta-row">
                                            <ShieldCheck size={14} className="meta-icon" />
                                            <span>Контроль: {meta.points}</span>
                                        </div>
                                    </div>

                                    <Activity size={76} className="bg-watermark-icon" />
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="setup-column">
                    <div className="section-label">2. ПАРАМЕТРЫ ПОДХОДА</div>
                    <div className="setup-glass-card">
                        <div className="setup-selected-info">
                            <span>Выбранное упражнение:</span>
                            <strong>{selected.title}</strong>
                        </div>

                        <div className="presets-block">
                            <label>Быстрый выбор цели ({selected.unit === 'reps' ? 'повторений' : 'секунд'}):</label>
                            <div className="presets-grid">
                                {presets.map((val) => (
                                    <button
                                        key={val}
                                        type="button"
                                        className={target === val ? 'preset-btn active' : 'preset-btn'}
                                        onClick={() => onChangeTarget(val)}
                                    >
                                        {val}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="manual-input-block">
                            <label htmlFor="target">Или введите своё значение:</label>
                            <input
                                id="target"
                                type="number"
                                min={1}
                                max={300}
                                value={target}
                                onChange={(e) => onChangeTarget(e.target.value)}
                            />
                        </div>

                        <div className="camera-scheme-box">
                            <div className="scheme-header">
                                <Zap size={15} className="tip-icon" />
                                <span>Схема расположения перед камерой</span>
                            </div>
                            <svg viewBox="0 0 280 86" className="camera-svg-scheme">
                                <rect x="14" y="30" width="28" height="22" rx="4" fill="#1e293b" stroke="#60a5fa" strokeWidth="1.5" />
                                <circle cx="28" cy="41" r="5" fill="#3b82f6" />
                                <polygon points="44,36 215,10 215,76 44,46" fill="rgba(59, 130, 246, 0.12)" stroke="#3b82f6" strokeDasharray="4 3" strokeWidth="1" />
                                <text x="128" y="38" fill="#93c5fd" fontSize="11" fontWeight="bold" textAnchor="middle">2 – 3 метра</text>
                                <line x1="52" y1="45" x2="205" y2="45" stroke="#60a5fa" strokeWidth="1" />
                                <rect x="216" y="10" width="44" height="66" rx="6" fill="rgba(34, 197, 94, 0.08)" stroke="#4ade80" strokeWidth="1.5" />
                                <circle cx="238" cy="23" r="5" fill="#4ade80" />
                                <line x1="238" y1="29" x2="238" y2="50" stroke="#4ade80" strokeWidth="2.5" strokeLinecap="round" />
                                <line x1="227" y1="36" x2="249" y2="36" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" />
                                <line x1="238" y1="50" x2="231" y2="68" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" />
                                <line x1="238" y1="50" x2="245" y2="68" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                            <p className="scheme-caption">Встаньте в полный рост на уровне пояса камеры</p>
                        </div>

                        <button className="btn-start-hero" onClick={onStart}>
                            <Play size={18} fill="currentColor" />
                            <span>НАЧАТЬ ТРЕНИРОВКУ</span>
                        </button>
                    </div>
                </div>
            </div>

            <div className="steps-footer-grid">
                <div className="step-card">
                    <CheckCircle2 size={20} className="step-icon" />
                    <div>
                        <strong>Шаг 1. Выберите цель</strong>
                        <p>Задайте нужное количество повторений или время в планке</p>
                    </div>
                </div>
                <div className="step-card">
                    <Camera size={20} className="step-icon" />
                    <div>
                        <strong>Шаг 2. Включите камеру</strong>
                        <p>Нейросеть определит 33 ключевые точки вашего тела</p>
                    </div>
                </div>
                <div className="step-card">
                    <Sparkles size={20} className="step-icon" />
                    <div>
                        <strong>Шаг 3. Следите за подсказками</strong>
                        <p>Получайте мгновенную обратную связь по технике на экране</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
