import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

interface PrintCopyProps {
  children: ReactNode
  /** Body of the @page rule. */
  page?: string
}

/**
 * Print isolation: renders `children` straight under <body>, hidden on screen, and hides
 * everything else when printing, so only this copy reaches paper (no tab bar, header, toasts
 * or blank pages). Background colours are kept (green bands, badges).
 */
export function PrintCopy({ children, page = 'size: A4; margin: 14mm;' }: PrintCopyProps) {
  const css = `@media print {
  @page { ${page} }
  html, body { background: #fff !important; }
  body > *:not([data-print-copy]) { display: none !important; }
  [data-print-copy] { display: block !important; }
  [data-print-copy] * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}`
  return createPortal(
    <div data-print-copy className="hidden">
      <style>{css}</style>
      {children}
    </div>,
    document.body,
  )
}
