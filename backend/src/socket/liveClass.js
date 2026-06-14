const liveClassSocket = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    socket.on('join_room', ({ roomId, userId, userName }) => {
      socket.join(roomId);
      socket.to(roomId).emit('user_joined', { userId, userName, socketId: socket.id });
      console.log(`👤 ${userName} joined room: ${roomId}`);
    });

    socket.on('leave_room', ({ roomId, userId, userName }) => {
      socket.leave(roomId);
      socket.to(roomId).emit('user_left', { userId, userName });
    });

    socket.on('send_message', ({ roomId, userId, userName, avatar, message }) => {
      io.to(roomId).emit('receive_message', {
        userId, userName, avatar, message,
        timestamp: new Date().toISOString(),
      });
    });

    socket.on('raise_hand', ({ roomId, userId, userName }) => {
      socket.to(roomId).emit('hand_raised', { userId, userName });
    });

    socket.on('send_poll', ({ roomId, poll }) => {
      io.to(roomId).emit('receive_poll', poll);
    });

    socket.on('poll_answer', ({ roomId, pollId, answer, userId }) => {
      socket.to(roomId).emit('poll_answered', { pollId, answer, userId });
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });
};

export default liveClassSocket;
