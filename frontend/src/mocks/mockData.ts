import type { Exercise, WorkoutRecord } from '../types/api';


export const MOCK_EXERCISES: Exercise[] = [
    {
        id: 'squats',
        title: 'Приседания',
        description: 'Контроль глубины приседа и положения спины',
        unit: 'reps',
        defaultTarget: 15,
    },
    {
        id: 'pushups',
        title: 'Отжимания',
        description: 'Контроль угла в локтях и прямой линии корпуса',
        unit: 'reps',
        defaultTarget: 12,
    },
    {
        id: 'plank',
        title: 'Планка',
        description: 'Удержание ровной линии спины без прогиба',
        unit: 'seconds',
        defaultTarget: 60,
    },
];

export const MOCK_ERRORS_BY_EXERCISE: Record<string, string[]> = {
    squats: ['Недостаточная глубина приседа', 'Слишком сильный наклон спины вперёд'],
    pushups: ['Локти разведены слишком широко', 'Прогиб в пояснице'],
    plank: ['Таз поднят слишком высоко', 'Прогиб в пояснице'],
};

export const MOCK_WORKOUT_HISTORY: WorkoutRecord[] = [
    {
        id: '1',
        date: '11.12.2026, 18:30',
        exerciseId: 'squats',
        exerciseTitle: 'Приседания',
        completedAmount: 15,
        targetAmount: 15,
        durationSeconds: 42,
        errors: ['Недостаточная глубина приседа (2 раза)'],
    },
    {
        id: '2',
        date: '10.12.2026, 19:15',
        exerciseId: 'plank',
        exerciseTitle: 'Планка',
        completedAmount: 45,
        targetAmount: 60,
        durationSeconds: 45,
        errors: ['Прогиб в пояснице (1 раз)'],
    },
];
