const Message = require('./models/Message');
const jwt     = require('jsonwebtoken');
const User    = require('./models/User');

const getRoomId = (a, b) => [a, b].sort().join('_');
const onlineUsers = new Map();

module.exports = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error('Auth error'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch { next(new Error('Auth error')); }
  });

  io.on('connection', (socket) => {
    onlineUsers.set(socket.userId, socket.id);
    io.emit('online_users', Array.from(onlineUsers.keys()));

    // Join personal room
    socket.join(socket.userId);

    // Chat message
    socket.on('send_message', async ({ receiverId, content }) => {
      try {
        const roomId = getRoomId(socket.userId, receiverId);
        const msg = await Message.create({ sender: socket.userId, receiver: receiverId, content, roomId });
        const populated = await msg.populate('sender', 'name avatar');
        io.to(socket.userId).to(receiverId).emit('receive_message', populated);
      } catch (e) { console.error(e); }
    });

    // WebRTC Signaling
    socket.on('call_user', ({ to, offer, callerName }) => {
      io.to(to).emit('incoming_call', { from: socket.userId, offer, callerName });
    });
    socket.on('call_accepted', ({ to, answer }) => {
      io.to(to).emit('call_accepted', { answer });
    });
    socket.on('ice_candidate', ({ to, candidate }) => {
      io.to(to).emit('ice_candidate', { candidate });
    });
    socket.on('end_call', ({ to }) => {
      io.to(to).emit('call_ended');
    });

    socket.on('disconnect', () => {
      onlineUsers.delete(socket.userId);
      io.emit('online_users', Array.from(onlineUsers.keys()));
    });
  });
};
