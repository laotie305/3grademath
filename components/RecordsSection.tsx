'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  CheckCircle2,
  RotateCcw,
  Trash2,
  BookMarked,
  Lock,
} from 'lucide-react';
import AtlasImage from './AtlasImage';
import { BADGE_DEFS, type UserProgress } from '@/lib/storage';
import { getQuestionById, type QuizQuestion } from '@/lib/questions';
import { playClick } from '@/lib/sound';

interface RecordsSectionProps {
  progress: UserProgress;
  onReviewQuestion: (question: QuizQuestion) => void;
  onToggleMastered: (questionId: string) => void;
  onClearWrongRecords: () => void;
}

type WrongFilter = 'all' | 'pending' | 'mastered';

export default function RecordsSection({
  progress,
  onReviewQuestion,
  onToggleMastered,
  onClearWrongRecords,
}: RecordsSectionProps) {
  const [filter, setFilter] = useState<WrongFilter>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const enrichedRecords = progress.wrongRecords
    .map((rec) => {
      const q = getQuestionById(rec.questionId);
      return q ? { record: rec, question: q } : null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .filter((item) => {
      if (filter === 'pending') return !item.record.mastered;
      if (filter === 'mastered') return item.record.mastered;
      return true;
    });

  const accuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;

  return (
    <section
      id="records"
      className="scroll-mt-20 py-14 sm:py-16 border-t border-rule bg-paper-deep/40"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-12">
        {/* 通关徽章陈列墙 */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <div>
              <p className="text-xs font-medium text-forest-soft tracking-wide mb-1.5">
                本地学习档案 · 自动保存进度
              </p>
              <h2 className="font-atlas text-2xl sm:text-3xl font-bold text-forest">
                花园守护徽章墙
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-forest-soft tabular-nums">
              <span>累计答题 {progress.totalAnswered}</span>
              <span aria-hidden="true" className="text-rule-strong">
                ·
              </span>
              <span>总体正确率 {accuracy}%</span>
              <span aria-hidden="true" className="text-rule-strong">
                ·
              </span>
              <span>最高连击 {progress.bestStreak} 次</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {BADGE_DEFS.map((badge) => {
              const unlocked = progress.unlockedBadges.includes(badge.id);
              return (
                <motion.div
                  key={badge.id}
                  whileHover={{ y: -2 }}
                  className={`rounded-2xl border p-4 text-center flex flex-col items-center justify-between gap-2 transition-colors ${
                    unlocked
                      ? 'bg-paper-card border-sun/60'
                      : 'bg-paper-deep/55 border-rule'
                  }`}
                >
                  <div
                    className={`w-16 h-16 rounded-full p-2 flex items-center justify-center relative ${
                      unlocked ? 'bg-sun-soft/80' : 'bg-paper-deep grayscale opacity-55'
                    }`}
                  >
                    <AtlasImage
                      src={badge.plantImage}
                      alt={badge.title}
                      blendOnPaper
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div>
                    <p
                      className={`text-sm font-bold leading-snug ${
                        unlocked ? 'text-forest' : 'text-forest-muted'
                      }`}
                    >
                      {badge.title}
                    </p>
                    <p className="text-xs text-forest-soft mt-1">{badge.subtitle}</p>
                  </div>
                  <span
                    className={`text-xs font-medium inline-flex items-center gap-1 ${
                      unlocked ? 'text-pea-deep' : 'text-forest-muted'
                    }`}
                  >
                    {unlocked ? (
                      <>
                        <Award className="w-3.5 h-3.5 text-sun-deep" />
                        已解锁
                      </>
                    ) : (
                      <>
                        <Lock className="w-3 h-3" />
                        待解锁
                      </>
                    )}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* 错题图鉴本 */}
        <div className="pt-10 border-t border-rule">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-7">
            <div>
              <p className="text-xs font-medium text-ember-deep tracking-wide mb-1.5">
                错题图鉴本 · 查漏补缺再闯关
              </p>
              <h3 className="font-atlas text-2xl font-bold text-forest">
                易错题目档案
              </h3>
              <p className="mt-1.5 text-sm text-forest-soft">
                防线答题中答错的题目会自动收录于此，你可以重练巩固或标记为已掌握。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div
                role="tablist"
                aria-label="错题筛选"
                className="flex items-center gap-1 p-1 rounded-xl bg-paper-deep border border-rule"
              >
                {[
                  { id: 'all' as const, label: '全部错题' },
                  { id: 'pending' as const, label: '待复习' },
                  { id: 'mastered' as const, label: '已掌握' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={filter === t.id}
                    onClick={() => setFilter(t.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                      filter === t.id
                        ? 'bg-paper-card text-forest shadow-sm'
                        : 'text-forest-soft hover:text-forest'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {progress.wrongRecords.length > 0 && (
                <div>
                  {confirmClear ? (
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          playClick();
                          onClearWrongRecords();
                          setConfirmClear(false);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-ember text-white text-xs font-semibold hover:bg-ember-deep"
                      >
                        确认清空
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClear(false)}
                        className="px-3 py-1.5 rounded-lg border border-rule bg-paper-card text-xs font-medium text-forest-soft"
                      >
                        取消
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmClear(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rule bg-paper-card text-xs font-medium text-forest-soft hover:text-ember hover:border-ember transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>清空错题</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {enrichedRecords.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-rule-strong bg-paper-card/70 px-6 py-12 text-center flex flex-col items-center gap-2.5">
              <BookMarked className="w-8 h-8 text-pea" strokeWidth={1.6} />
              <p className="font-semibold text-forest">
                {progress.wrongRecords.length === 0
                  ? '目前还没有错题记录，植物防线很稳固！'
                  : '当前筛选下没有错题记录'}
              </p>
              <p className="text-xs sm:text-sm text-forest-soft">
                点击上方任意难度模式开启挑战，答错的题目会自动整理在这里方便复习。
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {enrichedRecords.map(({ record, question }) => (
                <article
                  key={record.questionId}
                  className="rounded-2xl border border-rule bg-paper-card p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-forest-muted mb-2 tabular-nums">
                      <span>
                        第 {String(question.unitId).padStart(2, '0')} 单元 ·{' '}
                        {question.unitName}
                      </span>
                      <span
                        className={`font-semibold ${
                          record.mastered ? 'text-pea-deep' : 'text-ember-deep'
                        }`}
                      >
                        {record.mastered ? '已掌握' : `错 ${record.wrongCount} 次`}
                      </span>
                    </div>

                    <h4 className="text-sm sm:text-base font-bold text-forest leading-relaxed">
                      {question.prompt}
                    </h4>

                    <p className="mt-2.5 text-xs sm:text-sm text-forest-soft leading-relaxed">
                      <strong className="text-pea-deep mr-1">正确解析：</strong>
                      {question.explanation}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-rule/80 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        onReviewQuestion(question);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-pea hover:text-pea-deep transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>重练这道题</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        onToggleMastered(record.questionId);
                      }}
                      className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors ${
                        record.mastered
                          ? 'bg-pea-soft border-pea/30 text-pea-deep'
                          : 'bg-paper border-rule text-forest-soft hover:border-pea hover:text-pea'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{record.mastered ? '已掌握' : '标记已掌握'}</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
