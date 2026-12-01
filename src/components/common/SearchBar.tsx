import { Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useDebounce } from '../../hooks/useDebounce'

interface SearchBarProps {
  placeholder?: string
  onSearch: (value: string) => void
}

export function SearchBar({ placeholder = 'Buscar...', onSearch }: SearchBarProps) {
  const [value, setValue] = useState('')
  const debounced = useDebounce(value, 300)

  useEffect(() => {
    onSearch(debounced)
  }, [debounced, onSearch])

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dark-400" />
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-dark-200 bg-white py-2 pl-9 pr-3 text-sm text-dark-950 focus:border-primary-500 focus:outline-none"
      />
    </div>
  )
}
