'use client';

import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Compass, Grid2x2, Clock, Sun, Moon, RotateCcw } from 'lucide-react';
import { playClick } from '@/lib/sound';

export type LabToolId = 'compass' | 'area' | 'clock';

interface InteractiveLabProps {
  activeTool: LabToolId;
  onChangeTool: (tool: LabToolId) => void;
}

const DIRECTIONS = [
  { name: '北', angle: 0, opposite: '南', left: '西', right: '东', x: 50, y: 12, landmark: '阳光花棚' },
  { name: '东北', angle: 45, opposite: '西南', left: '西北', right: '东南', x: 77, y: 23, landmark: '向日葵坡' },
  { name: '东', angle: 90, opposite: '西', left: '北', right: '南', x: 88, y: 50, landmark: '豌豆苗圃' },
  { name: '东南', angle: 135, opposite: '西北', left: '东北', right: '西南', x: 77, y: 77, landmark: '浇水喷泉' },
  { name: '南', angle: 180, opposite: '北', left: '东', right: '西', x: 50, y: 88, landmark: '花园大门' },
  { name: '西南', angle: 225, opposite: '东北', left: '东南', right: '西北', x: 23, y: 77, landmark: '坚果驿站' },
  { name: '西', angle: 270, opposite: '东', left: '南', right: '北', x: 12, y: 50, landmark: '寒冰温室' },
  { name: '西北', angle: 315, opposite: '东南', left: '西南', right: '东北', x: 23, y: 23, landmark: '储藏木屋' },
];

const QUICK_TIMES = [
  { label: '清晨 06:30', minutes: 6 * 60 + 30 },
  { label: '正午 12:00', minutes: 12 * 60 },
  { label: '下午 16:30', minutes: 16 * 60 + 30 },
  { label: '夜晚 21:40', minutes: 21 * 60 + 40 },
];

function formatTwo(n: number) {
  return String(n).padStart(2, '0');
}

function getPeriodName(hour: number) {
  if (hour < 5) return '凌晨';
  if (hour < 8) return '早晨';
  if (hour < 12) return '上午';
  if (hour === 12) return '中午';
  if (hour < 18) return '下午';
  return '晚上';
}

function to12HourText(totalMinutes: number) {
  const h = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  const period = getPeriodName(h);
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${period} ${h12} 时 ${formatTwo(m)} 分`;
}

function formatDuration(diffMinutes: number) {
  const abs = diffMinutes < 0 ? diffMinutes + 1440 : diffMinutes;
  const hrs = Math.floor(abs / 60);
  const mins = abs % 60;
  return `${hrs} 小时 ${mins} 分钟`;
}

export default function InteractiveLab({
  activeTool,
  onChangeTool,
}: InteractiveLabProps) {
  // 指南针状态
  const [dirIndex, setDirIndex] = useState(0);
  const currentDir = DIRECTIONS[dirIndex];

  // 面积格子状态
  const [lengthM, setLengthM] = useState(6);
  const [widthM, setWidthM] = useState(4);
  const areaM2 = lengthM * widthM;
  const perimeterM = (lengthM + widthM) * 2;
  const isSquare = lengthM === widthM;

  // 24 时双环时钟状态
  const [minutes, setMinutes] = useState(16 * 60 + 30);
  const [startMinutes, setStartMinutes] = useState(9 * 60 + 30);
  const hour24 = Math.floor(minutes / 60) % 24;
  const minuteVal = minutes % 60;
  const isDaytime = hour24 >= 6 && hour24 < 18;
  const hourAngle = ((hour24 % 12) + minuteVal / 60) * 30;
  const minuteAngle = minuteVal * 6;

  const gridCells = useMemo(() => {
    return Array.from({ length: lengthM * widthM }, (_, idx) => idx);
  }, [lengthM, widthM]);

  return (
    <section
      id="lab"
      className="scroll-mt-20 py-14 sm:py-16 border-t border-rule"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
          <div>
            <p className="text-xs font-medium text-forest-soft tracking-wide mb-1.5">
              交互实验工坊 · 动手看懂抽象概念
            </p>
            <h2 className="font-atlas text-2xl sm:text-3xl font-bold text-forest">
              三大可交互数学实验工具
            </h2>
            <p className="mt-2 text-sm text-forest-soft max-w-[58ch]">
              针对三年级下册最容易出错的空间方向、面积进率和 24 时计时法，亲手拨一拨、拖一拖就能看清变化规律。
            </p>
          </div>

          <div
            role="tablist"
            aria-label="选择数学实验工具"
            className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-paper-deep border border-rule self-start"
          >
            {[
              { id: 'compass' as const, label: '八方向指南针', icon: Compass },
              { id: 'area' as const, label: '面积格子画板', icon: Grid2x2 },
              { id: 'clock' as const, label: '24 时双环时钟', icon: Clock },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTool === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    playClick();
                    onChangeTool(item.id);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-paper-card text-forest shadow-sm'
                      : 'text-forest-soft hover:text-forest'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 工具工作台：两栏平衡结构 */}
        <div className="rounded-2xl border border-rule bg-paper-card p-6 sm:p-8">
          {activeTool === 'compass' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 flex items-center justify-center">
                <div className="relative w-72 h-72 sm:w-80 sm:h-80 rounded-full atlas-grid-paper border border-rule-strong flex items-center justify-center select-none">
                  {/* 罗盘圆环刻度 */}
                  <svg
                    viewBox="0 0 200 200"
                    className="w-full h-full absolute inset-0 pointer-events-none"
                    aria-hidden="true"
                  >
                    <circle
                      cx="100"
                      cy="100"
                      r="74"
                      fill="none"
                      stroke="#C9BFA9"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                    />
                    <circle
                      cx="100"
                      cy="100"
                      r="44"
                      fill="none"
                      stroke="#DDD5C5"
                      strokeWidth="1"
                    />
                    <line x1="100" y1="24" x2="100" y2="176" stroke="#DDD5C5" strokeWidth="1" />
                    <line x1="24" y1="100" x2="176" y2="100" stroke="#DDD5C5" strokeWidth="1" />
                    <line x1="46" y1="46" x2="154" y2="154" stroke="#E5DEC9" strokeWidth="1" />
                    <line x1="154" y1="46" x2="46" y2="154" stroke="#E5DEC9" strokeWidth="1" />
                  </svg>

                  {/* 动态旋转指针 */}
                  <motion.div
                    animate={{ rotate: currentDir.angle }}
                    transition={{ type: 'spring', stiffness: 170, damping: 18 }}
                    className="w-24 h-24 sm:w-28 sm:h-28 relative pointer-events-none flex items-center justify-center"
                  >
                    <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
                      <polygon points="50,6 60,50 40,50" fill="#D94F30" />
                      <polygon points="50,94 60,50 40,50" fill="#2A85B5" />
                      <circle cx="50" cy="50" r="7" fill="#1E3324" />
                      <circle cx="50" cy="50" r="3" fill="#F2B705" />
                    </svg>
                  </motion.div>

                  {/* 八个可点击方向按钮 */}
                  {DIRECTIONS.map((dir, i) => {
                    const selected = i === dirIndex;
                    const isOpp = dir.name === currentDir.opposite;
                    return (
                      <button
                        key={dir.name}
                        type="button"
                        onClick={() => {
                          playClick();
                          setDirIndex(i);
                        }}
                        style={{ left: `${dir.x}%`, top: `${dir.y}%` }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full text-xs sm:text-sm font-semibold transition-all border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pea ${
                          selected
                            ? 'bg-ember text-white border-ember shadow-sm scale-110'
                            : isOpp
                              ? 'bg-ice-soft text-ice-deep border-ice'
                              : 'bg-paper-card text-forest border-rule hover:border-pea hover:text-pea'
                        }`}
                      >
                        {dir.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-6 space-y-5">
                <div>
                  <p className="text-xs font-medium text-pea-deep mb-1">
                    对应第一单元 · 位置与方向（一）
                  </p>
                  <h3 className="font-atlas text-2xl font-bold text-forest">
                    当前面朝：{currentDir.name}方（{currentDir.landmark}）
                  </h3>
                  <p className="mt-2 text-sm text-forest-soft leading-relaxed">
                    点击圆盘上任意一个方位，红色指针会自动转向你面对的方向，蓝色指针永远指向它的相对方向。
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3.5 tabular-nums">
                  <div className="rounded-xl bg-ember-soft/60 p-4 border border-ember/20">
                    <p className="text-xs text-ember-deep">前面朝向</p>
                    <p className="mt-1 text-xl font-bold text-forest">{currentDir.name}</p>
                  </div>
                  <div className="rounded-xl bg-ice-soft/70 p-4 border border-ice/20">
                    <p className="text-xs text-ice-deep">背后相对</p>
                    <p className="mt-1 text-xl font-bold text-forest">{currentDir.opposite}</p>
                  </div>
                  <div className="rounded-xl bg-paper-deep/70 p-4 border border-rule">
                    <p className="text-xs text-forest-soft">左手方向</p>
                    <p className="mt-1 text-xl font-bold text-forest">{currentDir.left}</p>
                  </div>
                  <div className="rounded-xl bg-paper-deep/70 p-4 border border-rule">
                    <p className="text-xs text-forest-soft">右手方向</p>
                    <p className="mt-1 text-xl font-bold text-forest">{currentDir.right}</p>
                  </div>
                </div>

                <div className="rounded-xl bg-sun-soft/60 p-4 text-sm text-forest leading-relaxed">
                  花园路线示例：你从中心出发先面向<strong>{currentDir.name}</strong>走到
                  <strong>{currentDir.landmark}</strong>，如果按原路返回中心，只需要转身面向
                  <strong>{currentDir.opposite}</strong>行走即可。
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setDirIndex((i) => (i + 1) % DIRECTIONS.length);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-rule-strong bg-paper-card text-sm font-semibold text-forest hover:border-pea hover:text-pea transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>顺时针转动 45°</span>
                </button>
              </div>
            </div>
          )}

          {activeTool === 'area' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 flex flex-col items-center justify-center rounded-xl atlas-grid-paper border border-rule p-5 min-h-[320px]">
                <div className="mb-3 text-xs font-medium text-forest-soft tabular-nums">
                  草坪俯视图（每 1 小格代表 1 平方米） · 当前形状：
                  <strong className="text-pea-deep ml-1">
                    {isSquare ? '正方形' : '长方形'}
                  </strong>
                </div>

                <div
                  className="grid gap-1 p-2 rounded-lg bg-nut/15 border border-nut/25"
                  style={{
                    gridTemplateColumns: `repeat(${lengthM}, minmax(0, 1fr))`,
                    width: '100%',
                    maxWidth: `${Math.min(lengthM * 48, 480)}px`,
                  }}
                >
                  {gridCells.map((cell) => {
                    const row = Math.floor(cell / lengthM);
                    const col = cell % lengthM;
                    const dark = (row + col) % 2 === 0;
                    return (
                      <motion.div
                        key={`${lengthM}-${widthM}-${cell}`}
                        initial={{ scale: 0.8, opacity: 0.4 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                        className={`aspect-square rounded-[4px] flex items-center justify-center text-[10px] font-mono tabular-nums ${
                          dark
                            ? 'bg-lawn-dark text-white/85'
                            : 'bg-lawn-light text-forest/75'
                        }`}
                      >
                        {lengthM * widthM <= 48 ? cell + 1 : ''}
                      </motion.div>
                    );
                  })}
                </div>

                <p className="mt-3 text-xs font-mono text-forest-soft tabular-nums">
                  长 = {lengthM} 米 × 宽 = {widthM} 米 = {areaM2} 平方米
                </p>
              </div>

              <div className="lg:col-span-5 space-y-5">
                <div>
                  <p className="text-xs font-medium text-ice-deep mb-1">
                    对应第五单元 · 面积
                  </p>
                  <h3 className="font-atlas text-2xl font-bold text-forest">
                    面积与周长对比画板
                  </h3>
                  <p className="mt-2 text-sm text-forest-soft leading-relaxed">
                    拖动滑块改变草坪的长和宽，观察绿色格子总数（面积）与外围栅栏长度（周长）的变化区别。
                  </p>
                </div>

                <div className="space-y-4">
                  <label className="block">
                    <div className="flex items-center justify-between text-sm font-medium text-forest mb-1.5 tabular-nums">
                      <span>草坪长度</span>
                      <span className="font-mono font-semibold text-pea-deep">
                        {lengthM} 米
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={12}
                      value={lengthM}
                      onChange={(e) => setLengthM(Number(e.target.value))}
                      className="w-full accent-[#3E8E41] cursor-pointer"
                    />
                  </label>

                  <label className="block">
                    <div className="flex items-center justify-between text-sm font-medium text-forest mb-1.5 tabular-nums">
                      <span>草坪宽度</span>
                      <span className="font-mono font-semibold text-ice-deep">
                        {widthM} 米
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={widthM}
                      onChange={(e) => setWidthM(Number(e.target.value))}
                      className="w-full accent-[#2A85B5] cursor-pointer"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3.5 tabular-nums">
                  <div className="rounded-xl bg-pea-soft/65 p-4 border border-pea/20">
                    <p className="text-xs text-pea-deep">草坪面积</p>
                    <p className="mt-1 font-mono text-2xl font-bold text-forest">
                      {areaM2}
                      <span className="text-xs font-sans font-medium text-forest-soft ml-1">
                        平方米
                      </span>
                    </p>
                  </div>
                  <div className="rounded-xl bg-sun-soft/65 p-4 border border-sun/30">
                    <p className="text-xs text-sun-deep">外围周长</p>
                    <p className="mt-1 font-mono text-2xl font-bold text-forest">
                      {perimeterM}
                      <span className="text-xs font-sans font-medium text-forest-soft ml-1">
                        米
                      </span>
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-ice-soft/60 p-4 text-xs sm:text-sm text-forest leading-relaxed space-y-1.5 tabular-nums">
                  <p className="font-semibold text-ice-deep">面积单位进率换算（进率 = 100）</p>
                  <p className="font-mono">
                    {areaM2} 平方米 = {areaM2 * 100} 平方分米 = {areaM2 * 10000} 平方厘米
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTool === 'clock' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 flex flex-col items-center justify-center">
                <div
                  className={`relative w-72 h-72 sm:w-80 sm:h-80 rounded-full border-2 transition-colors duration-300 flex items-center justify-center ${
                    isDaytime
                      ? 'bg-sun-soft/55 border-sun/60'
                      : 'bg-[#223548] border-ice/70'
                  }`}
                >
                  <svg viewBox="0 0 240 240" className="w-full h-full" aria-label="24时双环时钟表盘">
                    {/* 外环 24 时刻度数字 */}
                    {Array.from({ length: 12 }, (_, idx) => {
                      const angle = ((idx * 30 - 90) * Math.PI) / 180;
                      const h12 = idx === 0 ? 12 : idx;
                      const h24 = idx === 0 ? 24 : idx + 12;
                      const xOuter = 120 + Math.cos(angle) * 98;
                      const yOuter = 120 + Math.sin(angle) * 98;
                      const xInner = 120 + Math.cos(angle) * 72;
                      const yInner = 120 + Math.sin(angle) * 72;
                      return (
                        <g key={idx}>
                          <text
                            x={xOuter}
                            y={yOuter}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize="11"
                            fontWeight="600"
                            fill={isDaytime ? '#2A85B5' : '#9AD3F0'}
                          >
                            {h24}
                          </text>
                          <text
                            x={xInner}
                            y={yInner}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize="13"
                            fontWeight="700"
                            fill={isDaytime ? '#1E3324' : '#FAF7F0'}
                          >
                            {h12}
                          </text>
                        </g>
                      );
                    })}

                    <circle
                      cx="120"
                      cy="120"
                      r="86"
                      fill="none"
                      stroke={isDaytime ? '#DDD5C5' : 'rgba(255,255,255,0.22)'}
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />

                    {/* 时针 */}
                    <g transform={`rotate(${hourAngle} 120 120)`}>
                      <line
                        x1="120"
                        y1="120"
                        x2="120"
                        y2="68"
                        stroke={isDaytime ? '#1E3324' : '#FAF7F0'}
                        strokeWidth="6"
                        strokeLinecap="round"
                      />
                    </g>

                    {/* 分针 */}
                    <g transform={`rotate(${minuteAngle} 120 120)`}>
                      <line
                        x1="120"
                        y1="120"
                        x2="120"
                        y2="46"
                        stroke={isDaytime ? '#D94F30' : '#F2B705'}
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                    </g>

                    <circle cx="120" cy="120" r="6" fill="#F2B705" stroke="#1E3324" strokeWidth="2" />
                  </svg>

                  <div
                    className={`absolute bottom-5 px-3 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1 ${
                      isDaytime
                        ? 'bg-paper-card/90 text-forest border border-rule'
                        : 'bg-[#172635] text-paper border border-white/15'
                    }`}
                  >
                    {isDaytime ? (
                      <>
                        <Sun className="w-3.5 h-3.5 text-sun" />
                        <span>白昼花园</span>
                      </>
                    ) : (
                      <>
                        <Moon className="w-3.5 h-3.5 text-ice" />
                        <span>夜间花园</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-5">
                <div>
                  <p className="text-xs font-medium text-ice-deep mb-1">
                    对应第六单元 · 年、月、日（24 时计时法）
                  </p>
                  <h3 className="font-atlas text-2xl font-bold text-forest">
                    普通计时法与 24 时计时法联动
                  </h3>
                  <p className="mt-2 text-sm text-forest-soft leading-relaxed">
                    内圈代表 1～12 时，外圈代表 13～24 时。拖动时间滑块即可同时对比两种计时法与经过时间。
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 tabular-nums">
                  <div className="rounded-xl bg-pea-soft/65 p-4 border border-pea/20">
                    <p className="text-xs text-pea-deep">24 时计时法</p>
                    <p className="mt-1 font-mono text-2xl font-bold text-forest">
                      {formatTwo(hour24)}:{formatTwo(minuteVal)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-sun-soft/65 p-4 border border-sun/30">
                    <p className="text-xs text-sun-deep">普通 12 时计时法</p>
                    <p className="mt-1 text-lg sm:text-xl font-bold text-forest">
                      {to12HourText(minutes)}
                    </p>
                  </div>
                </div>

                <label className="block">
                  <div className="flex items-center justify-between text-sm font-medium text-forest mb-1.5 tabular-nums">
                    <span>调整当前时刻</span>
                    <span className="font-mono text-ice-deep font-semibold">
                      {formatTwo(hour24)}:{formatTwo(minuteVal)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1435}
                    step={5}
                    value={minutes}
                    onChange={(e) => setMinutes(Number(e.target.value))}
                    className="w-full accent-[#2A85B5] cursor-pointer"
                  />
                </label>

                <div className="flex flex-wrap gap-2">
                  {QUICK_TIMES.map((q) => (
                    <button
                      key={q.label}
                      type="button"
                      onClick={() => {
                        playClick();
                        setMinutes(q.minutes);
                      }}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors tabular-nums ${
                        minutes === q.minutes
                          ? 'bg-ice text-white border-ice'
                          : 'bg-paper-card text-forest border-rule hover:border-ice'
                      }`}
                    >
                      {q.label}
                    </button>
                  ))}
                </div>

                <div className="rounded-xl bg-paper-deep/75 p-4 border border-rule space-y-2 text-xs sm:text-sm tabular-nums">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium text-forest">
                      经过时间测算（起点固定：{formatTwo(Math.floor(startMinutes / 60))}:
                      {formatTwo(startMinutes % 60)}）
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        setStartMinutes(minutes);
                      }}
                      className="text-xs font-semibold text-ice hover:underline"
                    >
                      将当前时刻设为起点
                    </button>
                  </div>
                  <p className="text-forest-soft">
                    从起点到当前时刻一共经过：
                    <strong className="font-mono text-forest ml-1">
                      {formatDuration(minutes - startMinutes)}
                    </strong>
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
