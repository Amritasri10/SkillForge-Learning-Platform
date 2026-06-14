import { useEffect, useState, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { io } from 'socket.io-client'
import { liveAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import Loader from '../../components/ui/Loader'
import Badge  from '../../components/ui/Badge'
import toast  from 'react-hot-toast'
import { MdSend, MdPanTool, MdPeople, MdArrowBack, MdLiveTv } from 'react-icons/md'
import { format } from 'date-fns'

export default function LiveClassPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [liveClass, setLiveClass] = useState(null)
  const [loading,   setLoading]   = useState(true)
  const [joined,    setJoined]    = useState(false)
  const [messages,  setMessages]  = useState([])
  const [msg,       setMsg]       = useState('')
  const [viewers,   setViewers]   = useState(0)
  const socketRef   = useRef(null)
  const chatRef     = useRef(null)

  useEffect(() => {
    liveAPI.getById(id)
      .then(r => setLiveClass(r.data.data?.liveClass || r.data.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [id])

  const handleJoin = async () => {
    try {
      const res = await liveAPI.join(id)
      const { roomId } = res.data.data || {}

      // Connect socket
      const socket = io(import.meta.env.VITE_API_URL?.replace('/api', '') || '', {
        auth: { token: localStorage.getItem('token') }
      })
      socketRef.current = socket

      socket.emit('join_room', { roomId, userId: user?._id, userName: user?.name })

      socket.on('receive_message', (data) => {
        setMessages(m => [...m, data])
        setTimeout(() => chatRef.current?.scrollTo(0, chatRef.current.scrollHeight), 50)
      })
      socket.on('user_joined', (data) => setViewers(v => v + 1))
      socket.on('user_left',   ()     => setViewers(v => Math.max(0, v - 1)))
      socket.on('class_ended', ()     => toast('Class has ended', { icon: '🔴' }))

      setJoined(true)
      toast.success('Joined the class!')
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to join')
    }
  }

  useEffect(() => () => { socketRef.current?.disconnect() }, [])

  const sendMessage = (e) => {
    e.preventDefault()
    if (!msg.trim() || !socketRef.current) return
    socketRef.current.emit('send_message', {
      roomId: liveClass?.roomId,
      message: msg,
      userId: user?._id,
      userName: user?.name,
    })
    setMsg('')
  }

  const raiseHand = () => {
    socketRef.current?.emit('raise_hand', { roomId: liveClass?.roomId, userId: user?._id, userName: user?.name })
    toast.success('Hand raised!')
  }

  if (loading) return <Loader fullscreen />
  if (!liveClass) return null

  const isLive = liveClass.status === 'live'

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <Link to="/dashboard" className="flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-4"><MdArrowBack />Dashboard</Link>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Stream */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card aspect-video flex items-center justify-center bg-slate-900 relative overflow-hidden">
            {isLive && liveClass.streamUrl ? (
              <iframe src={liveClass.streamUrl} className="w-full h-full" allowFullScreen title="live stream" />
            ) : (
              <div className="text-center">
                <MdLiveTv className="text-7xl text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400 text-lg font-medium">{isLive ? 'Stream loading...' : 'Class not started yet'}</p>
                {liveClass.scheduledAt && (
                  <p className="text-slate-500 text-sm mt-1">Scheduled: {format(new Date(liveClass.scheduledAt), 'dd MMM yyyy, hh:mm a')}</p>
                )}
              </div>
            )}
            {isLive && (
              <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                <span className="w-2 h-2 bg-white rounded-full animate-pulse" />LIVE
              </div>
            )}
            {joined && (
              <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-black/50 text-white text-xs px-3 py-1.5 rounded-full">
                <MdPeople />{viewers} watching
              </div>
            )}
          </div>

          <div className="card p-5">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-xl font-bold text-white mb-1">{liveClass.title}</h1>
                <p className="text-slate-400 text-sm">{liveClass.description}</p>
              </div>
              <Badge label={liveClass.status} variant={isLive ? 'red' : 'slate'} />
            </div>
            {!joined && isLive && (
              <button onClick={handleJoin} className="btn-primary mt-4 flex items-center gap-2">
                <MdLiveTv />Join Class
              </button>
            )}
            {joined && (
              <button onClick={raiseHand} className="btn-secondary mt-4 flex items-center gap-2">
                <MdPanTool />Raise Hand
              </button>
            )}
          </div>
        </div>

        {/* Chat */}
        <div className="card flex flex-col h-[500px] lg:h-auto">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center gap-2">
            <MdPeople className="text-slate-400" />
            <span className="text-white font-medium text-sm">Live Chat</span>
          </div>
          <div ref={chatRef} className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-4">Chat will appear here during live class</p>
            ) : messages.map((m, i) => (
              <div key={i} className={`flex gap-2 ${m.userId === user?._id ? 'flex-row-reverse' : ''}`}>
                <div className="w-7 h-7 rounded-full bg-primary-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {m.userName?.[0]?.toUpperCase()}
                </div>
                <div className={`max-w-[75%] ${m.userId === user?._id ? 'items-end' : 'items-start'} flex flex-col`}>
                  <span className="text-slate-500 text-xs mb-0.5">{m.userName}</span>
                  <div className={`px-3 py-2 rounded-xl text-sm ${m.userId === user?._id ? 'bg-primary-600 text-white' : 'bg-slate-800 text-slate-200'}`}>
                    {m.message}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <form onSubmit={sendMessage} className="p-3 border-t border-slate-800 flex gap-2">
            <input type="text" value={msg} onChange={e => setMsg(e.target.value)}
              placeholder={joined ? 'Type a message...' : 'Join to chat'}
              disabled={!joined} className="input flex-1 py-2 text-sm" />
            <button type="submit" disabled={!joined || !msg.trim()} className="btn-primary px-3 py-2">
              <MdSend />
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
