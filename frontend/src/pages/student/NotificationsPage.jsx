import { useNotifications } from '../../context/NotificationContext'
import Loader     from '../../components/ui/Loader'
import EmptyState from '../../components/ui/EmptyState'
import { MdNotifications, MdDelete, MdDoneAll, MdLiveTv, MdPlayCircle, MdNote, MdPayment, MdCampaign } from 'react-icons/md'
import { formatDistanceToNow } from 'date-fns'

const typeIcon = {
  live_class:  <MdLiveTv className="text-red-400" />,
  new_video:   <MdPlayCircle className="text-blue-400" />,
  new_note:    <MdNote className="text-green-400" />,
  payment:     <MdPayment className="text-yellow-400" />,
  announcement:<MdCampaign className="text-purple-400" />,
  default:     <MdNotifications className="text-slate-400" />,
}

export default function NotificationsPage() {
  const { notifications, loading, markRead, markAllRead, deleteNotification, unreadCount } = useNotifications()

  if (loading) return <Loader />

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Notifications</h1>
          {unreadCount > 0 && <p className="text-slate-400 text-sm">{unreadCount} unread</p>}
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="flex items-center gap-1.5 text-primary-400 hover:text-primary-300 text-sm">
            <MdDoneAll />Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState icon={<MdNotifications />} title="No notifications" description="You're all caught up!" />
      ) : (
        <div className="space-y-2">
          {notifications.map(n => (
            <div key={n._id}
              onClick={() => !n.isRead && markRead(n._id)}
              className={`card p-4 flex items-start gap-4 cursor-pointer transition-all hover:border-slate-700 ${!n.isRead ? 'border-primary-500/30 bg-primary-500/5' : ''}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0 ${!n.isRead ? 'bg-primary-500/10' : 'bg-slate-800'}`}>
                {typeIcon[n.type] || typeIcon.default}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium mb-0.5 ${!n.isRead ? 'text-white' : 'text-slate-300'}`}>{n.title}</p>
                <p className="text-slate-400 text-sm leading-relaxed">{n.message}</p>
                <p className="text-slate-500 text-xs mt-1">{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</p>
              </div>
              <button onClick={(e) => { e.stopPropagation(); deleteNotification(n._id) }}
                className="text-slate-600 hover:text-red-400 transition-colors p-1 flex-shrink-0">
                <MdDelete />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
