import { useState } from 'react'

interface Option {
  id: string
  label: string
  sub?: string
}

interface SearchableSelectProps {
  value: string
  options: Option[]
  onSelect: (id: string) => void
  placeholder?: string
}

export default function SearchableSelect({ value, options, onSelect, placeholder = '搜索...' }: SearchableSelectProps) {
  const [search, setSearch] = useState(value ? options.find(o => o.id === value)?.label || '' : '')
  const [open, setOpen] = useState(false)

  const filtered = options.filter(o => o.label.includes(search))

  function handleSelect(option: Option) {
    onSelect(option.id)
    setSearch(option.label)
    setOpen(false)
  }

  return (
    <div className="relative" onClick={e => e.stopPropagation()}>
      <input
        value={search}
        onChange={e => { setSearch(e.target.value); setOpen(true); onSelect('') }}
        onFocus={() => setOpen(true)}
        placeholder={placeholder}
        className="border border-neutral-300 rounded px-3 py-2 text-sm w-full"
      />
      {open && (
        <div className="absolute z-10 left-0 right-0 top-full mt-1 bg-white border border-neutral-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="px-3 py-2 text-sm text-neutral-400">无匹配结果</div>
          ) : (
            filtered.map(o => (
              <button
                key={o.id}
                onClick={() => handleSelect(o)}
                className="block w-full text-left px-3 py-2 text-sm hover:bg-neutral-50"
              >
                {o.label} {o.sub && <span className="text-neutral-400">({o.sub})</span>}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}
