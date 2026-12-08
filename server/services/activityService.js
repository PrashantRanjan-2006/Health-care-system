import { ActivityLog } from '../models/ActivityLog.js';

export async function logActivity({ actor, action, targetType = '', targetId = '', details = '', req = null }) {
  try {
    await ActivityLog.create({
      actor: actor?._id || actor?.id || null,
      actorEmail: actor?.email || 'system',
      actorRole: actor?.role || 'system',
      action,
      targetType,
      targetId: targetId ? String(targetId) : '',
      details,
      ipAddress: req?.ip || '',
    });
  } catch {
    // Never fail primary request because of audit logging
  }
}
