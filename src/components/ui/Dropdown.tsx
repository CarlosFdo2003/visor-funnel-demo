interface DropdownProps {
  value: string
  options: string[]
  onChange: (value: string) => void
  disabled?: boolean
}

export function Dropdown({ value, options, onChange, disabled }: DropdownProps) {
  return (
    <select
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-md border border-dark-200 bg-white px-2 py-1 text-sm text-dark-950 focus:border-primary-500 focus:outline-none disabled:opacity-60"
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  )
}
