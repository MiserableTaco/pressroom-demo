import { X } from 'lucide-react'

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  width?: string
  children: React.ReactNode
}

export default function Modal({ open, onClose, title, width = 'sm:w-96', children }: ModalProps) {
  if (!open) return null
  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50" onClick={onClose}>
      <div className={`bg-white rounded-lg p-6 w-[calc(100%-2rem)] ${width} space-y-4`} onClick={e => e.stopPropagation()}>
        {title && (
          <div className="flex justify-between items-center">
            <span className="font-medium">{title}</span>
            <button onClick={onClose}><X size={16} /></button>
          </div>
        )}
        {children}
      </div>
    </div>
  )
}
