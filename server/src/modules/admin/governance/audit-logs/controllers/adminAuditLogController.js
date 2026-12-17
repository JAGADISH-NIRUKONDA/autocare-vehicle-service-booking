import AuditLog from '../models/AuditLog.js';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MAX_LIMIT = 100;
const MAX_EXPORT_ROWS = 5000;
const SENSITIVE_KEYS = new Set(['password', 'token', 'secret', 'apikey', 'api_key', 'authorization']);

function redactSensitive(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(redactSensitive);
  const clean = {};
  for (const [k, v] of Object.entries(obj)) {
    if (SENSITIVE_KEYS.has(k.toLowerCase())) {
      clean[k] = '[REDACTED]';
    } else if (v && typeof v === 'object') {
      clean[k] = redactSensitive(v);
    } else {
      clean[k] = v;
    }
  }
  return clean;
}

function escapeCsvCell(value) {
  const str = value == null ? '' : String(value);
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

function buildAuditFilter(query) {
  const { dateFrom, dateTo, actor, category, action } = query;
  const filter = {};

  if (dateFrom || dateTo) {
    const from = dateFrom ? parseDateParam(dateFrom) : null;
    const to = dateTo ? parseDateParam(dateTo) : null;

    if ((dateFrom && !from) || (dateTo && !to)) {
      return { error: 'Invalid date format. Expected YYYY-MM-DD' };
    }
    if (from && to && to < from) {
      return { error: 'dateTo cannot be earlier than dateFrom' };
    }

    filter.createdAt = {};
    if (from) filter.createdAt.$gte = from;
    if (to) {
      const endOfDay = new Date(to);
      endOfDay.setUTCHours(23, 59, 59, 999);
      filter.createdAt.$lte = endOfDay;
    }
  }

  if (actor) filter.actorId = String(actor).trim();
  if (category) filter.category = String(category).trim();
  if (action) filter.action = String(action).trim();

  return { filter };
}

function parseDateParam(value) {
  if (!DATE_REGEX.test(value)) return null;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return null;
  if (parsed.toISOString().slice(0, 10) !== value) return null;
  return parsed;
}

/**
 * GET /api/admin/audit-logs/:id
 * Retrieves a single audit log record with redacted metadata.
 */
export const getAuditLogById = async (req, res) => {
  try {
    const record = await AuditLog.findById(req.params.id)
      .select('actorId actorRole actorEmail action category targetType targetId metadata createdAt')
      .lean();

    if (!record) {
      return res.status(404).json({ message: 'Audit log record not found' });
    }

    return res.status(200).json({
      success: true,
      data: {
        ...record,
        metadata: redactSensitive(record.metadata),
      },
    });
  } catch (err) {
    console.error('Error fetching audit log detail:', err.message);
    return res.status(500).json({ message: 'Failed to load audit log detail' });
  }
};

/**
 * GET /api/admin/audit-logs/export
 * Exports filtered audit logs as a formula-safe CSV file.
 */
export const exportAuditLogsCsv = async (req, res) => {
  try {
    const { filter, error } = buildAuditFilter(req.query);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const records = await AuditLog.find(filter)
      .select('actorId actorRole actorEmail action category targetType targetId createdAt')
      .sort({ createdAt: -1 })
      .limit(MAX_EXPORT_ROWS)
      .lean();

    const headers = [
      'Timestamp',
      'Actor ID',
      'Actor Role',
      'Actor Email',
      'Action',
      'Category',
      'Target Type',
      'Target ID',
    ];

    const rows = records.map((r) => [
      r.createdAt ? new Date(r.createdAt).toISOString() : '',
      r.actorId || '',
      r.actorRole || '',
      r.actorEmail || '',
      r.action || '',
      r.category || '',
      r.targetType || '',
      r.targetId || '',
    ]);

    const csv = [
      headers.map(escapeCsvCell).join(','),
      ...rows.map((row) => row.map(escapeCsvCell).join(',')),
    ].join('\r\n');

    const dateStamp = new Date().toISOString().slice(0, 10);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="autocare-audit-logs-${dateStamp}.csv"`
    );
    return res.status(200).send(csv);
  } catch (err) {
    console.error('Error exporting audit logs:', err.message);
    return res.status(500).json({ message: 'Failed to export audit logs' });
  }
};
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
