const { body } = require('express-validator');

const createCommentRules = [
  body('body')
    .trim()
    .notEmpty()
    .withMessage('Comment text is required')
    .isLength({ max: 1000 })
    .withMessage('Comment cannot exceed 1000 characters'),
];

module.exports = { createCommentRules };
