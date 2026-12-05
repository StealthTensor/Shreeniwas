import type { UseQueryResult } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Page } from '@/components/layout/page'
import { PageHeader } from '@/components/layout/page-header'
import { RowsSkeleton } from '@/components/ui/skeleton'
import { LoadError } from '@/components/ui/load-error'
import { COMMISSION_BACK } from '../lib/menu'

interface ReportPageProps {
  title: string
  subtitle?: string
  backTo?: string
  children: ReactNode
}

/** Shell for every My Commission report: large title, back to the My Commission tab. */
export function ReportPage({ title, subtitle, backTo = COMMISSION_BACK, children }: ReportPageProps) {
  return (
    <Page>
      <PageHeader title={title} subtitle={subtitle} backTo={backTo} large />
      <div className="space-y-4 px-4 pt-2">{children}</div>
    </Page>
  )
}

interface QueryBlockProps<T> {
  query: UseQueryResult<T>
  skeleton?: ReactNode
  children: (data: T) => ReactNode
}

/** Loading → error → data, the same way on every report. */
export function QueryBlock<T>({ query, skeleton, children }: QueryBlockProps<T>) {
  if (query.isError) return <LoadError onRetry={() => void query.refetch()} />
  if (query.data === undefined) return <>{skeleton ?? <RowsSkeleton rows={4} />}</>
  return <>{children(query.data)}</>
}
