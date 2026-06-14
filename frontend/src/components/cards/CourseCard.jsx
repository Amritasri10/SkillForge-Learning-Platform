import { Link } from 'react-router-dom'
import { MdStar, MdPeople, MdPlayCircle, MdLock } from 'react-icons/md'
import Badge from '../ui/Badge'

export default function CourseCard({ course }) {
  const discount = course.discountPrice && course.discountPrice < course.price
  const pct = discount ? Math.round(((course.price - course.discountPrice) / course.price) * 100) : 0

  return (
    <Link to={`/courses/${course._id}`} className="card group hover:border-primary-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary-500/10 hover:-translate-y-0.5">
      <div className="relative aspect-video overflow-hidden">
        <img
          src={course.thumbnail || 'https://placehold.co/640x360/1e293b/64748b?text=Course'}
          alt={course.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {course.isFree ? (
          <Badge label="FREE" variant="green" className="absolute top-2 left-2" />
        ) : discount ? (
          <Badge label={`${pct}% OFF`} variant="orange" className="absolute top-2 left-2" />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <MdPlayCircle className="text-5xl text-white drop-shadow-lg" />
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="text-white font-semibold text-sm line-clamp-2 group-hover:text-primary-400 transition-colors leading-snug">{course.title}</h3>
        </div>

        {course.instructor?.name && (
          <p className="text-slate-400 text-xs mb-3">by {course.instructor.name}</p>
        )}

        <div className="flex items-center gap-3 text-xs text-slate-400 mb-3">
          {course.totalVideos > 0 && (
            <span className="flex items-center gap-1"><MdPlayCircle />{course.totalVideos} videos</span>
          )}
          {course.enrolledStudents > 0 && (
            <span className="flex items-center gap-1"><MdPeople />{course.enrolledStudents.toLocaleString()}</span>
          )}
          {course.rating > 0 && (
            <span className="flex items-center gap-1 text-yellow-400"><MdStar />{course.rating.toFixed(1)}</span>
          )}
        </div>

        <div className="flex items-center justify-between">
          {course.isFree ? (
            <span className="text-green-400 font-bold">Free</span>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-white font-bold">₹{(course.discountPrice || course.price).toLocaleString()}</span>
              {discount && <span className="text-slate-500 text-xs line-through">₹{course.price.toLocaleString()}</span>}
            </div>
          )}
          <Badge label={course.level || 'All Levels'} variant="slate" />
        </div>
      </div>
    </Link>
  )
}
