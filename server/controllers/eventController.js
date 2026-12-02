import { db } from '../config/database.js';
import { successResponse } from '../utils/responseHandler.js';

export const getEvents = async (req, res, next) => {
  try {
    const { machine_id, event_type, startDate, endDate, limit = 50 } = req.query;

    let events = await db.find('machine_events');

    if (machine_id) {
      events = events.filter(e => e.machine_id === machine_id);
    }

    if (event_type) {
      events = events.filter(e =>
        e.current_status.toLowerCase() === event_type.toLowerCase() ||
        e.previous_status.toLowerCase() === event_type.toLowerCase() ||
        e.event_reason.toLowerCase().includes(event_type.toLowerCase())
      );
    }

    if (startDate) {
      const s = new Date(startDate).getTime();
      events = events.filter(e => new Date(e.timestamp).getTime() >= s);
    }

    if (endDate) {
      const end = new Date(endDate).getTime();
      events = events.filter(e => new Date(e.timestamp).getTime() <= end);
    }

    // Sort newest first
    events.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    return successResponse(res, events.slice(0, parseInt(limit)), 'Machine events retrieved successfully.');
  } catch (err) {
    next(err);
  }
};
