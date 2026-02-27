const express  = require('express');
const router   = express.Router();
const { protect } = require('../middleware/auth');
const Message  = require('../models/Message');

const getRoomId = (a, b) => [a, b].sort().join('_');

// Get conversation history
router.get('/:userId', protect, async (req, res) => {
  try {
    const roomId = getRoomId(req.user._id.toString(), req.params.userId);
    const messages = await Message.find({ roomId })
      .populate('sender', 'name avatar')
      .populate('receiver', 'name avatar')
      .sort({ createdAt: 1 });
    res.json(messages);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Get all conversations (list of users chatted with)
router.get('/', protect, async (req, res) => {
  try {
    const msgs = await Message.find({
      $or: [{ sender: req.user._id }, { receiver: req.user._id }]
    }).sort({ createdAt: -1 });
    const seen = new Set();
    const convos = [];
    for (const m of msgs) {
      const other = m.sender.toString() === req.user._id.toString() ? m.receiver.toString() : m.sender.toString();
      if (!seen.has(other)) { seen.add(other); convos.push(other); }
    }
    res.json(convos);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
module.exports.getRoomId = getRoomId;
