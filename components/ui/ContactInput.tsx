import React from 'react'
import { cn } from '@/lib/utils'
import { FieldWrapper, controlProps } from './FieldWrapper'

interface ContactInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
}

/** A field's look, shared by the input and the textarea. 16px text, so iOS does not zoom in on focus. */
export const CONTROL =
  'w-full rounded-lg border border-slate-600 bg-slate-800/70 px-3 py-2.5 text-base text-slate-100 placeholder-slate-500 transition-colors hover:border-slate-500 focus-visible:border-sky-400'

export const ContactInput = ({ label, error, className, ...props }: ContactInputProps) => (
  <FieldWrapper label={label} error={error} id={props.id}>
    <input className={cn(CONTROL, error && 'border-red-400', className)} {...controlProps(props.id, error)} {...props} />
  </FieldWrapper>
)
