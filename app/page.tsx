'use client'

import { useState, useEffect, useCallback, useRef } from 'react'

type TimerMode = 'work' | 'break' | 'longBreak'

const TIMER_SETTINGS = {
  work: 25 * 60,
  break: 5 * 60,
  longBreak: 15 * 60,
}

export default function PomodoroTimer() {
  const [mode, setMode] = useState<TimerMode>('work')
  const [timeLeft, setTimeLeft] = useState(TIMER_SETTINGS.work)
  const [isRunning, setIsRunning] = useState(false)
  const [sessions, setSessions] = useState(0)
  const audioContextRef = useRef<AudioContext | null>(null)

  const playSound = useCallback(() => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
      }
      const ctx = audioContextRef.current

      const playTone = (freq: number, startTime: number, duration: number) => {
        const oscillator = ctx.createOscillator()
        const gainNode = ctx.createGain()

        oscillator.connect(gainNode)
        gainNode.connect(ctx.destination)

        oscillator.frequency.setValueAtTime(freq, startTime)
        oscillator.type = 'sine'

        gainNode.gain.setValueAtTime(0, startTime)
        gainNode.gain.linearRampToValueAtTime(0.3, startTime + 0.05)
        gainNode.gain.linearRampToValueAtTime(0, startTime + duration)

        oscillator.start(startTime)
        oscillator.stop(startTime + duration)
      }

      const now = ctx.currentTime
      playTone(880, now, 0.2)
      playTone(1100, now + 0.25, 0.2)
      playTone(880, now + 0.5, 0.2)
      playTone(1320, now + 0.75, 0.4)
    } catch {
      console.log('Audio not supported')
    }
  }, [])

  const handleTimerComplete = useCallback(() => {
    playSound()
    setIsRunning(false)

    if (mode === 'work') {
      const newSessions = sessions + 1
      setSessions(newSessions)
      if (newSessions % 4 === 0) {
        setMode('longBreak')
        setTimeLeft(TIMER_SETTINGS.longBreak)
      } else {
        setMode('break')
        setTimeLeft(TIMER_SETTINGS.break)
      }
    } else {
      setMode('work')
      setTimeLeft(TIMER_SETTINGS.work)
    }
  }, [mode, sessions, playSound])

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1)
      }, 1000)
    } else if (timeLeft === 0) {
      handleTimerComplete()
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isRunning, timeLeft, handleTimerComplete])

  const toggleTimer = () => {
    setIsRunning(!isRunning)
  }

  const resetTimer = () => {
    setIsRunning(false)
    setTimeLeft(TIMER_SETTINGS[mode])
  }

  const switchMode = (newMode: TimerMode) => {
    setIsRunning(false)
    setMode(newMode)
    setTimeLeft(TIMER_SETTINGS[newMode])
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const progress = ((TIMER_SETTINGS[mode] - timeLeft) / TIMER_SETTINGS[mode]) * 100
  const circumference = 2 * Math.PI * 140
  const strokeDashoffset = circumference - (progress / 100) * circumference

  const isWorkMode = mode === 'work'
  const primaryColor = isWorkMode ? '#05d9e8' : '#ff2a6d'

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 relative overflow-hidden scanlines">
      {/* Background grid */}
      <div className="absolute inset-0 opacity-20">
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `
              linear-gradient(rgba(5, 217, 232, 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(5, 217, 232, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px',
          }}
        />
      </div>

      {/* Glowing orbs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-cyber-cyan/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-cyber-pink/10 rounded-full blur-3xl animate-pulse" />

      {/* Title */}
      <h1 className="text-4xl md:text-6xl font-bold mb-8 text-center tracking-wider relative z-10">
        <span className="glitch-text text-transparent bg-clip-text bg-gradient-to-r from-cyber-cyan via-cyber-purple to-cyber-pink">
          POMODORO
        </span>
        <span className="block text-lg md:text-xl mt-2 text-cyber-cyan/70 tracking-[0.5em]">
          TIMER v2.0
        </span>
      </h1>

      {/* Mode selector */}
      <div className="flex gap-2 md:gap-4 mb-8 relative z-10">
        {(['work', 'break', 'longBreak'] as TimerMode[]).map((m) => (
          <button
            key={m}
            onClick={() => switchMode(m)}
            className={`px-3 py-2 md:px-6 md:py-3 text-xs md:text-sm uppercase tracking-wider transition-all duration-300 cyber-button ${
              mode === m
                ? 'bg-gradient-to-r from-cyber-cyan to-cyber-purple text-black font-bold'
                : 'bg-transparent border border-cyber-cyan/50 text-cyber-cyan hover:border-cyber-cyan hover:bg-cyber-cyan/10'
            }`}
          >
            {m === 'work' ? 'WORK' : m === 'break' ? 'BREAK' : 'LONG BREAK'}
          </button>
        ))}
      </div>

      {/* Timer circle */}
      <div className="relative w-72 h-72 md:w-96 md:h-96 mb-8 z-10">
        {/* Outer glow ring */}
        <div
          className={`absolute inset-0 rounded-full ${isWorkMode ? 'timer-ring' : 'timer-ring-break'}`}
          style={{
            background: `conic-gradient(from 0deg, ${primaryColor}33, transparent)`,
          }}
        />

        {/* SVG Progress Ring */}
        <svg className="absolute inset-0 w-full h-full -rotate-90">
          {/* Background circle */}
          <circle
            cx="50%"
            cy="50%"
            r="140"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="8"
          />
          {/* Progress circle */}
          <circle
            cx="50%"
            cy="50%"
            r="140"
            fill="none"
            stroke={primaryColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000 ease-linear"
            style={{
              filter: `drop-shadow(0 0 10px ${primaryColor})`,
            }}
          />
        </svg>

        {/* Timer display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div
            className={`text-5xl md:text-7xl font-bold tracking-wider ${
              isRunning ? 'animate-flicker' : ''
            }`}
            style={{
              color: primaryColor,
              textShadow: `0 0 20px ${primaryColor}, 0 0 40px ${primaryColor}`,
            }}
          >
            {formatTime(timeLeft)}
          </div>
          <div className="text-sm md:text-lg text-gray-400 mt-2 uppercase tracking-widest">
            {mode === 'work' ? 'FOCUS MODE' : mode === 'break' ? 'REST MODE' : 'RECHARGE'}
          </div>
        </div>
      </div>

      {/* Control buttons */}
      <div className="flex gap-4 mb-8 relative z-10">
        <button
          onClick={toggleTimer}
          className={`px-8 py-4 text-lg uppercase tracking-wider font-bold transition-all duration-300 cyber-button ${
            isRunning
              ? 'bg-cyber-pink text-white neon-border-pink'
              : 'bg-cyber-cyan text-black neon-border'
          }`}
          style={{
            clipPath: 'polygon(10% 0%, 100% 0%, 90% 100%, 0% 100%)',
          }}
        >
          {isRunning ? 'PAUSE' : 'START'}
        </button>
        <button
          onClick={resetTimer}
          className="px-8 py-4 text-lg uppercase tracking-wider font-bold bg-transparent border-2 border-gray-600 text-gray-400 hover:border-cyber-pink hover:text-cyber-pink transition-all duration-300"
          style={{
            clipPath: 'polygon(10% 0%, 100% 0%, 90% 100%, 0% 100%)',
          }}
        >
          RESET
        </button>
      </div>

      {/* Session counter */}
      <div className="flex gap-2 relative z-10">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className={`w-4 h-4 md:w-6 md:h-6 transition-all duration-300 ${
              i < sessions % 4
                ? 'bg-cyber-cyan shadow-[0_0_10px_#05d9e8]'
                : 'bg-gray-700 border border-gray-600'
            }`}
            style={{
              clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
            }}
          />
        ))}
      </div>
      <p className="text-gray-500 text-sm mt-2 relative z-10">
        SESSIONS: <span className="text-cyber-cyan">{sessions}</span>
      </p>

      {/* Decorative elements */}
      <div className="absolute bottom-4 left-4 text-xs text-gray-600 font-mono">
        SYS://POMODORO_PROTOCOL
      </div>
      <div className="absolute bottom-4 right-4 text-xs text-gray-600 font-mono">
        v2.077.{new Date().getFullYear()}
      </div>
    </div>
  )
}
