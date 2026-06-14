export default function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      {icon && <div className="text-6xl text-slate-600 mb-4">{icon}</div>}
      <h3 className="text-xl font-bold text-slate-300 mb-2">{title}</h3>
      {description && <p className="text-slate-500 max-w-md mb-6">{description}</p>}
      {action}
    </div>
  )
}
