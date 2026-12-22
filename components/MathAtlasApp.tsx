'use client';

import { useState, useEffect, useCallback } from 'react';
import { MotionConfig } from 'motion/react';
import { Printer, ArrowUp } from 'lucide-react';
import TopBar from './TopBar';
import HeroPoster from './HeroPoster';
import KnowledgeAtlas from './KnowledgeAtlas';
import InteractiveLab, { type LabToolId } from './InteractiveLab';
import RecordsSection from './RecordsSection';
import BattleQuizModal, { type BattleFinishPayload } from './BattleQuizModal';
import {
  BADGE_DEFS,
  DEFAULT_PROGRESS,
  loadProgress,
  saveProgress,
  type ModeId,
  type UserProgress,
} from '@/lib/storage';
import { setSoundMuted, playClick } from '@/lib/sound';
import type { QuizQuestion } from '@/lib/questions';

export default function MathAtlasApp() {
  const [progress, setProgress] = useState<UserProgress>(DEFAULT_PROGRESS);
  const [hydrated, setHydrated] = useState(false);
  const [activeTool, setActiveTool] = useState<LabToolId>('compass');

  // 答题挑战弹层状态
  const [battleOpen, setBattleOpen] = useState(false);
  const [battleMode, setBattleMode] = useState<ModeId>('easy');
  const [battleSession, setBattleSession] = useState(0);
  const [reviewQuestion, setReviewQuestion] = useState<QuizQuestion | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const loaded = loadProgress();
      setProgress(loaded);
      setSoundMuted(loaded.muted);
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveProgress(progress);
  }, [progress, hydrated]);

  const handleToggleMute = useCallback(() => {
    setProgress((prev) => {
      const nextMuted = !prev.muted;
      setSoundMuted(nextMuted);
      if (!nextMuted) {
        setTimeout(() => playClick(), 20);
      }
      return { ...prev, muted: nextMuted };
    });
  }, []);

  const handleSelectMode = useCallback((modeId: ModeId) => {
    playClick();
    setReviewQuestion(null);
    setBattleMode(modeId);
    setBattleSession((s) => s + 1);
    setBattleOpen(true);
  }, []);

  const handleReviewQuestion = useCallback((question: QuizQuestion) => {
    setBattleMode(question.modeId);
    setReviewQuestion(question);
    setBattleSession((s) => s + 1);
    setBattleOpen(true);
  }, []);

  const handleJumpToTool = useCallback((tool: LabToolId) => {
    playClick();
    setActiveTool(tool);
    const el = document.getElementById('lab');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleRecordAnswer = useCallback(
    (question: QuizQuestion, isCorrect: boolean, sunDelta: number) => {
      setProgress((prev) => {
        const wrongRecords = [...prev.wrongRecords];
        if (!isCorrect) {
          const existingIdx = wrongRecords.findIndex(
            (r) => r.questionId === question.id
          );
          if (existingIdx >= 0) {
            wrongRecords[existingIdx] = {
              ...wrongRecords[existingIdx],
              wrongCount: wrongRecords[existingIdx].wrongCount + 1,
              lastWrongAt: new Date().toISOString(),
              mastered: false,
            };
          } else {
            wrongRecords.unshift({
              questionId: question.id,
              unitId: question.unitId,
              modeId: question.modeId,
              wrongCount: 1,
              lastWrongAt: new Date().toISOString(),
              mastered: false,
            });
          }
        } else {
          // 错题重练答对后自动标记为已掌握
          const existingIdx = wrongRecords.findIndex(
            (r) => r.questionId === question.id
          );
          if (existingIdx >= 0 && reviewQuestion?.id === question.id) {
            wrongRecords[existingIdx] = {
              ...wrongRecords[existingIdx],
              mastered: true,
            };
          }
        }

        return {
          ...prev,
          totalSun: prev.totalSun + sunDelta,
          totalAnswered: prev.totalAnswered + 1,
          totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
          wrongRecords,
        };
      });
    },
    [reviewQuestion]
  );

  const handleFinishMode = useCallback(
    (payload: BattleFinishPayload): string[] => {
      const newlyUnlockedNames: string[] = [];

      setProgress((prev) => {
        const accuracy = Math.round(
          (payload.correctCount / payload.totalCount) * 100
        );
        const oldMode = prev.modes[payload.modeId];
        const nextModes = {
          ...prev.modes,
          [payload.modeId]: {
            clears: oldMode.clears + (payload.cleared ? 1 : 0),
            bestAccuracy: Math.max(oldMode.bestAccuracy, accuracy),
            bestStars: Math.max(oldMode.bestStars, payload.stars),
            bestScore: Math.max(oldMode.bestScore, payload.earnedSun),
          },
        };

        const unlockedSet = new Set(prev.unlockedBadges);
        const addBadge = (id: string) => {
          if (!unlockedSet.has(id)) {
            unlockedSet.add(id);
            const def = BADGE_DEFS.find((b) => b.id === id);
            if (def) newlyUnlockedNames.push(def.title);
          }
        };

        if (payload.cleared) {
          addBadge(`badge_${payload.modeId}`);
        }
        if (payload.maxStreak >= 5) {
          addBadge('badge_streak');
        }
        if (
          nextModes.easy.clears > 0 &&
          nextModes.normal.clears > 0 &&
          nextModes.hard.clears > 0 &&
          nextModes.ultimate.clears > 0
        ) {
          addBadge('badge_master');
        }

        return {
          ...prev,
          bestStreak: Math.max(prev.bestStreak, payload.maxStreak),
          modes: nextModes,
          unlockedBadges: Array.from(unlockedSet),
        };
      });

      return newlyUnlockedNames;
    },
    []
  );

  const handleToggleMastered = useCallback((questionId: string) => {
    setProgress((prev) => ({
      ...prev,
      wrongRecords: prev.wrongRecords.map((r) =>
        r.questionId === questionId ? { ...r, mastered: !r.mastered } : r
      ),
    }));
  }, []);

  const handleClearWrongRecords = useCallback(() => {
    setProgress((prev) => ({ ...prev, wrongRecords: [] }));
  }, []);

  const scrollToRecords = useCallback(() => {
    const el = document.getElementById('records');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-paper text-forest">
        <TopBar onStartQuickChallenge={() => handleSelectMode('easy')} />

        <main className="flex-1">
          <HeroPoster
            progress={progress}
            onSelectMode={handleSelectMode}
            onToggleMute={handleToggleMute}
          />
          <KnowledgeAtlas onJumpToTool={handleJumpToTool} />
          <InteractiveLab
            activeTool={activeTool}
            onChangeTool={setActiveTool}
          />
          <RecordsSection
            progress={progress}
            onReviewQuestion={handleReviewQuestion}
            onToggleMastered={handleToggleMastered}
            onClearWrongRecords={handleClearWrongRecords}
          />
        </main>

        <footer className="border-t border-rule bg-paper-card">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-forest-soft">
            <div className="text-center sm:text-left">
              <p className="font-atlas font-bold text-forest">
                植物防线数学图鉴 · 小学三年级下册（人教版）
              </p>
              <p className="text-xs text-forest-muted mt-1">
                现代科普图鉴风交互海报 · 学习进度与错题仅保存在当前浏览器本地
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  window.print();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rule bg-paper text-xs font-medium text-forest hover:border-pea hover:text-pea transition-colors whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>打印海报</span>
              </button>
              <a
                href="#top"
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-rule bg-paper text-xs font-medium text-forest hover:border-pea hover:text-pea transition-colors whitespace-nowrap"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                <span>回到顶部</span>
              </a>
            </div>
          </div>
        </footer>

        {battleOpen && (
          <BattleQuizModal
            key={`${battleMode}-${reviewQuestion?.id ?? 'full'}-${battleSession}`}
            isOpen={battleOpen}
            modeId={battleMode}
            reviewQuestion={reviewQuestion}
            muted={progress.muted}
            onToggleMute={handleToggleMute}
            onClose={() => {
              setBattleOpen(false);
              setReviewQuestion(null);
            }}
            onRecordAnswer={handleRecordAnswer}
            onFinishMode={handleFinishMode}
            onOpenRecords={scrollToRecords}
          />
        )}
      </div>
    </MotionConfig>
  );
}
