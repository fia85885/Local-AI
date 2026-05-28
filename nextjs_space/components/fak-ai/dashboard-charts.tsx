'use client'

import dynamic from 'next/dynamic'

const MiniAreaChartInner = dynamic(
  () => import('./dashboard-charts-inner').then((mod) => ({ default: mod.MiniAreaChartInner })),
  { ssr: false, loading: () => <div className="w-full h-full bg-muted/20 animate-pulse rounded-lg" /> }
)

const TokensBarChartInner = dynamic(
  () => import('./dashboard-charts-inner').then((mod) => ({ default: mod.TokensBarChartInner })),
  { ssr: false, loading: () => <div className="w-full h-full bg-muted/20 animate-pulse rounded-lg" /> }
)

interface ChartData {
  time: string
  value: number
}

export function MiniAreaChart({ data, color, dataKey = 'value' }: { data: ChartData[]; color: string; dataKey?: string }) {
  return <MiniAreaChartInner data={data} color={color} dataKey={dataKey} />
}

export function TokensBarChart({ data }: { data: ChartData[] }) {
  return <TokensBarChartInner data={data} />
}
