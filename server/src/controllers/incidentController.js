const Incident = require('../models/Incident');
const { SEVERITIES, STATUSES } = require('../models/Incident');
const Comment = require('../models/Comment');
const { ApiError } = require('../middleware/errorHandler');

const ALLOWED_FIELDS = ['title', 'description', 'service', 'severity', 'status', 'assignee'];

const pickAllowed = (body) => {
  const result = {};
  for (const key of ALLOWED_FIELDS) {
    if (body[key] !== undefined) {
      result[key] = body[key];
    }
  }
  if (result.assignee === '') {
    result.assignee = 'Unassigned';
  }
  return result;
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const listIncidents = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
    const { status, severity, search } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (severity) filter.severity = severity;
    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { service: regex },
        { assignee: regex },
      ];
    }

    const skip = (page - 1) * limit;

    const [incidents, total] = await Promise.all([
      Incident.find(filter)
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Incident.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: incidents,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(Math.ceil(total / limit), 1),
      },
    });
  } catch (err) {
    next(err);
  }
};

const createIncident = async (req, res, next) => {
  try {
    const payload = {
      ...pickAllowed(req.body),
      createdBy: req.user._id,
    };

    const incident = await Incident.create(payload);
    await incident.populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      data: incident,
    });
  } catch (err) {
    next(err);
  }
};

const getIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id).populate(
      'createdBy',
      'name email'
    );
    if (!incident) {
      return next(new ApiError(404, 'Incident not found'));
    }

    res.status(200).json({
      success: true,
      data: incident,
    });
  } catch (err) {
    next(err);
  }
};

const updateIncident = async (req, res, next) => {
  try {
    const updates = pickAllowed(req.body);
    if (Object.keys(updates).length === 0) {
      return next(new ApiError(400, 'No valid fields provided for update'));
    }

    const incident = await Incident.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate('createdBy', 'name email');

    if (!incident) {
      return next(new ApiError(404, 'Incident not found'));
    }

    res.status(200).json({
      success: true,
      data: incident,
    });
  } catch (err) {
    next(err);
  }
};

const deleteIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findByIdAndDelete(req.params.id);
    if (!incident) {
      return next(new ApiError(404, 'Incident not found'));
    }

    await Comment.deleteMany({ incident: incident._id });

    res.status(200).json({
      success: true,
      message: 'Incident deleted',
    });
  } catch (err) {
    next(err);
  }
};

const getIncidentStats = async (req, res, next) => {
  try {
    const [statusAgg, severityAgg, total, recent] = await Promise.all([
      Incident.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Incident.aggregate([{ $group: { _id: '$severity', count: { $sum: 1 } } }]),
      Incident.countDocuments(),
      Incident.find()
        .select('title service severity status assignee createdAt')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
    for (const row of statusAgg) {
      if (row._id in byStatus) byStatus[row._id] = row.count;
    }

    const bySeverity = Object.fromEntries(SEVERITIES.map((s) => [s, 0]));
    for (const row of severityAgg) {
      if (row._id in bySeverity) bySeverity[row._id] = row.count;
    }

    res.status(200).json({
      success: true,
      data: {
        total,
        byStatus,
        bySeverity,
        recent,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listIncidents,
  createIncident,
  getIncident,
  updateIncident,
  deleteIncident,
  getIncidentStats,
};
