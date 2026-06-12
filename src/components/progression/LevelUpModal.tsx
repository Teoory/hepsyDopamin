import React, { useEffect, useState } from 'react'
import { useLevelStore } from '@/stores/levelStore'
import { Sparkles, Gift, Trophy, ArrowRight, Star } from 'lucide-react'

const customStyles = `
@keyframes levelup-float {
  0% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
  100% { transform: translateY(0px); }
}
@keyframes levelup-glow {
  0%, 100% { filter: drop-shadow(0 0 15px rgba(249, 115, 22, 0.6)); }
  50% { filter: drop-shadow(0 0 30px rgba(249, 115, 22, 0.9)); }
}
@keyframes levelup-particle {
  0% { transform: translateY(100px) scale(0); opacity: 0; }
  15% { opacity: 1; }
  90% { opacity: 1; }
  100% { transform: translateY(-250px) translateX(var(--x-offset, 0px)) scale(var(--end-scale, 1.2)) rotate(var(--rot, 0deg)); opacity: 0; }
}
@keyframes levelup-shimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(200%); }
}
.animate-levelup-float {
  animation: levelup-float 3s ease-in-out infinite;
}
.animate-levelup-glow {
  animation: levelup-glow 2s ease-in-out infinite;
}
.levelup-particle-item {
  animation: levelup-particle var(--dur, 2.5s) cubic-bezier(0.25, 0.46, 0.45, 0.94) infinite;
}
.animate-shimmer {
  animation: levelup-shimmer 1.5s infinite;
}
`

interface SparkleParticle {
  id: number
  emoji: string
  x: number
  delay: number
  duration: number
  scale: number
  endScale: number
  angle: number
}

export function LevelUpModal() {
  const lastLevelUpReward = useLevelStore((s) => s.lastLevelUpReward)
  const clearLevelUpReward = useLevelStore((s) => s.clearLevelUpReward)
  const [particles, setParticles] = useState<SparkleParticle[]>([])

  useEffect(() => {
    if (lastLevelUpReward) {
      const emojis = ['🎉', '✨', '🏆', '🎁', '⭐', '🎈', '🔥', '👑', '💫', '🥇']
      const items = Array.from({ length: 28 }).map((_, i) => ({
        id: i,
        emoji: emojis[i % emojis.length],
        x: (Math.random() - 0.5) * 360,
        delay: Math.random() * 2000,
        duration: 2000 + Math.random() * 1500,
        scale: 0.7 + Math.random() * 0.6,
        endScale: 1.0 + Math.random() * 0.8,
        angle: (Math.random() - 0.5) * 180,
      }))
      setParticles(items)
    } else {
      setParticles([])
    }
  }, [lastLevelUpReward])

  if (!lastLevelUpReward) return null

  const { oldLevel, newLevel } = lastLevelUpReward
  const boxCount = newLevel - oldLevel > 0 ? newLevel - oldLevel : 1

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md transition-all duration-300">
      <style dangerouslySetInnerHTML={{ __html: customStyles }} />
      
      {/* Premium Floating Sparkles/Particles Overlay */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
        {particles.map((p) => (
          <div
            key={p.id}
            className="absolute levelup-particle-item text-2xl select-none"
            style={{
              '--x-offset': `${p.x}px`,
              '--rot': `${p.angle}deg`,
              '--dur': `${p.duration}ms`,
              '--end-scale': p.endScale,
              left: `calc(50% + ${p.x * 0.8}px)`,
              bottom: '20%',
              animationDelay: `${p.delay}ms`,
              transform: `scale(${p.scale})`,
            } as React.CSSProperties}
          >
            {p.emoji}
          </div>
        ))}
      </div>

      {/* Main Modal Card */}
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-amber-500/40 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 p-8 shadow-[0_0_60px_rgba(249,115,22,0.4)] text-center text-white select-none animate-in fade-in zoom-in-95 duration-500">
        
        {/* Decorative Ambient Light Glows */}
        <div className="absolute -top-40 -left-40 h-80 w-80 rounded-full bg-brand-500/20 blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-40 -right-40 h-80 w-80 rounded-full bg-amber-500/20 blur-[100px] pointer-events-none" />

        {/* Top edge gradient highlight */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />

        {/* Star & Trophy Container */}
        <div className="relative flex justify-center mb-6">
          {/* Pulsing Backlight */}
          <div className="absolute h-28 w-28 rounded-full bg-brand-500/20 dark:bg-brand-500/30 blur-2xl animate-pulse" />
          
          <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 via-amber-500 to-yellow-400 text-white shadow-xl shadow-brand-500/30 animate-levelup-float animate-levelup-glow">
            <Trophy className="h-12 w-12 animate-bounce" />
            <Star className="absolute -top-3 -right-3 h-8 w-8 text-yellow-300 fill-yellow-300 animate-spin duration-[6000ms]" />
            <Sparkles className="absolute -bottom-2 -left-3 h-6 w-6 text-brand-200 animate-pulse" />
          </div>
        </div>

        {/* Heading Section */}
        <div className="relative z-10 space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/15 px-3 py-1 text-xs font-semibold tracking-wider text-brand-400 uppercase">
            <Sparkles className="h-3 w-3 animate-spin duration-3000" /> Tebrikler!
          </span>
          <h2 className="text-3xl font-black tracking-wider bg-gradient-to-r from-brand-400 via-amber-300 to-yellow-300 bg-clip-text text-transparent drop-shadow-md">
            SEVİYE ATLADIN!
          </h2>
          <p className="text-slate-400 text-sm font-medium">
            Yeni Seviye: <span className="text-yellow-400 font-extrabold text-lg">{newLevel}</span>
            <span className="text-xs text-slate-500 ml-2">
              (Seviye {oldLevel} geride kaldı)
            </span>
          </p>
        </div>

        {/* Divider */}
        <div className="my-6 h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent" />

        {/* Reward card box */}
        <div className="relative z-10 rounded-xl bg-slate-950/60 border border-slate-800/80 p-5 space-y-4 shadow-inner">
          <div className="flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-brand-500 to-amber-500 text-white shadow-lg shadow-brand-500/10">
              <Gift className="h-8 w-8 animate-bounce" />
            </div>
          </div>
          
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-widest text-purple-400">
              Kazanılan Ödül
            </p>
            <p className="text-sm text-slate-200 px-1 leading-relaxed">
              Seviye atladığın için <strong className="text-yellow-400 font-bold">{boxCount} Adet Ücretsiz Basic Loot Box</strong> kazandın!
            </p>
          </div>
        </div>

        {/* CTA Button */}
        <button
          onClick={clearLevelUpReward}
          className="mt-6 w-full group relative flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-brand-500 via-brand-600 to-amber-500 py-4 font-bold text-white shadow-xl shadow-brand-500/25 transition-all hover:brightness-110 active:scale-98"
        >
          {/* Shimmering highlights */}
          <div className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-full group-hover:animate-shimmer" />
          
          Harika! Ödülü Al
          <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
        </button>

      </div>
    </div>
  )
}
