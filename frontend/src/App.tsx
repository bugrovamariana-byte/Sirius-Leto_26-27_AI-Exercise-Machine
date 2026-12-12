import { useState, useEffect } from 'react';
import type { Exercise, WorkoutRecord, AnalyzeFrameResponse } from './types/api';
import { MOCK_EXERCISES, MOCK_WORKOUT_HISTORY } from './mocks/mockData';
import { SelectScreen, ActiveWorkoutScreen } from './components/WorkoutScreens';
import { SummaryScreen, HistoryScreen } from './components/HistoryScreens';
import './App.css';

type Screen = 'select' | 'workout' | 'summary' | 'history';

export function App() {
  const [screen, setScreen] = useState<Screen>('select');
  const [selectedExercise, setSelectedExercise] = useState<Exercise>(MOCK_EXERCISES[0]);
  const [targetInput, setTargetInput] = useState<string>(String(MOCK_EXERCISES[0].defaultTarget));
  const targetAmount = Math.max(1, Number(targetInput) || selectedExercise.defaultTarget);

  const [repsCount, setRepsCount] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [paused, setPaused] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<AnalyzeFrameResponse>({
    repsCount: 0,
    phase: 'up',
    isCorrect: true,
    feedbackMessage: 'Отлично',
  });
  const [sessionErrors, setSessionErrors] = useState<string[]>([]);
  const [history, setHistory] = useState<WorkoutRecord[]>(MOCK_WORKOUT_HISTORY);

  useEffect(() => {
    if (screen !== 'workout' || paused) return;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      if (selectedExercise.unit === 'seconds') {
        setRepsCount((prev) => prev + 1);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [screen, paused, selectedExercise]);

  const startWorkout = () => {
    setRepsCount(0);
    setElapsedSeconds(0);
    setPaused(false);
    setSessionErrors([]);
    setFeedback({
      repsCount: 0,
      phase: 'up',
      isCorrect: true,
      feedbackMessage: 'Good',
    });
    setScreen('workout');
  };

  const handleAddRep = () => {
    const next = repsCount + 1;
    setRepsCount(next);
    setFeedback({
      repsCount: next,
      phase: next % 2 === 0 ? 'up' : 'down',
      isCorrect: true,
      feedbackMessage: 'Good',
    });
  };

  const handleAddError = (errText: string) => {
    setSessionErrors((prev) => [...prev, errText]);
    setFeedback({
      repsCount,
      phase: 'down',
      isCorrect: false,
      feedbackMessage: errText,
      detectedError: errText,
    });
  };

  const saveToHistory = () => {
    const newRecord: WorkoutRecord = {
      id: Date.now().toString(),
      date: new Date().toLocaleString('ru-RU'),
      exerciseId: selectedExercise.id,
      exerciseTitle: selectedExercise.title,
      completedAmount: repsCount,
      targetAmount,
      durationSeconds: elapsedSeconds,
      errors: sessionErrors.length > 0 ? sessionErrors : ['Ошибок не зафиксировано'],
    };
    setHistory([newRecord, ...history]);
    setScreen('history');
  };

  return (
    <div className="dark-shell">
      <div className="app-window">
        <aside className="left-sidebar">
          <button
            className={screen === 'select' ? 'side-icon active' : 'side-icon'}
            onClick={() => setScreen('select')}
            title="Главная / Выбор упражнения"
          >
            🏠
          </button>
          <button
            className={screen === 'workout' ? 'side-icon active' : 'side-icon'}
            onClick={() => setScreen('workout')}
            title="Тренировка"
          >
            🎥
          </button>
          <button
            className={screen === 'history' ? 'side-icon active' : 'side-icon'}
            onClick={() => setScreen('history')}
            title="Журнал тренировок"
          >
            📊
          </button>
        </aside>

        <main className="window-content">
          {screen === 'select' && (
            <SelectScreen
              selected={selectedExercise}
              target={targetInput}
              onSelect={(ex) => {
                setSelectedExercise(ex);
                setTargetInput(String(ex.defaultTarget));
              }}
              onChangeTarget={setTargetInput}
              onStart={startWorkout}
            />
          )}


          {screen === 'workout' && (
            <ActiveWorkoutScreen
              exercise={selectedExercise}
              target={targetAmount}
              reps={repsCount}
              seconds={elapsedSeconds}
              paused={paused}
              feedback={feedback}
              onTogglePause={() => setPaused((p) => !p)}
              onAddRep={handleAddRep}
              onAddError={handleAddError}
              onBack={() => setScreen('select')}
              onFinish={() => setScreen('summary')}
            />
          )}

          {screen === 'summary' && (
            <SummaryScreen
              exercise={selectedExercise}
              reps={repsCount}
              target={targetAmount}
              seconds={elapsedSeconds}
              errors={sessionErrors}
              onDiscard={() => setScreen('select')}
              onSave={saveToHistory}
            />
          )}

          {screen === 'history' && <HistoryScreen history={history} onClear={() => setHistory([])} />}
        </main>
      </div>
    </div>
  );
}

export default App;
