import AuditLog from '../models/AuditLog.js';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MAX_LIMIT = 100;

function parseDateParam(value) {
  if (!DATE_REGEX.test(value)) return null;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return null;
  if (parsed.toISOString().slice(0, 10) !== value) return null;
  return parsed;
}

/**
 * GET /api/admin/audit-logs
 * Retrieves paginated, filtered platform audit logs for Super Admin.
 */
export const listAuditLogs = async (req, res) => {
  try {
    const {
      page: rawPage = '1',
      limit: rawLimit = '20',
      dateFrom,
      dateTo,
      actor,
      category,
      action,
    } = req.query;

    const page = Number.parseInt(rawPage, 10);
    const limit = Number.parseInt(rawLimit, 10);

    if (!Number.isInteger(page) || page < 1) {
      return res.status(400).json({ message: 'Invalid page parameter' });
    }
    if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
      return res
        .status(400)
        .json({ message: `limit must be between 1 and ${MAX_LIMIT}` });
    }

    const filter = {};

    if (dateFrom || dateTo) {
      const from = dateFrom ? parseDateParam(dateFrom) : null;
      const to = dateTo ? parseDateParam(dateTo) : null;

      if ((dateFrom && !from) || (dateTo && !to)) {
        return res
          .status(400)
          .json({ message: 'Invalid date format. Expected YYYY-MM-DD' });
      }
      if (from && to && to < from) {
        return res
          .status(400)
          .json({ message: 'dateTo cannot be earlier than dateFrom' });
      }

      filter.createdAt = {};
      if (from) filter.createdAt.$gte = from;
      if (to) {
        const endOfDay = new Date(to);
        endOfDay.setUTCHours(23, 59, 59, 999);
        filter.createdAt.$lte = endOfDay;
      }
    }

    if (actor) {
      filter.actorId = String(actor).trim();
    }
    if (category) {
      filter.category = String(category).trim();
    }
    if (action) {
      filter.action = String(action).trim();
    }

    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      AuditLog.find(filter)
        .select('actorId actorRole actorEmail action category targetType targetId createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      AuditLog.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: records,
      pagination: {
        page,
        limit,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error('Error fetching audit logs:', err.message);
    return res.status(500).json({
      message: 'Failed to load audit logs',
    });
  }
};
