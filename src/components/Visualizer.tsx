'use client'
import { useState } from 'react'
import styles from './Visualizer.module.css'
import CodeLayer from './visualizers/CodeLayer'
import GateLayer from './visualizers/GateLayer'
import TransistorLayer from './visualizers/TransistorLayer'
import { LayerId, rvOps } from '@/lib/steps'

const TABS: { id: LayerId; label: string; maxSteps: number }[] = [
  { id: 'code',        label: 'PIPELINE',    maxSteps: 5 },
  { id: 'gates',       label: 'GATES',       maxSteps: 4 },
  { id: 'transistors', label: 'TRANSISTORS', maxSteps: 4 },
]

export default function Visualizer() {
  const [activeTab, setActiveTab] = useState<LayerId>('code')
  const [steps, setSteps] = useState<Record<LayerId, number>>({ code: 0, gates: 0, transistors: 0 })
  const [codeOp, setCodeOp] = useState('add')

  const handleCodeOpChange = (op: string) => {
    setCodeOp(op)
    setSteps(s => ({ ...s, code: 0 }))
  }

  const tab = TABS.find(t => t.id === activeTab)!
  const step = steps[activeTab]
  const maxSteps = tab.maxSteps

  const next = () => setSteps(s => ({ ...s, [activeTab]: Math.min(s[activeTab] + 1, maxSteps - 1) }))
  const prev = () => setSteps(s => ({ ...s, [activeTab]: Math.max(s[activeTab] - 1, 0) }))
  const reset = () => setSteps(s => ({ ...s, [activeTab]: 0 }))

  return (
    <div className={styles.shell}>
      <div className={styles.header}>
        <span className={styles.logo}>SILICA</span>
        <span className={styles.tagline}>from electrons to code</span>
      </div>

      <div className={styles.body}>
        {/* Selectors */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <select
            className={styles.opDropdown}
            value={activeTab}
            onChange={e => setActiveTab(e.target.value as LayerId)}
          >
            <option value="code">PIPELINE</option>
            <option value="gates">GATES</option>
            <option value="transistors">TRANSISTORS</option>
          </select>

          {activeTab === 'code' && (
            <select
              className={styles.opDropdown}
              value={codeOp}
              onChange={e => handleCodeOpChange(e.target.value)}
            >
              {rvOps.map(o => (
                <option key={o.id} value={o.id}>{o.asm} — {o.itype}</option>
              ))}
            </select>
          )}
        </div>

        {/* Visualizer */}
        <div className={styles.visArea}>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {activeTab === 'code'        && <CodeLayer step={step} op={codeOp} onOpChange={handleCodeOpChange} />}
            {activeTab === 'gates'       && <GateLayer step={step} />}
            {activeTab === 'transistors' && <TransistorLayer step={step} />}
          </div>

          {/* Controls */}
          <div className={styles.controls}>
            <button className={styles.btn} onClick={reset} disabled={step === 0}>RESET</button>
            <button className={styles.btn} onClick={prev} disabled={step === 0}>◀ PREV</button>
            <button className={[styles.btn, styles.btnPrimary].join(' ')} onClick={next} disabled={step === maxSteps - 1}>NEXT ▶</button>

            <div className={styles.stepDots}>
              {Array.from({ length: maxSteps }, (_, i) => (
                <div
                  key={i}
                  className={[
                    styles.dot,
                    i === step ? styles.dotActive : '',
                    i < step ? styles.dotDone : ''
                  ].join(' ')}
                />
              ))}
            </div>
            <span className={styles.stepIndicator}>STEP {step + 1}/{maxSteps}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
