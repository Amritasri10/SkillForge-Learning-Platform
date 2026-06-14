export default function Loader({ fullscreen = false, size = 'md' }) {
  const sizes = { sm: 'w-6 h-6 border-2', md: 'w-10 h-10 border-[3px]', lg: 'w-16 h-16 border-4' }
  const spinner = (
    <span className={`${sizes[size]} border-slate-700 border-b-primary-500 rounded-full inline-block animate-spin`} />
  )
  if (fullscreen) {
    return (
      <div className="fixed inset-0 bg-slate-950 flex items-center justify-center z-50">
        <div className="flex flex-col items-center gap-4">
          {spinner}
          <p className="text-slate-400 text-sm">Loading...</p>
        </div>
      </div>
    )
  }
  return <div className="flex justify-center py-8">{spinner}</div>
}
