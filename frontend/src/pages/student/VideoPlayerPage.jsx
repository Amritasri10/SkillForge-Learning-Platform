import { useEffect, useState, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import ReactPlayer from 'react-player'
import { videoAPI, userAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import Loader from '../../components/ui/Loader'
import Badge  from '../../components/ui/Badge'
import toast  from 'react-hot-toast'
import { MdThumbUp, MdBookmark, MdBookmarkBorder, MdShare, MdArrowBack } from 'react-icons/md'

export default function VideoPlayerPage() {
  const { id } = useParams()
  const { user, updateUser } = useAuth()
  const [video,    setVideo]    = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [liked,    setLiked]    = useState(false)
  const [bookmarked, setBookmarked] = useState(false)
  const progressTimer = useRef(null)
  const playerRef     = useRef(null)
  const [played, setPlayed] = useState(0)

  useEffect(() => {
    videoAPI.getById(id)
      .then(r => {
        const v = r.data.data?.video || r.data.data
        setVideo(v)
        setLiked(v?.likes?.includes(user?._id))
        setBookmarked(user?.bookmarks?.includes(id))
      })
      .catch(console.error)
      .finally(() => setLoading(false))
    return () => clearTimeout(progressTimer.current)
  }, [id])

  const handleProgress = ({ played: p }) => {
    setPlayed(p)
    clearTimeout(progressTimer.current)
    progressTimer.current = setTimeout(() => {
      videoAPI.updateProgress(id, { progress: Math.round(p * 100) }).catch(() => {})
    }, 3000)
  }

  const handleLike = async () => {
    try {
      await videoAPI.toggleLike(id)
      setLiked(!liked)
      setVideo(v => ({ ...v, likes: liked ? v.likes.filter(x => x !== user?._id) : [...(v.likes || []), user?._id] }))
    } catch { toast.error('Failed to like') }
  }

  const handleBookmark = async () => {
    try {
      await userAPI.toggleBookmark(id)
      setBookmarked(!bookmarked)
      toast.success(bookmarked ? 'Removed from bookmarks' : 'Added to bookmarks')
    } catch {}
  }

  if (loading) return <Loader fullscreen />
  if (!video)  return null

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <Link to={-1} className="flex items-center gap-2 text-slate-400 hover:text-white mb-4 text-sm transition-colors">
        <MdArrowBack />Back
      </Link>

      {/* Player */}
      <div className="rounded-2xl overflow-hidden bg-black mb-6 shadow-2xl">
        <ReactPlayer
          ref={playerRef}
          url={video.videoUrl}
          width="100%"
          height="auto"
          style={{ aspectRatio: '16/9' }}
          controls
          onProgress={handleProgress}
          config={{ file: { attributes: { controlsList: 'nodownload' } } }}
        />
      </div>

      {/* Info */}
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-xl font-bold text-white mb-1">{video.title}</h1>
            <div className="flex flex-wrap gap-2">
              {video.subject && <Badge label={video.subject} variant="primary" />}
              {video.topic   && <Badge label={video.topic}   variant="slate" />}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleLike}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${liked ? 'bg-primary-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>
              <MdThumbUp />{video.likes?.length || 0}
            </button>
            <button onClick={handleBookmark}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${bookmarked ? 'bg-yellow-500/20 text-yellow-400' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>
              {bookmarked ? <MdBookmark /> : <MdBookmarkBorder />}Save
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="bg-slate-800 rounded-full h-1.5">
          <div className="bg-primary-500 h-full rounded-full transition-all" style={{ width: `${played * 100}%` }} />
        </div>
        <p className="text-slate-500 text-xs">{Math.round(played * 100)}% completed</p>

        {video.description && (
          <div className="card p-5">
            <h3 className="text-white font-semibold mb-2">About this video</h3>
            <p className="text-slate-400 text-sm leading-relaxed">{video.description}</p>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {video.tags?.map(t => <Badge key={t} label={`#${t}`} variant="slate" />)}
        </div>

        <div className="flex items-center gap-4 text-slate-400 text-sm border-t border-slate-800 pt-4">
          <span>{video.views?.toLocaleString()} views</span>
          {video.instructor?.name && <span>by <strong className="text-white">{video.instructor.name}</strong></span>}
          {video.duration && <span>{Math.floor(video.duration / 60)}m {video.duration % 60}s</span>}
        </div>
      </div>
    </div>
  )
}
