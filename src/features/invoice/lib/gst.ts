import { COMPANY } from '@/data/company'
/** Fuel additives (HSN 3811) carry 18% GST: 9% CGST + 9% SGST inside Maharashtra. */
export const GST_RATE = 0.18
export const HALF_RATE_PCT = 9

export interface GstSplit {
  taxable: number
  cgst: number
  sgst: number
  total: number
}

/**
 * Splits a GST-inclusive amount. Worked in paise so the three parts always add back to the
 * exact total; any rounding paisa lands on SGST.
 */
export function splitInclusive(total: number): GstSplit {
  const totalP = Math.round(total * 100)
  const taxableP = Math.round(totalP / (1 + GST_RATE))
  const cgstP = Math.round(taxableP * (GST_RATE / 2))
  const sgstP = totalP - taxableP - cgstP
  return { taxable: taxableP / 100, cgst: cgstP / 100, sgst: sgstP / 100, total: totalP / 100 }
}

/** Seller block on the invoice. */
export const SELLER = { name: COMPANY.name, city: COMPANY.city, stateCode: COMPANY.stateCode } as const
