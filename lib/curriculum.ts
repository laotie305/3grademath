export type DomainCategory = 'all' | 'geometry' | 'number' | 'time_stats' | 'logic';

export interface KnowledgeUnit {
  id: number;
  code: string;
  title: string;
  subtitle: string;
  category: Exclude<DomainCategory, 'all'>;
  categoryLabel: string;
  plantName: string;
  plantRole: string;
  plantImage: string;
  accent: 'sun' | 'pea' | 'ice' | 'ember';
  summary: string;
  keyPoints: string[];
  formulas: { label: string; expression: string }[];
  mnemonic: string;
  example: {
    question: string;
    steps: string[];
    answer: string;
  };
  pitfall: string;
  linkedTool?: 'compass' | 'area' | 'clock';
}

export const CATEGORY_TABS: { id: DomainCategory; label: string }[] = [
  { id: 'all', label: '全部单元' },
  { id: 'geometry', label: '空间与几何' },
  { id: 'number', label: '数与代数' },
  { id: 'time_stats', label: '统计与时间' },
  { id: 'logic', label: '逻辑与搭配' },
];

export const KNOWLEDGE_UNITS: KnowledgeUnit[] = [
  {
    id: 1,
    code: '01',
    title: '位置与方向（一）',
    subtitle: '花园地图上的八个方位坐标',
    category: 'geometry',
    categoryLabel: '空间与几何',
    plantName: '向日葵侦察员',
    plantRole: '辨认东、南、西、北',
    plantImage: '/images/plant_sunflower.jpg',
    accent: 'sun',
    summary:
      '认识东、南、西、北和东北、东南、西北、西南八个方向，能根据地图准确描述物体的相对位置与行走路线。',
    keyPoints: [
      '东与西相对，南与北相对；东北与西南相对，东南与西北相对。',
      '地图通常按照“上北、下南、左西、右东”的原则绘制。',
      '描述路线时说清三要素：从哪里出发、向什么方向走、经过哪里到达目的地。',
    ],
    formulas: [
      { label: '顺时针顺序', expression: '东 → 东南 → 南 → 西南 → 西 → 西北 → 北 → 东北' },
      { label: '生活辨方向', expression: '早面向东，左北右南；晚面向西，左南右北' },
    ],
    mnemonic: '上北下南左西右东，相对方向两两成对；东南西北顺时针转，斜角方向合起来读。',
    example: {
      question: '向日葵在喷泉的东北方向，那么喷泉在向日葵的哪个方向？',
      steps: [
        '找到观测点：第一次观测点是“喷泉”，第二次观测点变成了“向日葵”。',
        '观测点互换时，方向刚好变成相对方向。',
        '“东北”的相对方向是“西南”。',
      ],
      answer: '西南方向',
    },
    pitfall: '不要混淆观测点。“甲在乙的东面”反过来是“乙在甲的西面”，左右一定要随朝向切换。',
    linkedTool: 'compass',
  },
  {
    id: 2,
    code: '02',
    title: '除数是一位数的除法',
    subtitle: '豌豆分队精准整除与验算',
    category: 'number',
    categoryLabel: '数与代数',
    plantName: '豌豆神射手',
    plantRole: '拆分口算与竖式笔算',
    plantImage: '/images/plant_peashooter.jpg',
    accent: 'pea',
    summary:
      '掌握整十、整百数除以一位数的口算与三位数除以一位数的笔算竖式，特别掌握“商中间或末尾有 0”与验算方法。',
    keyPoints: [
      '0 除以任何不是 0 的数都得 0（0 不能作除数）。',
      '笔算时从最高位除起，除到哪一位就把商写在那一位上面。',
      '每次除得的余数必须比除数小；不够商 1 时要商 0 占位。',
    ],
    formulas: [
      { label: '无余数验算', expression: '商 × 除数 = 被除数' },
      { label: '有余数验算', expression: '商 × 除数 + 余数 = 被除数' },
    ],
    mnemonic: '高位除起依次落，不够商一零占位；余数总比除数小，乘加验算防出错。',
    example: {
      question: '把 428 颗豌豆平均分装进 4 个能量罐，每罐装多少颗？',
      steps: [
        '百位：4 ÷ 4 = 1，写在百位上。',
        '十位：2 ÷ 4 不够商 1，必须在十位写 0 占位。',
        '合起来算个位：28 ÷ 4 = 7，写在个位上。',
      ],
      answer: '107 颗（验算：107 × 4 = 428）',
    },
    pitfall: '最高位整除后，下一位不够除时最容易漏写中间的 0，例如把 428 ÷ 4 误算成 17。',
  },
  {
    id: 3,
    code: '03',
    title: '复式统计表',
    subtitle: '把分散情报合在一张表格里',
    category: 'time_stats',
    categoryLabel: '统计与时间',
    plantName: '图鉴记录官',
    plantRole: '合并分析双项数据',
    plantImage: '/images/plant_sunflower.jpg',
    accent: 'sun',
    summary:
      '学会把两个或更多有联系的单式统计表合并为复式统计表，能看懂表头分类，快速比较两组数据的总数与差异。',
    keyPoints: [
      '复式统计表由表题、表头（斜线分开横栏、竖栏和项目）和数据栏组成。',
      '把单式表合成为复式表后，不用来回翻看就能横向、纵向同时比较。',
      '分析数据时可以先算合计，再找最大值、最小值和相差多少。',
    ],
    formulas: [
      { label: '横向合计', expression: '男同学人数 + 女同学人数 = 该项目总人数' },
      { label: '差值比较', expression: '较大数 - 较小数 = 相差数量' },
    ],
    mnemonic: '看表先看表头题，横竖交叉找数据；合计相加仔细核，对比大小一眼清。',
    example: {
      question: '男生喜欢向日葵 12 人、豌豆 8 人；女生喜欢向日葵 15 人、豌豆 6 人。哪个植物更受欢迎？多多少人？',
      steps: [
        '喜欢向日葵的总人数：12 + 15 = 27（人）。',
        '喜欢豌豆的总人数：8 + 6 = 14（人）。',
        '比较并求差：27 - 14 = 13（人）。',
      ],
      answer: '向日葵更受欢迎，多 13 人',
    },
    pitfall: '读表时切忌看串行或看串列，答题前先用手指顺着“项目行”和“类别列”找到交叉格。',
  },
  {
    id: 4,
    code: '04',
    title: '两位数乘两位数',
    subtitle: '双倍火力齐射与数位对齐',
    category: 'number',
    categoryLabel: '数与代数',
    plantName: '双发小卫士',
    plantRole: '口算添零与笔算竖式',
    plantImage: '/images/plant_peashooter.jpg',
    accent: 'pea',
    summary:
      '理解两位数乘两位数的算理，能熟练口算整十数乘法，规范书写笔算竖式并运用估算解决实际采购问题。',
    keyPoints: [
      '口算整十数相乘：先把 0 前面的数相乘，再看因数末尾共有几个 0，就在积末尾添几个 0。',
      '笔算分三步：个位乘、十位乘、两次积相加。',
      '估算时把因数看成接近的整十数，注意题目问的是“够不够”时要判断估大还是估小。',
    ],
    formulas: [
      { label: '积的位数', expression: '两位数 × 两位数，积可能是三位数，也可能是四位数' },
      { label: '竖式拆解', expression: '23 × 12 = 23 × 2 + 23 × 10 = 46 + 230 = 276' },
    ],
    mnemonic: '个位乘完对个位，十位乘完对十位；两次结果加起来，末尾补零莫忘记。',
    example: {
      question: '花园有 14 排花盆，每排摆 23 盆，一共摆了多少盆花？',
      steps: [
        '先算 4 排：23 × 4 = 92（末位与个位对齐）。',
        '再算 10 排：23 × 10 = 230（23 的 3 与十位对齐）。',
        '相加得总数：92 + 230 = 322（盆）。',
      ],
      answer: '322 盆',
    },
    pitfall: '用第二个因数的十位去乘时，得到的是“几个十”，一定要与十位对齐，不能错写成与个位对齐。',
  },
  {
    id: 5,
    code: '05',
    title: '面积',
    subtitle: '草坪网格测量与单位进率',
    category: 'geometry',
    categoryLabel: '空间与几何',
    plantName: '坚果测量师',
    plantRole: '长方形与正方形面积',
    plantImage: '/images/plant_ultimate.jpg',
    accent: 'ice',
    summary:
      '理解物体表面或封闭图形的大小就是面积，掌握平方厘米、平方分米、平方米三大常用单位及每相邻单位进率 100。',
    keyPoints: [
      '常用面积单位：平方厘米（cm²）、平方分米（dm²）、平方米（m²）。',
      '面积表示面的大小，周长表示一圈边线的总长度，两者单位和含义都不同。',
      '铺地砖问题要先把客厅面积和地砖面积统一成相同单位后再相除。',
    ],
    formulas: [
      { label: '长方形面积', expression: '长方形面积 = 长 × 宽' },
      { label: '正方形面积', expression: '正方形面积 = 边长 × 边长' },
      { label: '单位进率', expression: '1 平方米 = 100 平方分米 · 1 平方分米 = 100 平方厘米' },
    ],
    mnemonic: '面积看大小，周长看一圈；长乘宽求方，边长乘边长；相邻进率整一百。',
    example: {
      question: '一块长 8 米、宽 6 米的草坪，要铺边长 2 分米的方形草垫，一共需要多少块？',
      steps: [
        '先算草坪面积：8 × 6 = 48（平方米）。',
        '统一单位：48 平方米 = 4800 平方分米。',
        '算每块草垫面积：2 × 2 = 4（平方分米），再求块数：4800 ÷ 4 = 1200（块）。',
      ],
      answer: '1200 块',
    },
    pitfall: '面积相邻单位进率是 100 而不是 10！另外，做铺砖题千万不能忘记先把“米”和“分米”统一。',
    linkedTool: 'area',
  },
  {
    id: 6,
    code: '06',
    title: '年、月、日',
    subtitle: '掌握昼夜轮换与四季日历',
    category: 'time_stats',
    categoryLabel: '统计与时间',
    plantName: '寒冰报时员',
    plantRole: '平闰年与 24 时计时法',
    plantImage: '/images/plant_iceshooter.jpg',
    accent: 'ice',
    summary:
      '认识大月、小月和特殊二月，学会判断平年与闰年，熟练互换普通 12 时计时法与 24 时计时法，并能计算经过时间。',
    keyPoints: [
      '一年 12 个月：大月（31 天）有一、三、五、七、八、十、十二月；小月（30 天）有四、六、九、十一月。',
      '平年 2 月有 28 天（全年 365 天），闰年 2 月有 29 天（全年 366 天）。',
      '普通年份除以 4 无余数是闰年；整百年份要除以 400 无余数才是闰年。',
    ],
    formulas: [
      { label: '计时法转换', expression: '下午时刻 + 12 时 = 24 时计时法时刻' },
      { label: '经过时间', expression: '结束时刻 - 开始时刻 = 经过时间' },
    ],
    mnemonic: '一三五七八十腊，三十一天永不差；四六九冬三十整，平年二月二十八。',
    example: {
      question: '花园阳光收集从上午 9:30 开始，到下午 2:10 结束，一共收集了多长时间？',
      steps: [
        '统一为 24 时计时法：下午 2:10 就是 14:10。',
        '分段计算：从 9:30 到 14:00 是 4 小时 30 分钟。',
        '再加上 10 分钟，合计 4 小时 40 分钟。',
      ],
      answer: '4 小时 40 分钟',
    },
    pitfall: '“1900 年”虽然是 4 的倍数，但它是整百年份，不能被 400 整除，所以 1900 年是平年不是闰年！',
    linkedTool: 'clock',
  },
  {
    id: 7,
    code: '07',
    title: '小数的初步认识',
    subtitle: '小数点对齐的精确计量',
    category: 'number',
    categoryLabel: '数与代数',
    plantName: '阳光天平手',
    plantRole: '读写小数与比较加减',
    plantImage: '/images/plant_sunflower.jpg',
    accent: 'sun',
    summary:
      '结合“元、角、分”和“米、分米、厘米”理解一位小数的含义，掌握小数大小比较方法与竖式加减时小数点对齐的铁律。',
    keyPoints: [
      '小数点左边是整数部分，按整数读法读；小数点右边依次读出每个数字。',
      '比较小数大小：先比整数部分，再比十分位、百分位，不要看数位长短。',
      '计算小数加减法时，必须把小数点对齐（也就是相同数位对齐）。',
    ],
    formulas: [
      { label: '单位意义', expression: '1 分米 = 0.1 米 · 1 角 = 0.1 元' },
      { label: '进位加法', expression: '2.6 + 1.8 = 4.4（十分位满十向个位进一）' },
    ],
    mnemonic: '小数加减别慌张，小数点儿站一行；从右到左依次算，满十进一退十忙。',
    example: {
      question: '一把小铲子 6.2 元，一包向日葵种子 3.8 元，买这两样一共要花多少钱？差多少钱？',
      steps: [
        '小数点对齐相加：6.2 + 3.8 = 10.0，也就是 10 元。',
        '小数点对齐相减：6.2 - 3.8 = 2.4（元）。',
        '检查小数点位置是否与竖式上下对齐。',
      ],
      answer: '一共 10 元，相差 2.4 元',
    },
    pitfall: '比较时切记 1.9 和 1.25 谁大——比十分位 9 大于 2，所以 1.9 > 1.25，不是数字多就越大。',
  },
  {
    id: 8,
    code: '08',
    title: '数学广角——搭配（二）',
    subtitle: '有序思考做到不重复、不遗漏',
    category: 'logic',
    categoryLabel: '逻辑与搭配',
    plantName: '战术排阵师',
    plantRole: '有序排列与连线组合',
    plantImage: '/images/plant_ultimate.jpg',
    accent: 'ember',
    summary:
      '学习用固定法、连线法和乘法计数法解决组数、穿衣搭配、路线选择和比赛场次等问题，培养严谨的有序思维。',
    keyPoints: [
      '解决搭配问题最关键的六字口诀：有序、不重、不漏。',
      '排顺序（如组成不同两位数）时，先固定十位，再把其他数字依次放在个位；注意 0 不能放首位。',
      '选组合（如两人握手、球队单循环赛）与顺序无关，通常用加法递减计数。',
    ],
    formulas: [
      { label: '分步乘法', expression: '上装件数 × 下装件数 = 搭配总种数' },
      { label: '单循环赛', expression: '4 支球队每两队赛一场：3 + 2 + 1 = 6（场）' },
    ],
    mnemonic: '排列顺序先固定，首位莫让零占位；搭配选衣用乘法，两两握手连线画。',
    example: {
      question: '用数字 0、2、5、8 可以组成多少个没有重复数字的两位数？',
      steps: [
        '0 不能写在十位上，所以十位只能选 2、5、8，共 3 种选法。',
        '确定十位后，剩下的 3 个数字（含 0）都能写在个位，也有 3 种选法。',
        '总数：3 × 3 = 9（个）。',
      ],
      answer: '9 个（20、25、28、50、52、58、80、82、85）',
    },
    pitfall: '组数题里出现数字“0”时，一定要排除 0 在最高位的情况；另外区分“排列”和“组合”是否计入顺序。',
  },
];
