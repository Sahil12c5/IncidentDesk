const { body, query } = require('express-validator');
const { SEVERITIES, STATUSES } = require('../models/Incident');

const createIncidentRules = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 3, max: 120 })
    .withMessage('Title must be between 3 and 120 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 10 })
    .withMessage('Description must be at least 10 characters'),
  body('service')
    .trim()
    .notEmpty()
    .withMessage('Service is required')
    .isLength({ max: 60 })
    .withMessage('Service cannot exceed 60 characters'),
  body('severity')
    .optional()
    .isIn(SEVERITIES)
    .withMessage(`Severity must be one of: ${SEVERITIES.join(', ')}`),
  body('status')
    .optional()
    .isIn(STATUSES)
    .withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
  body('assignee')
    .optional()
    .trim()
    .isLength({ max: 60 })
    .withMessage('Assignee cannot exceed 60 characters'),
];

const updateIncidentRules = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage('Title must be between 3 and 120 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10 })
    .withMessage('Description must be at least 10 characters'),
  body('service')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Service cannot be empty')
    .isLength({ max: 60 })
    .withMessage('Service cannot exceed 60 characters'),
  body('severity')
    .optional()
    .isIn(SEVERITIES)
    .withMessage(`Severity must be one of: ${SEVERITIES.join(', ')}`),
  body('status')
    .optional()
    .isIn(STATUSES)
    .withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
  body('assignee')
    .optional()
    .trim()
    .isLength({ max: 60 })
    .withMessage('Assignee cannot exceed 60 characters'),
];

const listIncidentRules = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),
  query('status')
    .optional({ values: 'falsy' })
    .isIn(STATUSES)
    .withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
  query('severity')
    .optional({ values: 'falsy' })
    .isIn(SEVERITIES)
    .withMessage(`Severity must be one of: ${SEVERITIES.join(', ')}`),
  query('search')
    .optional()
    .isString()
    .withMessage('Search must be a string')
    .isLength({ max: 100 })
    .withMessage('Search cannot exceed 100 characters'),
];

module.exports = {
  createIncidentRules,
  updateIncidentRules,
  listIncidentRules,
};
