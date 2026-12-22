'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Shield,
  Sun,
  Volume2,
  VolumeX,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Star,
  Award,
  Flame,
  Lightbulb,
} from 'lucide-react';
import AtlasImage from './AtlasImage';
import {
  MODE_CONFIGS,
  getQuestionsByMode,
  type ModeConfig,
  type QuizQuestion,
} from '@/lib/questions';
import type { ModeId } from '@/lib/storage';
import {
  playClick,
  playCorrect,
  playWrong,
  playVictory,
  playDefeat,
  playSunCollect,
} from '@/lib/sound';

export interface BattleFinishPayload {
  modeId: ModeId;
  correctCount: number;
  totalCount: number;
  earnedSun: number;
  maxStreak: number;
  shieldsLeft: number;
  cleared: boolean;
  stars: number;
}

interface BattleQuizModalProps {
  isOpen: boolean;
  modeId: ModeId;
  reviewQuestion?: QuizQuestion | null;
  muted: boolean;
  onToggleMute: () => void;
  onClose: () => void;
  onRecordAnswer: (question: QuizQuestion, isCorrect: boolean, sunDelta: number) => void;
  onFinishMode: (payload: BattleFinishPayload) => string[];
  onOpenRecords: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export default function BattleQuizModal({
  isOpen,
  modeId,
  reviewQuestion = null,
  muted,
  onToggleMute,
  onClose,
  onRecordAnswer,
  onFinishMode,
  onOpenRecords,
}: BattleQuizModalProps) {
  const modeConfig: ModeConfig =
    MODE_CONFIGS.find((m) => m.id === modeId) ?? MODE_CONFIGS[0];

  const isReviewMode = Boolean(reviewQuestion);
  const questions = isReviewMode && reviewQuestion ? [reviewQuestion] : getQuestionsByMode(modeId);

  const [phase, setPhase] = useState<'playing' | 'summary'>('playing');
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [shields, setShields] = useState(modeConfig.shields);
  const [earnedSun, setEarnedSun] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [peaKey, setPeaKey] = useState(0);
  const [zombieState, setZombieState] = useState<'idle' | 'hit' | 'advance'>('idle');
  const [shieldShake, setShieldShake] = useState(false);
  const [floatingSun, setFloatingSun] = useState<number | null>(null);
  const [unlockedNow, setUnlockedNow] = useState<string[]>([]);
  const [finishedStars, setFinishedStars] = useState(0);
  const [cleared, setCleared] = useState(false);

  const resetBattle = useCallback(() => {
    setPhase('playing');
    setIndex(0);
    setSelected(null);
    setShields(isReviewMode ? 3 : modeConfig.shields);
    setEarnedSun(0);
    setCorrectCount(0);
    setStreak(0);
    setMaxStreak(0);
    setZombieState('idle');
    setShieldShake(false);
    setFloatingSun(null);
    setUnlockedNow([]);
    setFinishedStars(0);
    setCleared(false);
  }, [isReviewMode, modeConfig.shields]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const currentQuestion = questions[index];
  const answered = selected !== null;
  const isCorrect = answered && selected === currentQuestion?.correctIndex;

  if (!isOpen || !currentQuestion) return null;

  const handleSelectOption = (optionIdx: number) => {
    if (answered) return;
    setSelected(optionIdx);

    const right = optionIdx === currentQuestion.correctIndex;
    if (right) {
      const nextStreak = streak + 1;
      const bonus = nextStreak >= 3 ? 10 : 0;
      const gained = (isReviewMode ? 20 : modeConfig.sunPerCorrect) + bonus;
      setStreak(nextStreak);
      setMaxStreak((m) => Math.max(m, nextStreak));
      setCorrectCount((c) => c + 1);
      setEarnedSun((s) => s + gained);
      setFloatingSun(gained);
      setPeaKey((k) => k + 1);
      setZombieState('hit');
      playCorrect(nextStreak);
      setTimeout(() => {
        playSunCollect();
      }, 280);
      setTimeout(() => {
        setFloatingSun(null);
      }, 1100);
      onRecordAnswer(currentQuestion, true, gained);
    } else {
      setStreak(0);
      setShields((s) => Math.max(0, s - 1));
      setShieldShake(true);
      setZombieState('advance');
      playWrong();
      setTimeout(() => setShieldShake(false), 520);
      onRecordAnswer(currentQuestion, false, 0);
    }
  };

  const handleNext = () => {
    playClick();
    if (isReviewMode) {
      onClose();
      return;
    }

    const outOfShields = shields <= 0;
    const isLast = index >= questions.length - 1;

    if (outOfShields || isLast) {
      const passCleared = !outOfShields;
      const accuracy = Math.round((correctCount / questions.length) * 100);
      let stars = 0;
      if (passCleared) {
        if (accuracy >= 90 && shields >= Math.max(1, modeConfig.shields - 1)) stars = 3;
        else if (accuracy >= 70) stars = 2;
        else stars = 1;
      }
      setCleared(passCleared);
      setFinishedStars(stars);
      const newly = onFinishMode({
        modeId,
        correctCount,
        totalCount: questions.length,
        earnedSun,
        maxStreak,
        shieldsLeft: shields,
        cleared: passCleared,
        stars,
      });
      setUnlockedNow(newly);
      setPhase('summary');
      if (passCleared) {
        playVictory();
      } else {
        playDefeat();
      }
      return;
    }

    setIndex((i) => i + 1);
    setSelected(null);
    setZombieState('idle');
  };

  const maxShields = isReviewMode ? 3 : modeConfig.shields;
  // 僵尸根据当前波次与答题状态动态靠近或击退
  const progressRatio = (index + 1) / questions.length;
  const zombieOffsetRight =
    zombieState === 'hit'
      ? 2
      : zombieState === 'advance'
        ? Math.min(46, 14 + progressRatio * 24)
        : Math.min(34, 8 + progressRatio * 16);

  const peaColorClass =
    modeConfig.accent === 'ice'
      ? 'bg-[#66CCF2] border-[#1D6185]'
      : modeConfig.accent === 'ember'
        ? 'bg-[#F2B705] border-[#D94F30]'
        : modeConfig.accent === 'sun'
          ? 'bg-[#FFD633] border-[#B57C00]'
          : 'bg-[#56C949] border-[#29632C]';

  return (
    <AnimatePresence>
      <motion.div
        key="battle-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        role="dialog"
        aria-modal="true"
        aria-label={isReviewMode ? '错题巩固战' : `${modeConfig.name}答题挑战`}
        className="fixed inset-0 z-50 bg-forest/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5 overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.98 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-4xl rounded-2xl border border-rule bg-paper shadow-2xl overflow-hidden my-auto max-h-[95vh] flex flex-col"
        >
          {/* 顶部战斗状态栏 */}
          <div className="px-4 sm:px-6 py-3 bg-paper-card border-b border-rule flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-atlas text-base sm:text-lg font-bold text-forest whitespace-nowrap">
                {isReviewMode ? '错题巩固练习' : modeConfig.name}
              </span>
              <span className="text-xs text-forest-muted tabular-nums whitespace-nowrap">
                {phase === 'playing'
                  ? `第 ${index + 1} / ${questions.length} 题`
                  : '本轮结算'}
              </span>
            </div>

            <div className="flex items-center gap-3 sm:gap-4 tabular-nums">
              {!isReviewMode && (
                <motion.div
                  animate={shieldShake ? { x: [-5, 5, -4, 4, 0] } : { x: 0 }}
                  transition={{ duration: 0.35 }}
                  className="inline-flex items-center gap-1"
                  aria-label={`剩余护盾 ${shields} 枚`}
                >
                  {Array.from({ length: maxShields }, (_, i) => (
                    <Shield
                      key={i}
                      className={`w-4 h-4 sm:w-5 sm:h-5 transition-all ${
                        i < shields
                          ? 'text-ember fill-ember/25'
                          : 'text-rule-strong opacity-45'
                      }`}
                    />
                  ))}
                </motion.div>
              )}

              <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-forest">
                <Sun className="w-4 h-4 text-sun" />
                +{earnedSun}
              </span>

              {streak >= 2 && (
                <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-ember-deep">
                  <Flame className="w-3.5 h-3.5 text-ember" />
                  {streak} 连击
                </span>
              )}

              <button
                type="button"
                onClick={onToggleMute}
                aria-label={muted ? '开启音效' : '静音'}
                className="w-9 h-9 rounded-lg border border-rule bg-paper flex items-center justify-center text-forest hover:border-pea transition-colors"
              >
                {muted ? (
                  <VolumeX className="w-4 h-4 text-forest-muted" />
                ) : (
                  <Volume2 className="w-4 h-4 text-pea" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  playClick();
                  onClose();
                }}
                aria-label="退出挑战"
                className="w-9 h-9 rounded-lg border border-rule bg-paper flex items-center justify-center text-forest hover:border-ember hover:text-ember transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {phase === 'playing' ? (
            <div className="overflow-y-auto flex-1">
              {/* 草坪进度条 */}
              <div className="h-1.5 w-full bg-paper-deep">
                <motion.div
                  className="h-full bg-pea"
                  initial={false}
                  animate={{
                    width: `${Math.round(((index + (answered ? 1 : 0)) / questions.length) * 100)}%`,
                  }}
                  transition={{ duration: 0.3 }}
                />
              </div>

              {/* 植物防线动态对战舞台 */}
              <div className="relative lawn-checker px-5 sm:px-10 py-5 sm:py-6 border-b border-lawn-deep/40 overflow-hidden h-36 sm:h-40 flex items-center justify-between">
                {/* 左侧植物射手 */}
                <motion.div
                  animate={
                    isCorrect
                      ? { scale: [1, 1.12, 1], x: [0, -6, 0] }
                      : { scale: 1, x: 0 }
                  }
                  transition={{ duration: 0.32 }}
                  className="relative z-10 flex flex-col items-center"
                >
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-paper/95 border-2 border-white shadow-md p-2 flex items-center justify-center animate-gentle-sway">
                    <AtlasImage
                      src={modeConfig.plantImage}
                      alt={modeConfig.plantName}
                      blendOnPaper
                      className="w-full h-full object-contain"
                    />
                  </div>
                </motion.div>

                {/* 豌豆飞行弹道动画 */}
                {peaKey > 0 && isCorrect && (
                  <motion.div
                    key={peaKey}
                    initial={{ left: '16%', opacity: 1, scale: 0.9 }}
                    animate={{ left: '72%', opacity: [1, 1, 0], scale: [1, 1.25, 0.7] }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    className={`absolute top-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 shadow-sm z-20 ${peaColorClass}`}
                  />
                )}

                {/* 飘起的阳光得分 */}
                <AnimatePresence>
                  {floatingSun !== null && (
                    <motion.div
                      initial={{ opacity: 0, y: 12, scale: 0.85 }}
                      animate={{ opacity: 1, y: -26, scale: 1.05 }}
                      exit={{ opacity: 0, y: -48 }}
                      transition={{ duration: 0.75 }}
                      className="absolute left-1/2 -translate-x-1/2 top-1/2 z-30 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-sun text-forest font-mono font-bold text-sm shadow-md"
                    >
                      <Sun className="w-4 h-4" />+{floatingSun} 阳光
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* 中心战况文字 */}
                <div className="hidden sm:flex flex-col items-center justify-center text-center pointer-events-none z-10">
                  <span className="px-3 py-1 rounded-full bg-forest/70 text-paper text-xs font-medium backdrop-blur-[2px]">
                    {!answered
                      ? '选择正确答案，发射豌豆击退僵尸！'
                      : isCorrect
                        ? '命中目标！植物防线稳如泰山'
                        : '护盾挡住了一击，快看看解题思路'}
                  </span>
                </div>

                {/* 右侧小僵尸 */}
                <motion.div
                  animate={{
                    right: `${zombieOffsetRight}%`,
                    rotate: zombieState === 'hit' ? [0, 14, 0] : 0,
                    opacity: zombieState === 'hit' ? [1, 0.45, 1] : 1,
                    scale: zombieState === 'hit' ? [1, 0.88, 1] : 1,
                  }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute top-1/2 -translate-y-1/2 z-10 flex flex-col items-center"
                >
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-paper/95 border-2 border-white shadow-md p-1.5 flex items-center justify-center">
                    <AtlasImage
                      src="/images/zombie_cute.jpg"
                      alt="呆萌草坪路障小僵尸"
                      blendOnPaper
                      className="w-full h-full object-contain"
                    />
                  </div>
                </motion.div>
              </div>

              {/* 答题卡片区 */}
              <div className="p-5 sm:p-7 space-y-5">
                <div>
                  <p className="text-xs font-medium text-forest-muted mb-2 tabular-nums">
                    第 {String(currentQuestion.unitId).padStart(2, '0')} 单元 ·{' '}
                    {currentQuestion.unitName}
                  </p>
                  <h3 className="text-lg sm:text-xl font-bold text-forest leading-relaxed">
                    {currentQuestion.prompt}
                  </h3>
                </div>

                {/* 可选复式统计表 */}
                {currentQuestion.tableData && (
                  <div className="overflow-x-auto rounded-xl border border-rule bg-paper-card">
                    <table className="w-full text-sm text-center tabular-nums">
                      <thead className="bg-paper-deep/75 text-forest">
                        <tr>
                          {currentQuestion.tableData.headers.map((h) => (
                            <th
                              key={h}
                              className="py-2.5 px-3 font-semibold border-b border-rule"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {currentQuestion.tableData.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="border-b border-rule/60 last:border-b-0">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`py-2.5 px-3 ${
                                  cIdx === 0 ? 'font-medium text-forest' : 'font-mono text-forest-soft'
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* 四个选项按钮 */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {currentQuestion.options.map((opt, oIdx) => {
                    const isPicked = selected === oIdx;
                    const isRightOpt = oIdx === currentQuestion.correctIndex;

                    let styleClass =
                      'bg-paper-card border-rule text-forest hover:border-pea hover:bg-pea-soft/45';
                    if (answered) {
                      if (isRightOpt) {
                        styleClass = 'bg-pea-soft border-pea text-pea-deep font-semibold';
                      } else if (isPicked) {
                        styleClass = 'bg-ember-soft border-ember text-ember-deep font-semibold';
                      } else {
                        styleClass = 'bg-paper-deep/40 border-rule/60 text-forest-muted';
                      }
                    }

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={answered}
                        onClick={() => handleSelectOption(oIdx)}
                        className={`min-h-[54px] px-4 py-3 rounded-xl border-2 text-left flex items-center justify-between gap-3 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pea ${styleClass} ${
                          !answered ? 'active:scale-[0.985]' : 'cursor-default'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-7 h-7 rounded-md bg-paper-deep/80 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                            {OPTION_LETTERS[oIdx]}
                          </span>
                          <span className="text-sm sm:text-base leading-snug">{opt}</span>
                        </div>
                        {answered && isRightOpt && (
                          <CheckCircle2 className="w-5 h-5 text-pea shrink-0" />
                        )}
                        {answered && isPicked && !isRightOpt && (
                          <XCircle className="w-5 h-5 text-ember shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* 作答解析与下一题 */}
                <AnimatePresence>
                  {answered && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className={`rounded-xl border p-4 sm:p-5 space-y-3 ${
                        isCorrect
                          ? 'bg-pea-soft/65 border-pea/40'
                          : 'bg-ember-soft/65 border-ember/40'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4 flex-wrap">
                        <div className="space-y-1 flex-1 min-w-[220px]">
                          <p
                            className={`text-sm font-bold flex items-center gap-1.5 ${
                              isCorrect ? 'text-pea-deep' : 'text-ember-deep'
                            }`}
                          >
                            {isCorrect ? (
                              <>
                                <CheckCircle2 className="w-4 h-4" />
                                <span>回答正确！豌豆命中僵尸</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="w-4 h-4" />
                                <span>
                                  护盾受损，正确答案是 {OPTION_LETTERS[currentQuestion.correctIndex]}
                                  （{currentQuestion.options[currentQuestion.correctIndex]}）
                                </span>
                              </>
                            )}
                          </p>
                          <p className="text-sm text-forest leading-relaxed">
                            {currentQuestion.explanation}
                          </p>
                          <p className="text-xs text-forest-soft flex items-start gap-1.5 pt-1">
                            <Lightbulb className="w-3.5 h-3.5 text-sun-deep shrink-0 mt-0.5" />
                            <span>解题锦囊：{currentQuestion.tip}</span>
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={handleNext}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-forest text-paper text-sm font-semibold hover:bg-pea-deep transition-colors whitespace-nowrap shrink-0 self-end"
                        >
                          <span>
                            {isReviewMode
                              ? '完成巩固'
                              : shields <= 0 || index >= questions.length - 1
                                ? '查看战绩结算'
                                : '下一题'}
                          </span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ) : (
            /* 关卡结算画面 */
            <div className="p-6 sm:p-10 text-center space-y-6 overflow-y-auto">
              <div className="w-28 h-28 mx-auto rounded-full bg-paper-deep/80 p-3 border border-rule flex items-center justify-center">
                <AtlasImage
                  src={cleared ? modeConfig.plantImage : '/images/zombie_cute.jpg'}
                  alt={cleared ? '花园守护成功' : '防线待加强'}
                  blendOnPaper
                  className="w-full h-full object-contain"
                />
              </div>

              <div>
                <p className="text-xs font-medium text-forest-soft mb-1">
                  {modeConfig.name} · 战绩结算
                </p>
                <h3 className="font-atlas text-3xl font-bold text-forest">
                  {cleared ? '花园守护成功！' : '防线暂时失守'}
                </h3>
                <p className="mt-2 text-sm text-forest-soft">
                  {cleared
                    ? '你成功击退了所有草坪僵尸，快看看本次收获的阳光与星星吧。'
                    : '别灰心！答错的题目已经自动放进错题图鉴本，复习后再来挑战一次。'}
                </p>
              </div>

              {/* 星级 */}
              <div className="flex items-center justify-center gap-2" aria-label={`获得 ${finishedStars} 颗星`}>
                {[1, 2, 3].map((s) => (
                  <motion.div
                    key={s}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: s * 0.12, type: 'spring', stiffness: 260 }}
                  >
                    <Star
                      className={`w-9 h-9 ${
                        s <= finishedStars ? 'text-sun fill-sun' : 'text-rule-strong'
                      }`}
                    />
                  </motion.div>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-xl mx-auto tabular-nums">
                <div className="rounded-xl bg-paper-card border border-rule p-3.5">
                  <p className="text-xs text-forest-muted">答对题数</p>
                  <p className="mt-1 font-mono text-xl font-bold text-forest">
                    {correctCount}/{questions.length}
                  </p>
                </div>
                <div className="rounded-xl bg-paper-card border border-rule p-3.5">
                  <p className="text-xs text-forest-muted">正确率</p>
                  <p className="mt-1 font-mono text-xl font-bold text-pea-deep">
                    {Math.round((correctCount / questions.length) * 100)}%
                  </p>
                </div>
                <div className="rounded-xl bg-paper-card border border-rule p-3.5">
                  <p className="text-xs text-forest-muted">收获阳光</p>
                  <p className="mt-1 font-mono text-xl font-bold text-sun-deep">
                    +{earnedSun}
                  </p>
                </div>
                <div className="rounded-xl bg-paper-card border border-rule p-3.5">
                  <p className="text-xs text-forest-muted">最高连击</p>
                  <p className="mt-1 font-mono text-xl font-bold text-ember-deep">
                    {maxStreak} 次
                  </p>
                </div>
              </div>

              {unlockedNow.length > 0 && (
                <div className="rounded-xl bg-sun-soft/75 border border-sun/40 px-4 py-3 max-w-lg mx-auto inline-flex items-center gap-2 text-sm font-semibold text-forest">
                  <Award className="w-5 h-5 text-sun-deep shrink-0" />
                  <span>新解锁徽章：{unlockedNow.join('、')}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    resetBattle();
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-pea text-white text-sm font-semibold hover:bg-pea-deep transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>再战一局</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onClose();
                    onOpenRecords();
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-rule-strong bg-paper-card text-forest text-sm font-semibold hover:border-pea hover:text-pea transition-colors"
                >
                  <span>查看错题与徽章</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onClose();
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-forest-soft hover:text-forest transition-colors"
                >
                  <span>返回图鉴首页</span>
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
