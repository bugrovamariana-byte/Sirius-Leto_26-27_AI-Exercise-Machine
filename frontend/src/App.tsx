import { useState, useEffect } from 'react';
import { Dumbbell, BarChart3 } from 'lucide-react';
import type { Exercise, WorkoutRecord, AnalyzeFrameResponse } from './types/api';
import { MOCK_EXERCISES, MOCK_WORKOUT_HISTORY } from './mocks/mockData';
import { SelectScreen } from './components/SelectScreen';
import { ActiveWorkoutScreen } from './components/ActiveWorkoutScreen';
import { SummaryScreen, HistoryScreen } from './components/HistoryScreens';
import './App.css';

type Screen = 'select' | 'workout' | 'summary' | 'history';

function playBeep(frequency: number, durationMs: number) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationMs / 1000);
  } catch {
    // Игнорируем, если браузер заблокировал автозвук
  }
}

export function App() {
  const [screen, setScreen] = useState<Screen>('select');
  const [selectedExercise, setSelectedExercise] = useState<Exercise>(MOCK_EXERCISES[0]);
  const [targetInput, setTargetInput] = useState<string>('');
  const targetAmount = Math.max(1, Number(targetInput) || selectedExercise.defaultTarget);

  const [countdown, setCountdown] = useState<number>(0);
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

    if (countdown > 0) {
      const prepTimer = setTimeout(() => {
        const nextVal = countdown - 1;
        setCountdown(nextVal);
        if (nextVal > 0) {
          playBeep(520, 140);
        } else {
          playBeep(880, 320);
        }
      }, 1000);
      return () => clearTimeout(prepTimer);
    }

    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      if (selectedExercise.unit === 'seconds') {
        setRepsCount((prev) => prev + 1);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [screen, paused, countdown, selectedExercise]);

  const startWorkout = () => {
    playBeep(520, 140);
    setCountdown(3);
    setRepsCount(0);
    setElapsedSeconds(0);
    setPaused(false);
    setSessionErrors([]);
    setFeedback({
      repsCount: 0,
      phase: 'up',
      isCorrect: true,
      feedbackMessage: 'Отлично',
    });
    setScreen('workout');
  };

  const handleAddRep = () => {
    if (countdown > 0) return;
    const next = repsCount + 1;
    setRepsCount(next);
    setFeedback({
      repsCount: next,
      phase: next % 2 === 0 ? 'up' : 'down',
      isCorrect: true,
      feedbackMessage: 'Отлично',
    });
  };

  const handleAddError = (errText: string) => {
    if (countdown > 0) return;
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
            className={screen === 'select' || screen === 'workout' ? 'side-icon active' : 'side-icon'}
            onClick={() => setScreen('select')}
            title="Выбор упражнения"
          >
            <Dumbbell size={22} />
          </button>
          <button
            className={screen === 'history' ? 'side-icon active' : 'side-icon'}
            onClick={() => setScreen('history')}
            title="Журнал тренировок"
          >
            <BarChart3 size={22} />
          </button>
        </aside>

        <main className="window-content">
          {screen === 'select' && (
            <SelectScreen
              selected={selectedExercise}
              target={targetInput}
              onSelect={(ex) => {
                setSelectedExercise(ex);
                setTargetInput('');
              }}
              onChangeTarget={setTargetInput}
              onStart={startWorkout}
            />
          )}

          {screen === 'workout' && (
            <ActiveWorkoutScreen
              exercise={selectedExercise}
              target={targetAmount}
              countdown={countdown}
              onSkipCountdown={() => setCountdown(0)}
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

          {screen === 'history' && (
            <HistoryScreen
              history={history}
              onDeleteOne={(id) => setHistory((prev) => prev.filter((item) => item.id !== id))}
              onEndSession={() => {
                setHistory([]);
                setSelectedExercise(MOCK_EXERCISES[0]);
                setTargetInput('');
                setScreen('select');
              }}
              onNewWorkout={() => setScreen('select')}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
