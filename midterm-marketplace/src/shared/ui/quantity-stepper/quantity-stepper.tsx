import styles from './quantity-stepper.module.css'

interface QuantityStepperProps {
  value: number
  min?: number
  max: number
  onChange: (value: number) => void
  label?: string
}

/** Controlled − [n] + input. The parent owns the number. */
export function QuantityStepper({ value, min = 1, max, onChange, label = 'Quantity' }: QuantityStepperProps) {
  function clamp(n: number) {
    return Math.min(max, Math.max(min, n))
  }

  return (
    <div className={styles.stepper} role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(clamp(value - 1))} disabled={value <= min} aria-label="Decrease">
        −
      </button>
      <input
        type="number"
        inputMode="numeric"
        value={value}
        min={min}
        max={max}
        aria-label={label}
        onChange={(e) => {
          const n = Number(e.target.value)
          if (Number.isFinite(n)) onChange(clamp(Math.round(n)))
        }}
      />
      <button type="button" onClick={() => onChange(clamp(value + 1))} disabled={value >= max} aria-label="Increase">
        +
      </button>
    </div>
  )
}
