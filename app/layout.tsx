import type { Metadata } from 'next';
import { Noto_Serif_SC, Noto_Sans_SC, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const notoSerifSC = Noto_Serif_SC({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-serif-sc',
  display: 'swap',
});

const notoSansSC = Noto_Sans_SC({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-sans-sc',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-mono-num',
  display: 'swap',
});

export const metadata: Metadata = {
  title: '植物防线数学图鉴 · 三年级下册人教版科普海报',
  description:
    '融合植物大战僵尸主题与现代图鉴风的小学三年级下册（人教版）数学科普海报，覆盖全八单元知识点、交互数学工具与四级防线答题挑战。',
  openGraph: {
    title: '植物防线数学图鉴 · 三年级下册人教版科普海报',
    description:
      '融合植物大战僵尸主题与现代图鉴风的小学三年级下册（人教版）数学科普海报，覆盖全八单元知识点、交互数学工具与四级防线答题挑战。',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: '植物防线数学图鉴 · 三年级下册人教版科普海报',
    description:
      '融合植物大战僵尸主题与现代图鉴风的小学三年级下册（人教版）数学科普海报，覆盖全八单元知识点、交互数学工具与四级防线答题挑战。',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="zh-CN"
      className={`${notoSerifSC.variable} ${notoSansSC.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <body
        className="font-sans antialiased bg-paper text-forest selection:bg-sun/30 selection:text-forest"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
