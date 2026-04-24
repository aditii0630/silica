'use client'
import { rvOps } from '@/lib/steps'
import styles from '../Visualizer.module.css'

interface Props {
  step: number
  op: string
  onOpChange: (op: string) => void
}

const STAGES = ['FETCH', 'DECODE', 'EXECUTE', 'MEMORY', 'WRITEBACK']

export default function CodeLayer({ step, op, onOpChange }: Props) {
  const operation = rvOps.find(o => o.id === op) ?? rvOps[0]
  const current = operation.steps[step]

  return (
    <div className={styles.layerWrap}>
      {/* Pipeline diagram */}
      <div className={styles.pipeline}>
        {STAGES.map((s, i) => (
          <div key={s} className={styles.pipelineRow}>
            <div
              className={[
                styles.pipelineStage,
                i < step ? styles.done : '',
                i === step ? styles.active : ''
              ].join(' ')}
            >
              <span className={styles.stageNum}>{String(i + 1).padStart(2, '0')}</span>
              <span className={styles.stageName}>{s}</span>
            </div>
            {i < STAGES.length - 1 && (
              <div className={[styles.arrow, i < step ? styles.arrowDone : ''].join(' ')}>▶</div>
            )}
          </div>
        ))}
      </div>

      {/* Instruction + register state */}
      <div className={styles.codePanel}>
        <div className={styles.codePanelSection}>
          <div className={styles.codeLabel}>INSTRUCTION</div>
          <div className={styles.codeValue}>
            <span className={styles.hex}>{operation.hex}</span>
            <span className={styles.asm}>{operation.asm}</span>
          </div>
        </div>

        <div className={styles.codePanelSection}>
          <div className={styles.codeLabel}>REGISTERS</div>
          <div className={styles.regGrid}>
            {operation.regs.map(r => {
              const revealed = step >= operation.writebackStep
              const displayVal = r.written ? (revealed ? r.value : '????') : r.value
              return (
                <div
                  key={r.name}
                  className={[
                    styles.regCell,
                    r.written && revealed ? styles.regWritten : ''
                  ].join(' ')}
                >
                  {r.name} = {displayVal}
                </div>
              )
            })}
          </div>
        </div>

        {operation.mem && (
          <div className={styles.codePanelSection}>
            <div className={styles.codeLabel}>MEMORY</div>
            <div className={styles.regGrid}>
              <div
                className={[
                  styles.regCell,
                  step >= operation.mem.step
                    ? (operation.mem.rw === 'R' ? styles.regWritten : styles.memWrite)
                    : ''
                ].join(' ')}
              >
                {step >= operation.mem.step
                  ? `mem[${operation.mem.addr}] ${operation.mem.rw === 'R' ? '→' : '←'} ${operation.mem.value}`
                  : `mem[${operation.mem.addr}] = ?`}
              </div>
            </div>
          </div>
        )}

        <div className={styles.codePanelSection}>
          <div className={styles.codeLabel}>PC</div>
          <div className={styles.codeValue}>
            <span className={styles.hex}>
              {step >= 4 ? operation.pcAfter : operation.pcBefore}
            </span>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className={styles.descBox}>
        <div className={styles.descLabel}>{STAGES[step]}</div>
        <div className={styles.descMain}>{current.description}</div>
        <div className={styles.descDetail}>{current.detail}</div>
      </div>
    </div>
  )
}
