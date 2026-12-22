'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronDown,
  Lightbulb,
  AlertTriangle,
  Compass,
  Grid2x2,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import AtlasImage from './AtlasImage';
import {
  CATEGORY_TABS,
  KNOWLEDGE_UNITS,
  type DomainCategory,
  type KnowledgeUnit,
} from '@/lib/curriculum';

interface KnowledgeAtlasProps {
  onJumpToTool: (tool: 'compass' | 'area' | 'clock') => void;
}

const ACCENT_LABEL: Record<KnowledgeUnit['accent'], string> = {
  sun: 'text-sun-deep',
  pea: 'text-pea-deep',
  ice: 'text-ice-deep',
  ember: 'text-ember-deep',
};

const TOOL_META = {
  compass: { label: '打开八向指南针', icon: Compass },
  area: { label: '打开面积格子板', icon: Grid2x2 },
  clock: { label: '打开 24 时双环钟', icon: Clock },
};

export default function KnowledgeAtlas({ onJumpToTool }: KnowledgeAtlasProps) {
  const [category, setCategory] = useState<DomainCategory>('all');
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({
    1: true,
    5: true,
  });

  const filteredUnits =
    category === 'all'
      ? KNOWLEDGE_UNITS
      : KNOWLEDGE_UNITS.filter((u) => u.category === category);

  const toggleExpand = (id: number) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="atlas"
      className="scroll-mt-20 py-14 sm:py-16 border-t border-rule bg-paper-deep/35"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-9">
          <div>
            <p className="text-xs font-medium text-forest-soft tracking-wide mb-1.5">
              科普长海报 · 全册八单元图鉴标本
            </p>
            <h2 className="font-atlas text-2xl sm:text-3xl font-bold text-forest">
              三年级下册数学核心知识点图鉴
            </h2>
            <p className="mt-2 text-sm text-forest-soft max-w-[60ch]">
              每个单元均整理了植物角色档案、记忆口诀、公式规则、典型例题分步拆解及易错提醒，点击卡片底部可展开完整解析。
            </p>
          </div>

          {/* 分类筛选按钮组 */}
          <div
            role="tablist"
            aria-label="知识点分类筛选"
            className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-paper-deep border border-rule self-start"
          >
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(tab.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-paper-card text-forest shadow-sm'
                      : 'text-forest-soft hover:text-forest'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 科普图鉴标本网格 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredUnits.map((unit) => {
            const isOpen = !!expandedIds[unit.id];
            const toolInfo = unit.linkedTool ? TOOL_META[unit.linkedTool] : null;
            const ToolIcon = toolInfo?.icon;

            return (
              <motion.article
                key={unit.id}
                layout="position"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-2xl border border-rule bg-paper-card overflow-hidden flex flex-col justify-between"
              >
                <div className="p-6">
                  {/* 图鉴卡顶栏：纯文字分隔元数据（零胶囊） */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center flex-wrap gap-2 text-xs text-forest-muted tabular-nums mb-1.5">
                        <span className={`font-semibold ${ACCENT_LABEL[unit.accent]}`}>
                          第 {unit.code} 单元
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{unit.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{unit.plantName}</span>
                      </div>

                      <h3 className="font-atlas text-xl sm:text-2xl font-bold text-forest leading-snug">
                        {unit.title}
                      </h3>
                      <p className="text-sm text-forest-soft mt-1">{unit.subtitle}</p>
                    </div>

                    <div className="w-16 h-16 shrink-0 rounded-xl bg-paper-deep/70 flex items-center justify-center p-1">
                      <AtlasImage
                        src={unit.plantImage}
                        alt={unit.plantName}
                        blendOnPaper
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-forest-soft">
                    {unit.summary}
                  </p>

                  {/* 记忆口诀区（浅底色无左粗边框） */}
                  <div className="mt-4 rounded-xl bg-sun-soft/65 px-4 py-3 flex items-start gap-2.5">
                    <Lightbulb className="w-4 h-4 text-sun-deep shrink-0 mt-0.5" />
                    <div className="text-xs sm:text-sm leading-relaxed text-forest">
                      <span className="font-semibold text-sun-deep mr-1.5">
                        记忆口诀：
                      </span>
                      {unit.mnemonic}
                    </div>
                  </div>

                  {/* 核心要点列表 */}
                  <ul className="mt-4 space-y-2 text-sm text-forest">
                    {unit.keyPoints.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2 leading-relaxed">
                        <span className="font-mono text-xs font-semibold text-pea-deep mt-1 tabular-nums shrink-0">
                          {i + 1}.
                        </span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>

                  {/* 公式表 */}
                  <div className="mt-5 pt-4 border-t border-rule/80 space-y-2">
                    {unit.formulas.map((f, idx) => (
                      <div
                        key={idx}
                        className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 text-xs sm:text-sm"
                      >
                        <span className="text-forest-muted font-medium shrink-0">
                          {f.label}
                        </span>
                        <span className="font-mono font-semibold text-forest tabular-nums">
                          {f.expression}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* 展开例题与易错提醒 */}
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="detail"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="mt-5 pt-4 border-t border-rule space-y-4">
                          <div className="rounded-xl bg-pea-soft/55 p-4">
                            <p className="text-xs font-semibold text-pea-deep mb-1.5">
                              典型例题
                            </p>
                            <p className="text-sm font-medium text-forest leading-relaxed">
                              {unit.example.question}
                            </p>
                            <ol className="mt-2.5 space-y-1.5 text-xs sm:text-sm text-forest-soft">
                              {unit.example.steps.map((step, sIdx) => (
                                <li key={sIdx} className="leading-relaxed">
                                  步骤 {sIdx + 1}：{step}
                                </li>
                              ))}
                            </ol>
                            <div className="mt-3 pt-2.5 border-t border-pea/20 flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-pea-deep">
                              <CheckCircle2 className="w-4 h-4 shrink-0" />
                              <span>参考答案：{unit.example.answer}</span>
                            </div>
                          </div>

                          <div className="rounded-xl bg-ember-soft/65 px-4 py-3 flex items-start gap-2.5">
                            <AlertTriangle className="w-4 h-4 text-ember shrink-0 mt-0.5" />
                            <p className="text-xs sm:text-sm leading-relaxed text-forest">
                              <span className="font-semibold text-ember-deep mr-1">
                                易错提醒：
                              </span>
                              {unit.pitfall}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* 卡片底部操作区 */}
                <div className="px-6 py-3.5 bg-paper-deep/45 border-t border-rule flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => toggleExpand(unit.id)}
                    aria-expanded={isOpen}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-forest hover:text-pea transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{isOpen ? '收起例题与提醒' : '展开例题与提醒'}</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {toolInfo && unit.linkedTool && ToolIcon && (
                    <button
                      type="button"
                      onClick={() => onJumpToTool(unit.linkedTool!)}
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-ice hover:text-ice-deep transition-colors whitespace-nowrap shrink-0"
                    >
                      <ToolIcon className="w-4 h-4" />
                      <span>{toolInfo.label}</span>
                    </button>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
