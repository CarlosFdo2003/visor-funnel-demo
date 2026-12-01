interface KpiCardProps {
  label: string
  value: string
  accent?: 'primary' | 'secondary' | 'tertiary' | 'warning'
}

const ACCENT_CLASSES: Record<NonNullable<KpiCardProps['accent']>, string> = {
  primary: 'text-primary-600',
  secondary: 'text-secondary-600',
  tertiary: 'text-tertiary-600',
  warning: 'text-warning-600',
}

export function KpiCard({ label, value, accent = 'primary' }: KpiCardProps) {
  return (
    <div className="rounded-xl border border-dark-100 bg-white p-4">
      <div className="text-sm text-dark-400">{label}</div>
      <div className={`mt-1 text-2xl font-bold ${ACCENT_CLASSES[accent]}`}>{value}</div>
    </div>
  )
}
