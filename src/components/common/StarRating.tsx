import { Star } from 'lucide-react'

interface StarRatingProps {
  value: number | null
  onChange: (rating: number) => void
  size?: number
}

export default function StarRating({ value, onChange, size = 16 }: StarRatingProps) {
  return (
    <div className="flex gap-0.5 shrink-0">
      {[1, 2, 3, 4, 5].map(star => (
        <button key={star} onClick={() => onChange(star)} className="text-lg leading-none">
          <Star size={size} className={star <= (value || 0) ? 'fill-amber-400 text-amber-400' : 'text-neutral-300'} />
        </button>
      ))}
    </div>
  )
}
