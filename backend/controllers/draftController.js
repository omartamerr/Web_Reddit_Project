const Draft = require('../models/Draft');
const Community = require('../models/Community');

// Helper function to get time ago
const getTimeAgo = (date) => {
  const seconds = Math.floor((new Date() - date) / 1000);
  if (seconds < 60) return `${seconds} sec. ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min. ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr. ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 4) return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months > 1 ? 's' : ''} ago`;
  const years = Math.floor(days / 365);
  return `${years} year${years > 1 ? 's' : ''} ago`;
};

// @desc    Create or update a draft
// @route   POST /api/drafts
// @access  Private
const createDraft = async (req, res) => {
  try {
    const { title, content, image, community, draftId } = req.body;

    // If draftId is provided, update existing draft
    if (draftId) {
      const draft = await Draft.findById(draftId);
      if (!draft) {
        return res.status(404).json({ message: 'Draft not found' });
      }
      if (draft.author.toString() !== req.user.id) {
        return res.status(403).json({ message: 'Not authorized' });
      }

      // Find community if name is provided
      let communityId = null;
      if (community) {
        const communityDoc = await Community.findOne({ name: community });
        if (communityDoc) {
          communityId = communityDoc._id;
        }
      }

      draft.title = title || '';
      draft.content = content || '';
      draft.image = image || { url: null, publicId: null };
      draft.community = communityId;
      draft.status = 'editing';
      draft.updatedAt = new Date();

      await draft.save();

      const populatedDraft = await Draft.findById(draft._id)
        .populate('author', 'username')
        .populate('community', 'name');

      return res.status(200).json({
        ...populatedDraft.toObject(),
        timeAgo: getTimeAgo(populatedDraft.updatedAt),
      });
    }

    // Create new draft
    let communityId = null;
    if (community) {
      const communityDoc = await Community.findOne({ name: community });
      if (communityDoc) {
        communityId = communityDoc._id;
      }
    }

    const draft = await Draft.create({
      title: title || '',
      content: content || '',
      image: image || { url: null, publicId: null },
      author: req.user.id,
      community: communityId,
      status: 'editing',
    });

    const populatedDraft = await Draft.findById(draft._id)
      .populate('author', 'username')
      .populate('community', 'name');

    res.status(201).json({
      ...populatedDraft.toObject(),
      timeAgo: getTimeAgo(populatedDraft.createdAt),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all drafts for a user
// @route   GET /api/drafts
// @access  Private
const getDrafts = async (req, res) => {
  try {
    const drafts = await Draft.find({ author: req.user.id })
      .populate('author', 'username')
      .populate('community', 'name')
      .sort({ updatedAt: -1 })
      .limit(20);

    const formattedDrafts = drafts.map(draft => ({
      ...draft.toObject(),
      timeAgo: getTimeAgo(draft.updatedAt),
    }));

    res.status(200).json(formattedDrafts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get a single draft
// @route   GET /api/drafts/:id
// @access  Private
const getDraft = async (req, res) => {
  try {
    const draft = await Draft.findById(req.params.id)
      .populate('author', 'username')
      .populate('community', 'name');

    if (!draft) {
      return res.status(404).json({ message: 'Draft not found' });
    }

    if (draft.author._id.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.status(200).json({
      ...draft.toObject(),
      timeAgo: getTimeAgo(draft.updatedAt),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a draft
// @route   DELETE /api/drafts/:id
// @access  Private
const deleteDraft = async (req, res) => {
  try {
    const draft = await Draft.findById(req.params.id);

    if (!draft) {
      return res.status(404).json({ message: 'Draft not found' });
    }

    if (draft.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Draft.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: 'Draft deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createDraft,
  getDrafts,
  getDraft,
  deleteDraft,
};

