'use client';

import { motion } from 'motion/react';
import {
  Sun,
  Shield,
  Volume2,
  VolumeX,
  ArrowRight,
  Star,
  BookOpen,
} from 'lucide-react';
import AtlasImage from './AtlasImage';
import { MODE_CONFIGS, type ModeConfig } from '@/lib/questions';
import type { ModeId, UserProgress } from '@/lib/storage';

interface HeroPosterProps {
  progress: UserProgress;
  onSelectMode: (modeId: ModeId) => void;
  onToggleMute: () => void;
}

const ACCENT_STYLES: Record<
  ModeConfig['accent'],
  {
    surface: string;
    borderHover: string;
    buttonBg: string;
    buttonHover: string;
    labelText: string;
    ringColor: string;
  }
> = {
  sun: {
    surface: 'bg-sun-soft/65',
    borderHover: 'hover:border-sun',
    buttonBg: 'bg-sun',
    buttonHover: 'hover:bg-sun-deep hover:text-white',
    labelText: 'text-sun-deep',
    ringColor: 'ring-sun/40',
  },
  pea: {
    surface: 'bg-pea-soft/70',
    borderHover: 'hover:border-pea',
    buttonBg: 'bg-pea',
    buttonHover: 'hover:bg-pea-deep',
    labelText: 'text-pea-deep',
    ringColor: 'ring-pea/35',
  },
  ice: {
    surface: 'bg-ice-soft/75',
    borderHover: 'hover:border-ice',
    buttonBg: 'bg-ice',
    buttonHover: 'hover:bg-ice-deep',
    labelText: 'text-ice-deep',
    ringColor: 'ring-ice/35',
  },
  ember: {
    surface: 'bg-ember-soft/70',
    borderHover: 'hover:border-ember',
    buttonBg: 'bg-ember',
    buttonHover: 'hover:bg-ember-deep',
    labelText: 'text-ember-deep',
    ringColor: 'ring-ember/35',
  },
};

export default function HeroPoster({
  progress,
  onSelectMode,
  onToggleMute,
}: HeroPosterProps) {
  const accuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;
  const openWrongCount = progress.wrongRecords.filter((w) => !w.mastered).length;

  return (
    <section id="top" className="relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 pb-14 sm:pt-14 sm:pb-16">
        {/* 现代科普海报主视觉两栏平衡排版 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex flex-col justify-between gap-6"
          >
            <div>
              <p className="text-xs sm:text-sm font-medium tracking-wide text-forest-soft mb-3">
                人教版小学三年级下册数学 · 现代科普图鉴
              </p>

              <h1 className="font-atlas text-4xl sm:text-5xl font-bold leading-[1.18] text-forest [text-wrap:balance]">
                守护阳光花园，吃透八大数学单元
              </h1>

              <p className="mt-4 text-base leading-relaxed text-forest-soft max-w-[44ch]">
                把方位、除乘竖式、复式统计表、面积进率、年月日、小数和搭配问题装进植物图鉴里。先看清规律与例题，再选定防线难度发射豌豆答题闯关。
              </p>
            </div>

            {/* 简洁的本地学习统计与音效切换工具条 */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#modes"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-forest text-paper text-sm font-semibold hover:bg-pea-deep transition-colors whitespace-nowrap shrink-0"
                >
                  <span>选择难度挑战</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#atlas"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-rule-strong bg-paper-card text-forest text-sm font-semibold hover:border-pea hover:text-pea transition-colors whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>浏览完整图鉴</span>
                </a>
              </div>

              <div className="pt-4 border-t border-rule flex items-center justify-between gap-4 text-xs sm:text-sm text-forest-soft">
                <div className="flex items-center flex-wrap gap-x-3 gap-y-1 tabular-nums">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-forest">
                    <Sun className="w-4 h-4 text-sun" />
                    {progress.totalSun} 阳光
                  </span>
                  <span aria-hidden="true" className="text-rule-strong">
                    ·
                  </span>
                  <span>徽章 {progress.unlockedBadges.length}/6</span>
                  <span aria-hidden="true" className="text-rule-strong">
                    ·
                  </span>
                  <span>
                    {progress.totalAnswered > 0 ? `正确率 ${accuracy}%` : '待开始闯关'}
                  </span>
                  {openWrongCount > 0 && (
                    <>
                      <span aria-hidden="true" className="text-rule-strong">
                        ·
                      </span>
                      <a
                        href="#records"
                        className="text-ember font-medium hover:underline"
                      >
                        待复习错题 {openWrongCount}
                      </a>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onToggleMute}
                  aria-label={progress.muted ? '开启音效' : '关闭音效'}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-rule bg-paper-card text-xs font-medium text-forest hover:border-pea transition-colors whitespace-nowrap shrink-0"
                >
                  {progress.muted ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5 text-forest-muted" />
                      <span>静音中</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-pea" />
                      <span>音效开</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>

          {/* 右侧主海报插画框 */}
          <motion.div
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 relative rounded-2xl border border-rule bg-paper-card overflow-hidden flex flex-col justify-between"
          >
            <div className="relative flex-1 min-h-[260px] sm:min-h-[340px]">
              <AtlasImage
                src="/images/hero_garden_atlas.jpg"
                alt="向日葵、豌豆射手与坚果墙共同守护三年级数学阳光花园"
                priority
                className="w-full h-full object-cover"
              />
              {/* 轻盈的漂浮阳光微动装饰 */}
              <div
                aria-hidden="true"
                className="hidden sm:flex animate-sun-drift absolute top-4 right-5 w-10 h-10 rounded-full bg-sun/90 text-forest items-center justify-center shadow-sm border border-white/60"
              >
                <Sun className="w-5 h-5" strokeWidth={2.2} />
              </div>
            </div>
            <div className="px-5 py-3 bg-paper-deep/60 border-t border-rule flex flex-wrap items-center justify-between gap-2 text-xs text-forest-soft">
              <span>图鉴卷号 03-B · 小学数学全册核心图谱</span>
              <span className="tabular-nums">8 大知识单元 · 40 道分层挑战题 · 3 套实验工具</span>
            </div>
          </motion.div>
        </div>

        {/* 核心四级挑战模式入口（简单、一般、难度、究极） */}
        <div id="modes" className="scroll-mt-24 mt-14 pt-10 border-t border-rule">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
            <div>
              <p className="text-xs font-medium text-forest-soft tracking-wide mb-1.5">
                植物防线答题战 · 四级难度入口
              </p>
              <h2 className="font-atlas text-2xl sm:text-3xl font-bold text-forest">
                选择防线模式，开始答题击退僵尸
              </h2>
            </div>
            <p className="text-sm text-forest-soft">
              答对发射豌豆收集阳光并播放清脆音效 · 答错护盾受损并自动收入错题本
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {MODE_CONFIGS.map((mode, idx) => {
              const style = ACCENT_STYLES[mode.accent];
              const stats = progress.modes[mode.id];
              return (
                <motion.button
                  key={mode.id}
                  type="button"
                  onClick={() => onSelectMode(mode.id)}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{
                    duration: 0.35,
                    delay: idx * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.985 }}
                  className={`group text-left rounded-2xl border border-rule ${style.borderHover} ${style.surface} p-5 flex flex-col justify-between transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pea`}
                >
                  <div>
                    <div className="flex items-center justify-between text-xs mb-3">
                      <span className={`font-semibold ${style.labelText}`}>
                        {mode.englishTag}
                      </span>
                      <span className="text-forest-muted tabular-nums inline-flex items-center gap-1">
                        <Shield className="w-3.5 h-3.5" />
                        {mode.shields} 盾
                      </span>
                    </div>

                    <div className="w-24 h-24 mx-auto my-2 flex items-center justify-center">
                      <AtlasImage
                        src={mode.plantImage}
                        alt={mode.plantName}
                        blendOnPaper
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-200"
                      />
                    </div>

                    <h3 className="font-atlas text-xl font-bold text-forest text-center mt-2">
                      {mode.name}
                    </h3>
                    <p className="text-xs font-medium text-forest-soft text-center mt-1">
                      {mode.difficultyLabel}
                    </p>
                    <p className="text-xs leading-relaxed text-forest-soft mt-3">
                      {mode.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-rule/80 space-y-3">
                    <div className="flex items-center justify-between text-xs tabular-nums text-forest-soft">
                      <span>{mode.questionCount} 题 · +{mode.sunPerCorrect} 阳光</span>
                      <span
                        className="inline-flex items-center gap-0.5"
                        aria-label={`最高 ${stats.bestStars} 星`}
                      >
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= stats.bestStars
                                ? 'text-sun fill-sun'
                                : 'text-rule-strong'
                            }`}
                          />
                        ))}
                      </span>
                    </div>

                    <div
                      className={`w-full py-2.5 px-4 rounded-lg ${style.buttonBg} ${style.buttonHover} ${
                        mode.accent === 'sun' ? 'text-forest' : 'text-white'
                      } text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors`}
                    >
                      <span>进入{mode.name}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
