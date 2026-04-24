'use client'
import { gateSteps } from '@/lib/steps'
import styles from '../Visualizer.module.css'

interface Props { step: number }

export default function GateLayer({ step }: Props) {
  const s = gateSteps[step]
  const w = (on: boolean) => on ? 'var(--wire-active)' : 'var(--wire-inactive)'
  const glow = (on: boolean) => on ? '0 0 8px var(--accent)' : 'none'

  return (
    <div className={styles.layerWrap}>
      <div className={styles.svgWrap}>
        <svg viewBox="0 0 520 300" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', maxWidth: 520 }}>
          {/* Input labels */}
          <text x="20" y="105" fill={s.a ? 'var(--green)' : 'var(--text-dim)'} fontSize="15" fontFamily="JetBrains Mono" fontWeight="600">A={s.a ? '1' : '0'}</text>
          <text x="20" y="205" fill={s.b ? 'var(--green)' : 'var(--text-dim)'} fontSize="15" fontFamily="JetBrains Mono" fontWeight="600">B={s.b ? '1' : '0'}</text>

          {/* Input wires */}
          <line x1="60" y1="100" x2="140" y2="100" stroke={w(s.a)} strokeWidth="2.5" />
          <line x1="60" y1="200" x2="140" y2="200" stroke={w(s.b)} strokeWidth="2.5" />

          {/* Branching wires to XOR */}
          <line x1="100" y1="100" x2="100" y2="130" stroke={w(s.a)} strokeWidth="2" />
          <line x1="100" y1="130" x2="140" y2="130" stroke={w(s.a)} strokeWidth="2" />
          <line x1="110" y1="200" x2="110" y2="165" stroke={w(s.b)} strokeWidth="2" />
          <line x1="110" y1="165" x2="140" y2="165" stroke={w(s.b)} strokeWidth="2" />

          {/* XOR gate body */}
          <path d="M140 110 Q170 148 140 185 Q165 185 190 185 Q220 148 190 110 Q165 110 140 110Z"
            fill="var(--surface2)" stroke={s.xorOut ? 'var(--accent)' : 'var(--border)'} strokeWidth="2"
            style={{ filter: glow(s.xorOut) }} />
          <path d="M145 110 Q155 148 145 185" fill="none" stroke={s.xorOut ? 'var(--accent)' : 'var(--border)'} strokeWidth="2" />
          <text x="165" y="153" fill={s.xorOut ? 'var(--accent)' : 'var(--text-dim)'} fontSize="13" fontFamily="JetBrains Mono" textAnchor="middle">XOR</text>

          {/* XOR output wire */}
          <line x1="220" y1="148" x2="300" y2="148" stroke={w(s.xorOut)} strokeWidth="2.5" />
          {/* AND branching wires */}
          <line x1="100" y1="100" x2="100" y2="230" stroke={w(s.a)} strokeWidth="2" />
          <line x1="100" y1="230" x2="140" y2="230" stroke={w(s.a)} strokeWidth="2" />
          <line x1="110" y1="200" x2="110" y2="250" stroke={w(s.b)} strokeWidth="2" />
          <line x1="110" y1="250" x2="140" y2="250" stroke={w(s.b)} strokeWidth="2" />

          {/* AND gate body */}
          <path d="M140 215 L140 265 Q200 265 200 240 Q200 215 140 215Z"
            fill="var(--surface2)" stroke={s.andOut ? 'var(--accent3)' : 'var(--border)'} strokeWidth="2"
            style={{ filter: s.andOut ? '0 0 8px var(--accent3)' : 'none' }} />
          <text x="163" y="245" fill={s.andOut ? 'var(--accent3)' : 'var(--text-dim)'} fontSize="13" fontFamily="JetBrains Mono" textAnchor="middle">AND</text>

          {/* AND output wire */}
          <line x1="200" y1="240" x2="300" y2="240" stroke={w(s.andOut)} strokeWidth="2.5" />

          {/* Output labels */}
          <text x="305" y="138" fill="var(--text-dim)" fontSize="13" fontFamily="JetBrains Mono">Sum</text>
          <text x="300" y="155" fill={s.sum ? 'var(--green)' : 'var(--text-dim)'} fontSize="22" fontFamily="JetBrains Mono" fontWeight="700">={s.sum ? s.xorOut ? '0' : '?' : '?'}</text>

          <text x="305" y="230" fill="var(--text-dim)" fontSize="13" fontFamily="JetBrains Mono">Carry</text>
          <text x="300" y="248" fill={s.carry ? 'var(--green)' : 'var(--text-dim)'} fontSize="22" fontFamily="JetBrains Mono" fontWeight="700">={s.carry ? '1' : '?'}</text>

          {/* Result */}
          {step === 3 && (
            <g>
              <rect x="380" y="155" width="120" height="58" rx="6" fill="var(--surface2)" stroke="var(--green)" strokeWidth="1.5" />
              <text x="440" y="175" fill="var(--text-dim)" fontSize="12" fontFamily="JetBrains Mono" textAnchor="middle">RESULT</text>
              <text x="440" y="200" fill="var(--green)" fontSize="18" fontFamily="JetBrains Mono" textAnchor="middle" fontWeight="700">10₂ = 2</text>
            </g>
          )}
        </svg>
      </div>

      <div className={styles.descBox}>
        <div className={styles.descLabel}>{gateSteps[step].label}</div>
        <div className={styles.descMain}>{gateSteps[step].description}</div>
        <div className={styles.descDetail}>{gateSteps[step].detail}</div>
      </div>
    </div>
  )
}
