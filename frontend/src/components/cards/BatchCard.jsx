import { Link } from 'react-router-dom'
import { MdCalendarToday, MdPeople, MdPlayCircle } from 'react-icons/md'
import Badge from '../ui/Badge'
import { format } from 'date-fns'

export default function BatchCard({ batch }) {
  const discount = batch.discountPrice && batch.discountPrice < batch.price
  const pct = discount ? Math.round(((batch.price - batch.discountPrice) / batch.price) * 100) : 0

  return (
    <Link to={`/batches/${batch._id}`} className="card group hover:border-primary-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary-500/10 hover:-translate-y-0.5">
      <div className="relative aspect-video overflow-hidden">
        <img
          src={batch.thumbnail || 'https://placehold.co/640x360/1e293b/64748b?text=Batch'}
          alt={batch.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {batch.isFree && <Badge label="FREE" variant="green" className="absolute top-2 left-2" />}
        {discount && <Badge label={`${pct}% OFF`} variant="orange" className="absolute top-2 left-2" />}
      </div>
      <div className="p-4">
        <h3 className="text-white font-semibold text-sm line-clamp-2 group-hover:text-primary-400 transition-colors mb-2">{batch.name}</h3>
        {batch.instructor?.name && <p className="text-slate-400 text-xs mb-3">by {batch.instructor.name}</p>}

        <div className="flex flex-wrap gap-2 text-xs text-slate-400 mb-3">
          {batch.startDate && (
            <span className="flex items-center gap-1">
              <MdCalendarToday />
              {format(new Date(batch.startDate), 'dd MMM yyyy')}
            </span>
          )}
          {batch.enrolledStudents?.length > 0 && (
            <span className="flex items-center gap-1">
              <MdPeople />{batch.enrolledStudents.length.toLocaleString()} enrolled
            </span>
          )}
        </div>

        {batch.subjects?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {batch.subjects.slice(0, 3).map(s => <Badge key={s} label={s} variant="primary" />)}
            {batch.subjects.length > 3 && <Badge label={`+${batch.subjects.length - 3}`} variant="slate" />}
          </div>
        )}

        <div className="flex items-center justify-between">
          {batch.isFree ? (
            <span className="text-green-400 font-bold">Free</span>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-white font-bold">₹{(batch.discountPrice || batch.price).toLocaleString()}</span>
              {discount && <span className="text-slate-500 text-xs line-through">₹{batch.price.toLocaleString()}</span>}
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}
