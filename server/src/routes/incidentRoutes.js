const express = require('express');
const {
  listIncidents,
  createIncident,
  getIncident,
  updateIncident,
  deleteIncident,
  getIncidentStats,
} = require('../controllers/incidentController');
const {
  listComments,
  createComment,
} = require('../controllers/commentController');
const {
  createIncidentRules,
  updateIncidentRules,
  listIncidentRules,
} = require('../validators/incidentValidator');
const { createCommentRules } = require('../validators/commentValidator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', listIncidentRules, validate, listIncidents);
router.post('/', createIncidentRules, validate, createIncident);
router.get('/stats', getIncidentStats);
router.get('/:id', getIncident);
router.patch('/:id', updateIncidentRules, validate, updateIncident);
router.delete('/:id', deleteIncident);

router.get('/:id/comments', listComments);
router.post('/:id/comments', createCommentRules, validate, createComment);

module.exports = router;
