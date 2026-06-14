const variants = {
  blue:    'bg-blue-500/20 text-blue-400 border-blue-500/30',
  green:   'bg-green-500/20 text-green-400 border-green-500/30',
  red:     'bg-red-500/20 text-red-400 border-red-500/30',
  yellow:  'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  purple:  'bg-purple-500/20 text-purple-400 border-purple-500/30',
  orange:  'bg-orange-500/20 text-orange-400 border-orange-500/30',
  slate:   'bg-slate-700/50 text-slate-300 border-slate-600/30',
  primary: 'bg-primary-500/20 text-primary-400 border-primary-500/30',
}

export default function Badge({ label, variant = 'slate', className = '' }) {
  return (
    <span className={`badge border ${variants[variant]} ${className}`}>
      {label}
    </span>
  )
}
