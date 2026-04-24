'use client'
import { transistorSteps } from '@/lib/steps'
import styles from '../Visualizer.module.css'

interface Props { step: number }

export default function TransistorLayer({ step }: Props) {
  const s = transistorSteps[step]
  const w = (on: boolean) => on ? 'var(--wire-active)' : 'var(--wire-inactive)'
  const nodeColor = s.outputHigh ? 'var(--green)' : 'var(--red)'

  return (
    <div className={styles.layerWrap}>
      <div className={styles.svgWrap}>
        <svg viewBox="0 0 480 340" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', maxWidth: 480 }}>

          {/* VDD rail */}
          <line x1="200" y1="20" x2="280" y2="20" stroke="var(--red)" strokeWidth="3" />
          <text x="235" y="15" fill="var(--red)" fontSize="14" fontFamily="JetBrains Mono" textAnchor="middle">VDD</text>
          <line x1="240" y1="20" x2="240" y2="60" stroke="var(--red)" strokeWidth="2.5" />

          {/* PMOS transistor */}
          {/* Body */}
          <line x1="240" y1="60" x2="240" y2="90" stroke={s.pchannelOn ? 'var(--green)' : 'var(--border)'} strokeWidth="2.5" />
          <line x1="220" y1="90" x2="260" y2="90" stroke={s.pchannelOn ? 'var(--green)' : 'var(--border)'} strokeWidth="2.5" />
          <line x1="220" y1="90" x2="220" y2="130" stroke={s.pchannelOn ? 'var(--green)' : 'var(--border)'} strokeWidth="2.5" />
          <line x1="260" y1="90" x2="260" y2="130" stroke={s.pchannelOn ? 'var(--green)' : 'var(--border)'} strokeWidth="2.5" />
          <line x1="220" y1="130" x2="260" y2="130" stroke={s.pchannelOn ? 'var(--green)' : 'var(--border)'} strokeWidth="2.5" />
          {/* Gate line */}
          <line x1="200" y1="110" x2="220" y2="110" stroke={w(s.gateVoltage === 'high')} strokeWidth="2" />
          <line x1="200" y1="110" x2="140" y2="110" stroke={w(s.gateVoltage === 'high')} strokeWidth="2" />
          {/* Circle for PMOS */}
          <circle cx="208" cy="110" r="5" fill="none" stroke={s.pchannelOn ? 'var(--accent)' : 'var(--border)'} strokeWidth="1.5" />
          {/* PMOS label */}
          <text x="275" y="115" fill={s.pchannelOn ? 'var(--green)' : 'var(--text-dim)'} fontSize="13" fontFamily="JetBrains Mono">PMOS</text>
          <text x="275" y="130" fill={s.pchannelOn ? 'var(--green)' : 'var(--red)'} fontSize="12" fontFamily="JetBrains Mono">{s.pchannelOn ? 'ON' : 'OFF'}</text>

          {/* Middle wire (output node) */}
          <line x1="240" y1="130" x2="240" y2="190" stroke={nodeColor} strokeWidth="2.5" />
          <circle cx="240" cy="160" r="6" fill={nodeColor} style={{ filter: `0 0 8px ${nodeColor}` }} />

          {/* NMOS transistor */}
          <line x1="220" y1="190" x2="260" y2="190" stroke={s.nchannelOn ? 'var(--green)' : 'var(--border)'} strokeWidth="2.5" />
          <line x1="220" y1="190" x2="220" y2="230" stroke={s.nchannelOn ? 'var(--green)' : 'var(--border)'} strokeWidth="2.5" />
          <line x1="260" y1="190" x2="260" y2="230" stroke={s.nchannelOn ? 'var(--green)' : 'var(--border)'} strokeWidth="2.5" />
          <line x1="220" y1="230" x2="260" y2="230" stroke={s.nchannelOn ? 'var(--green)' : 'var(--border)'} strokeWidth="2.5" />
          <line x1="240" y1="230" x2="240" y2="260" stroke={s.nchannelOn ? 'var(--green)' : 'var(--border)'} strokeWidth="2.5" />
          {/* Gate line NMOS */}
          <line x1="200" y1="210" x2="220" y2="210" stroke={w(s.gateVoltage === 'high')} strokeWidth="2" />
          <line x1="200" y1="210" x2="140" y2="210" stroke={w(s.gateVoltage === 'high')} strokeWidth="2" />
          {/* NMOS label */}
          <text x="275" y="215" fill={s.nchannelOn ? 'var(--green)' : 'var(--text-dim)'} fontSize="13" fontFamily="JetBrains Mono">NMOS</text>
          <text x="275" y="230" fill={s.nchannelOn ? 'var(--green)' : 'var(--red)'} fontSize="12" fontFamily="JetBrains Mono">{s.nchannelOn ? 'ON' : 'OFF'}</text>

          {/* GND rail */}
          <line x1="200" y1="260" x2="280" y2="260" stroke="var(--text-dim)" strokeWidth="2.5" />
          <line x1="210" y1="268" x2="270" y2="268" stroke="var(--text-dim)" strokeWidth="2" />
          <line x1="220" y1="276" x2="260" y2="276" stroke="var(--text-dim)" strokeWidth="1.5" />
          <text x="240" y="295" fill="var(--text-dim)" fontSize="14" fontFamily="JetBrains Mono" textAnchor="middle">GND</text>

          {/* Input label */}
          <text x="90" y="158" fill={s.gateVoltage === 'high' ? 'var(--accent)' : 'var(--text-dim)'} fontSize="15" fontFamily="JetBrains Mono" textAnchor="middle">IN</text>
          <text x="90" y="176" fill={s.gateVoltage === 'high' ? 'var(--accent)' : 'var(--text-dim)'} fontSize="20" fontFamily="JetBrains Mono" textAnchor="middle" fontWeight="700">={s.gateVoltage === 'high' ? '1' : '0'}</text>
          <line x1="110" y1="160" x2="140" y2="160" stroke={w(s.gateVoltage === 'high')} strokeWidth="2" />
          <line x1="140" y1="110" x2="140" y2="210" stroke={w(s.gateVoltage === 'high')} strokeWidth="2" />
          <line x1="140" y1="160" x2="140" y2="110" stroke={w(s.gateVoltage === 'high')} strokeWidth="2" />

          {/* Output */}
          <line x1="240" y1="160" x2="360" y2="160" stroke={nodeColor} strokeWidth="2.5" />
          <text x="370" y="155" fill={nodeColor} fontSize="15" fontFamily="JetBrains Mono">OUT</text>
          <text x="370" y="176" fill={nodeColor} fontSize="20" fontFamily="JetBrains Mono" fontWeight="700">={s.outputHigh ? '1' : '0'}</text>

          {/* Electron flow animation hint */}
          {s.nchannelOn && (
            <text x="245" y="215" fill="var(--accent)" fontSize="9" fontFamily="JetBrains Mono" opacity="0.7">e⁻→</text>
          )}
        </svg>
      </div>

      <div className={styles.descBox}>
        <div className={styles.descLabel}>{transistorSteps[step].label}</div>
        <div className={styles.descMain}>{transistorSteps[step].description}</div>
        <div className={styles.descDetail}>{transistorSteps[step].detail}</div>
      </div>
    </div>
  )
}
