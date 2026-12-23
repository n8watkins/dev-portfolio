import React, { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Id of a field's error message, which the control points to with aria-describedby. */
export const errorId = (id: string) => `${id}-error`

/** Marks a control invalid and ties it to its error message, so screen readers announce the two together. */
export const controlProps = (id: string | undefined, error: string | undefined) => ({
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error && id ? errorId(id) : undefined,
})

export interface FieldWrapperProps {
  label: string
  error?: string
  id?: string
  children: ReactNode
  charCount?: number
  maxChars?: number
}

export const FieldWrapper = ({ label, error, id, children, charCount, maxChars }: FieldWrapperProps) => {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center">
        <label htmlFor={id} className="text-sm font-medium text-slate-200">
          {label}
        </label>
        {maxChars !== undefined && (
          <span className={cn('text-xs', charCount && charCount > maxChars * 0.9 ? 'text-orange-400' : 'text-slate-400')}>
            {charCount || 0}/{maxChars}
          </span>
        )}
      </div>
      {children}
      {error && (
        <p id={id && errorId(id)} className="text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}
