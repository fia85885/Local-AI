'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion } from 'framer-motion'
import { Cpu, MemoryStick, Gauge, HardDrive, Zap, Clock, Activity } from 'lucide-react'
import { cn } from '@/lib/utils'
import { MiniAreaChart, TokensBarChart } from './dashboard-charts'

interface StatCard {
  label: string
  value: number
  unit: string
  icon: any
  color: string
  max: number
}

function generateMockData(count: number, min: number, max: number) {
  const data: { time: string; value: number }[] = []
  for (let i = 0; i < count; i++) {
    data.push({
      time: `${i}s`,
      value: Math.round(min + Math.random() * (max - min)),
    })
  }
  return data
}

function AnimatedCounter({ value, suffix }: { value: number; suffix: string }) {
  const [displayValue, setDisplayValue] = useState(0)
  const prevValue = useRef(0)

  useEffect(() => {
    const start = prevValue.current
    const end = value ?? 0
    const diff = end - start
    const duration = 500
    const startTime = performance.now()

    const animate = (time: number) => {
      const elapsed = time - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplayValue(Math.round(start + diff * eased))
      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }

    requestAnimationFrame(animate)
    prevValue.current = end
  }, [value])

  return <span>{displayValue}{suffix}</span>
}

export function DashboardView() {
  const [stats, setStats] = useState<StatCard[]>([
    { label: 'CPU Usage', value: 42, unit: '%', icon: Cpu, color: '#60B5FF', max: 100 },
    { label: 'RAM Usage', value: 65, unit: '%', icon: MemoryStick, color: '#FF9149', max: 100 },
    { label: 'GPU Usage', value: 78, unit: '%', icon: Gauge, color: '#80D8C3', max: 100 },
    { label: 'VRAM Usage', value: 54, unit: '%', icon: HardDrive, color: '#A19AD3', max: 100 },
  ])

  const [cpuHistory, setCpuHistory] = useState(() => generateMockData(20, 30, 60))
  const [ramHistory, setRamHistory] = useState(() => generateMockData(20, 50, 80))
  const [gpuHistory, setGpuHistory] = useState(() => generateMockData(20, 60, 90))
  const [vramHistory, setVramHistory] = useState(() => generateMockData(20, 40, 70))
  const [tokensData, setTokensData] = useState(() => generateMockData(12, 10, 60))
  const [latencyData, setLatencyData] = useState(() => generateMockData(20, 20, 100))
  const [tokensPerSec, setTokensPerSec] = useState(34.2)
  const [avgLatency, setAvgLatency] = useState(42)

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setStats((prev: StatCard[]) => (
        (prev ?? []).map((s: StatCard) => ({
          ...(s ?? {}),
          value: Math.min(
            s?.max ?? 100,
            Math.max(5, (s?.value ?? 50) + Math.round((Math.random() - 0.5) * 8))
          ),
        }))
      ))

      const addPoint = (prev: any[], min: number, max: number) => {
        const arr = [...(prev ?? [])]
        arr.push({ time: `${arr.length}s`, value: Math.round(min + Math.random() * (max - min)) })
        if (arr.length > 30) arr.shift()
        return arr
      }

      setCpuHistory((p: any[]) => addPoint(p, 30, 60))
      setRamHistory((p: any[]) => addPoint(p, 50, 80))
      setGpuHistory((p: any[]) => addPoint(p, 60, 90))
      setVramHistory((p: any[]) => addPoint(p, 40, 70))
      setTokensPerSec(Math.round((30 + Math.random() * 15) * 10) / 10)
      setAvgLatency(Math.round(30 + Math.random() * 30))
    }, 2000)

    return () => clearInterval(interval)
  }, [])

  const histories = [cpuHistory, ramHistory, gpuHistory, vramHistory]

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">System performance monitoring (simulated)</p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-4 gap-3">
          {(stats ?? []).map((stat: StatCard, i: number) => (
            <motion.div
              key={stat?.label ?? i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-card border border-border/30 rounded-xl p-4 relative overflow-hidden"
            >
              <div className="flex items-center gap-2 mb-2">
                <stat.icon className="w-4 h-4" style={{ color: stat?.color ?? '#60B5FF' }} />
                <span className="text-xs text-muted-foreground">{stat?.label}</span>
              </div>
              <div className="text-2xl font-bold font-mono tracking-tight">
                <AnimatedCounter value={stat?.value ?? 0} suffix={stat?.unit ?? ''} />
              </div>
              {/* Progress bar */}
              <div className="h-1 bg-secondary rounded-full mt-3">
                <motion.div
                  animate={{ width: `${stat?.value ?? 0}%` }}
                  transition={{ duration: 0.5 }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: stat?.color ?? '#60B5FF' }}
                />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-2 gap-3">
          {(stats ?? []).map((stat: StatCard, i: number) => (
            <motion.div
              key={`chart-${stat?.label ?? i}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.05 }}
              className="bg-card border border-border/30 rounded-xl p-4"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium">{stat?.label} History</span>
                <span className="text-xs text-muted-foreground font-mono">
                  {stat?.value ?? 0}{stat?.unit ?? ''}
                </span>
              </div>
              <div className="h-32">
                <MiniAreaChart data={histories?.[i] ?? []} color={stat?.color ?? '#60B5FF'} />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Bottom row */}
        <div className="grid grid-cols-3 gap-3">
          {/* Tokens/sec */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-card border border-border/30 rounded-xl p-4"
          >
            <div className="flex items-center gap-2 mb-1">
              <Zap className="w-4 h-4 text-amber-500" />
              <span className="text-xs font-medium">Tokens/sec</span>
            </div>
            <div className="text-3xl font-bold font-mono tracking-tight">
              <AnimatedCounter value={Math.round(tokensPerSec ?? 0)} suffix="" />
              <span className="text-sm font-normal text-muted-foreground">.{Math.round(((tokensPerSec ?? 0) % 1) * 10)}</span>
            </div>
            <p className="text-[10px] text-muted-foreground/50 mt-1">Average inference speed</p>
          </motion.div>

          {/* Avg latency */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="bg-card border border-border/30 rounded-xl p-4"
          >
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-4 h-4 text-sky-500" />
              <span className="text-xs font-medium">Avg Latency</span>
            </div>
            <div className="text-3xl font-bold font-mono tracking-tight">
              <AnimatedCounter value={avgLatency ?? 0} suffix="ms" />
            </div>
            <p className="text-[10px] text-muted-foreground/50 mt-1">Time to first token</p>
          </motion.div>

          {/* Activity */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-card border border-border/30 rounded-xl p-4"
          >
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4 text-emerald-500" />
              <span className="text-xs font-medium">Token Output</span>
            </div>
            <div className="h-20">
              <TokensBarChart data={tokensData ?? []} />
            </div>
          </motion.div>
        </div>

        {/* Latency chart */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
          className="bg-card border border-border/30 rounded-xl p-4"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium">Inference Latency (ms)</span>
            <span className="text-xs text-muted-foreground font-mono">{avgLatency ?? 0}ms avg</span>
          </div>
          <div className="h-40">
            <MiniAreaChart data={latencyData ?? []} color="#FF9898" />
          </div>
        </motion.div>
      </div>
    </div>
  )
}
