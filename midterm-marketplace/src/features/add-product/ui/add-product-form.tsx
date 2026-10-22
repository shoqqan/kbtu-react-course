import { useState, type FormEvent, type ReactNode } from 'react'
import {
  CATEGORIES,
  CATEGORY_META,
  CITIES,
  CONDITIONS,
  CONDITION_LABEL,
  createProduct,
  ProductCard,
  type Category,
  type Condition,
  type Product,
} from '@entities/product'
import { getErrorMessage } from '@shared/api/fake-server'
import { Button } from '@shared/ui/button'
import { EMOJI_CHOICES, EMPTY_FORM, toNewProduct, validate, type ProductForm } from '../model/form'
import styles from './add-product-form.module.css'

interface AddProductFormProps {
  onCreated: (product: Product) => void
}

export function AddProductForm({ onCreated }: AddProductFormProps) {
  // The form owns its draft: nobody else needs half-typed values.
  const [form, setForm] = useState<ProductForm>(EMPTY_FORM)
  const [submitAttempted, setSubmitAttempted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  // Read the clock once (lazy initializer) instead of on every render.
  const [draftCreatedAt] = useState(() => new Date().toISOString())

  // Errors are derived from the current form on every render — not stored.
  const errors = validate(form)
  const hasErrors = Object.keys(errors).length > 0
  const visibleErrors = submitAttempted ? errors : {}

  function update<K extends keyof ProductForm>(field: K, value: ProductForm[K]) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function handleCategoryChange(category: Category) {
    // The emoji list depends on the category, so both change in one update.
    setForm((prev) => ({ ...prev, category, emoji: EMOJI_CHOICES[category][0] }))
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubmitAttempted(true)
    if (hasErrors) return

    setSubmitting(true)
    setServerError(null)
    try {
      const product = await createProduct(toNewProduct(form))
      onCreated(product)
    } catch (error) {
      setServerError(getErrorMessage(error))
      setSubmitting(false)
    }
  }

  function handleClear() {
    setForm(EMPTY_FORM)
    setSubmitAttempted(false)
    setServerError(null)
  }

  // A fake product built from the draft, so the preview reuses ProductCard.
  const preview: Product = {
    ...toNewProduct(form),
    title: form.title.trim() || 'Your item title',
    price: Number(form.price) > 0 ? Math.round(Number(form.price)) : 0,
    stock: Number(form.stock) || 1,
    id: 0,
    rating: 0,
    reviews: 0,
    createdAt: draftCreatedAt,
  }

  return (
    <div className={styles.layout}>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <Field label="Title" error={visibleErrors.title}>
          <input
            value={form.title}
            onChange={(e) => update('title', e.target.value)}
            placeholder="e.g. iPhone 13, 128 GB, blue"
            maxLength={70}
            aria-invalid={Boolean(visibleErrors.title)}
          />
        </Field>

        <div className={styles.row}>
          <Field label="Category">
            <select value={form.category} onChange={(e) => handleCategoryChange(e.target.value as Category)}>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {CATEGORY_META[category].label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Condition">
            <select value={form.condition} onChange={(e) => update('condition', e.target.value as Condition)}>
              {CONDITIONS.map((condition) => (
                <option key={condition} value={condition}>
                  {CONDITION_LABEL[condition]}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <fieldset className={styles.emojiField}>
          <legend>Picture</legend>
          <div className={styles.emojis}>
            {EMOJI_CHOICES[form.category].map((emoji) => (
              <label key={emoji} className={form.emoji === emoji ? `${styles.emoji} ${styles.picked}` : styles.emoji}>
                <input
                  type="radio"
                  name="emoji"
                  value={emoji}
                  checked={form.emoji === emoji}
                  onChange={() => update('emoji', emoji)}
                />
                {emoji}
              </label>
            ))}
          </div>
        </fieldset>

        <div className={styles.row}>
          <Field label="Price, ₸" error={visibleErrors.price}>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              step={100}
              value={form.price}
              onChange={(e) => update('price', e.target.value)}
              placeholder="25000"
              aria-invalid={Boolean(visibleErrors.price)}
            />
          </Field>
          <Field label="Quantity in stock" error={visibleErrors.stock}>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={999}
              value={form.stock}
              onChange={(e) => update('stock', e.target.value)}
              aria-invalid={Boolean(visibleErrors.stock)}
            />
          </Field>
        </div>

        <Field
          label="Description"
          error={visibleErrors.description}
          hint={`${form.description.trim().length}/600`}
        >
          <textarea
            rows={5}
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
            placeholder="Condition, what's included, why you're selling…"
            maxLength={600}
            aria-invalid={Boolean(visibleErrors.description)}
          />
        </Field>

        <div className={styles.row}>
          <Field label="Your name or shop" error={visibleErrors.seller}>
            <input
              value={form.seller}
              onChange={(e) => update('seller', e.target.value)}
              placeholder="Aruzhan K."
              maxLength={40}
              aria-invalid={Boolean(visibleErrors.seller)}
            />
          </Field>
          <Field label="City">
            <select value={form.city} onChange={(e) => update('city', e.target.value)}>
              {CITIES.map((city) => (
                <option key={city}>{city}</option>
              ))}
            </select>
          </Field>
        </div>

        {serverError && (
          <p className={styles.serverError} role="alert">
            {serverError}
          </p>
        )}

        <div className={styles.actions}>
          <Button variant="ghost" onClick={handleClear} disabled={submitting}>
            Clear form
          </Button>
          <Button type="submit" variant="primary" size="lg" disabled={submitting || (submitAttempted && hasErrors)}>
            {submitting ? 'Publishing…' : 'Publish listing'}
          </Button>
        </div>
      </form>

      <aside className={styles.preview} aria-label="Preview">
        <p className={styles.previewLabel}>Live preview</p>
        <ProductCard product={preview} linked={false} />
      </aside>
    </div>
  )
}

interface FieldProps {
  label: string
  error?: string
  hint?: string
  children: ReactNode
}

function Field({ label, error, hint, children }: FieldProps) {
  return (
    <label className={styles.field}>
      <span className={styles.label}>
        {label}
        {hint && <span className={styles.hint}>{hint}</span>}
      </span>
      {children}
      {error && <span className={styles.error}>{error}</span>}
    </label>
  )
}
