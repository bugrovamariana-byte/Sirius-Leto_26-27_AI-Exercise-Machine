import { Camera, CheckCircle2, Play, Sparkles } from 'lucide-react';
import type { Exercise } from '../types/api';
import { MOCK_EXERCISES } from '../mocks/mockData';

const MUSCLE_TAGS: Record<string, string> = {
    squats: 'Ноги и ягодицы',
    pushups: 'Грудь и трицепс',
    plank: 'Кор и пресс',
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
                    <div className="exercise-cards-stack">
                        {MOCK_EXERCISES.map((ex) => {
                            const isSelected = selected.id === ex.id;
                            return (
                                <div
                                    key={ex.id}
                                    className={isSelected ? 'exercise-card-wide selected' : 'exercise-card-wide'}
                                    onClick={() => onSelect(ex)}
                                >
                                    <div className="ex-card-top">
                                        <span className="muscle-badge">{MUSCLE_TAGS[ex.id] || 'Всё тело'}</span>
                                        {isSelected && <span className="selected-badge">Выбрано</span>}
                                    </div>
                                    <h3>{ex.title}</h3>
                                    <p>{ex.description}</p>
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

                        <div className="camera-tip-box">
                            <Camera size={18} className="tip-icon" />
                            <p>
                                <strong>Совет перед стартом:</strong> расположите камеру на уровне пояса на расстоянии 2–3 метров, чтобы тело помещалось в кадр полностью.
                            </p>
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
