import React from 'react'
import { cn } from '@/lib/utils'
import { CONTROL } from './ContactInput'
import { FieldWrapper, controlProps } from './FieldWrapper'

interface ContactTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  error?: string
  charCount?: number
  maxChars?: number
}

export const ContactTextarea = ({ label, error, charCount, maxChars, className, ...props }: ContactTextareaProps) => (
  <FieldWrapper label={label} error={error} id={props.id} charCount={charCount} maxChars={maxChars}>
    <textarea
      className={cn(CONTROL, 'block min-h-28 resize-y', error && 'border-red-400', className)}
      maxLength={maxChars}
      {...controlProps(props.id, error)}
      {...props}
    />
  </FieldWrapper>
)
