const Message = require('../models/Message');
const Notification = require('../models/Notification');
const User = require('../models/User');
const mongoose = require('mongoose');

// @desc    Send a message
// @route   POST /api/messages
// @access  Private
const sendMessage = async (req, res) => {
  try {
    const { recipientId, content } = req.body;
    const senderId = req.user.id;

    if (!recipientId || !content || content.trim() === '') {
      return res.status(400).json({ message: 'Recipient and message content are required' });
    }

    // Validate recipientId is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(recipientId)) {
      return res.status(400).json({ message: 'Invalid recipient ID' });
    }

    if (senderId.toString() === recipientId.toString()) {
      return res.status(400).json({ message: 'Cannot send message to yourself' });
    }

    // Check if recipient exists
    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({ message: 'Recipient not found' });
    }

    // Create message
    const message = await Message.create({
      sender: senderId,
      recipient: recipientId,
      content: content.trim(),
    });

    // Create notification for recipient
    await Notification.create({
      user: recipientId,
      type: 'message',
      message: message._id,
      fromUser: senderId,
    });

    // Populate sender info
    await message.populate('sender', 'username avatar');
    await message.populate('recipient', 'username avatar');

    res.status(201).json(message);
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get conversation between two users
// @route   GET /api/messages/conversation/:userId
// @access  Private
const getConversation = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user.id;

    // Validate userId is a valid ObjectId
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }

    // Check if user exists
    const targetUser = await User.findById(userId);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const messages = await Message.find({
      $or: [
        { sender: currentUserId, recipient: userId },
        { sender: userId, recipient: currentUserId }
      ]
    })
    .populate('sender', 'username avatar')
    .populate('recipient', 'username avatar')
    .sort({ createdAt: 1 });

    // Mark messages as read
    await Message.updateMany(
      { sender: userId, recipient: currentUserId, read: false },
      { read: true, readAt: new Date() }
    );

    res.status(200).json(messages);
  } catch (error) {
    console.error('Error getting conversation:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all conversations for current user
// @route   GET /api/messages/conversations
// @access  Private
const getConversations = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get distinct conversation partners
    const sentMessages = await Message.find({ sender: userId })
      .populate('recipient', 'username avatar')
      .sort({ createdAt: -1 });

    const receivedMessages = await Message.find({ recipient: userId })
      .populate('sender', 'username avatar')
      .sort({ createdAt: -1 });

    // Combine and get unique users
    const conversationMap = new Map();

    // Process sent messages
    sentMessages.forEach(msg => {
      const partnerId = msg.recipient._id.toString();
      if (!conversationMap.has(partnerId)) {
        conversationMap.set(partnerId, {
          user: msg.recipient,
          lastMessage: msg,
          unreadCount: 0,
        });
      }
    });

    // Process received messages
    receivedMessages.forEach(msg => {
      const partnerId = msg.sender._id.toString();
      if (!conversationMap.has(partnerId)) {
        conversationMap.set(partnerId, {
          user: msg.sender,
          lastMessage: msg,
          unreadCount: msg.read ? 0 : 1,
        });
      } else {
        const conv = conversationMap.get(partnerId);
        if (new Date(msg.createdAt) > new Date(conv.lastMessage.createdAt)) {
          conv.lastMessage = msg;
        }
        if (!msg.read) {
          conv.unreadCount = (conv.unreadCount || 0) + 1;
        }
      }
    });

    const conversations = Array.from(conversationMap.values())
      .sort((a, b) => new Date(b.lastMessage.createdAt) - new Date(a.lastMessage.createdAt));

    res.status(200).json(conversations);
  } catch (error) {
    console.error('Error getting conversations:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  sendMessage,
  getConversation,
  getConversations,
};

