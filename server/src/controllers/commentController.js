const Comment = require('../models/Comment');
const Incident = require('../models/Incident');
const { ApiError } = require('../middleware/errorHandler');

const listComments = async (req, res, next) => {
  try {
    const exists = await Incident.exists({ _id: req.params.id });
    if (!exists) {
      return next(new ApiError(404, 'Incident not found'));
    }

    const comments = await Comment.find({ incident: req.params.id })
      .populate('author', 'name email')
      .sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      data: comments,
    });
  } catch (err) {
    next(err);
  }
};

const createComment = async (req, res, next) => {
  try {
    const exists = await Incident.exists({ _id: req.params.id });
    if (!exists) {
      return next(new ApiError(404, 'Incident not found'));
    }

    const comment = await Comment.create({
      incident: req.params.id,
      author: req.user._id,
      body: req.body.body,
    });
    await comment.populate('author', 'name email');

    res.status(201).json({
      success: true,
      data: comment,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { listComments, createComment };
