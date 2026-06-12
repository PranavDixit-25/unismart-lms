import Schedule from '../models/Schedule.js';

// POST /api/schedule
export const createSchedule = async (req, res) => {
  try {
    const { facultyId, date, startTime, endTime, course, room } = req.body;
    const schedule = new Schedule({
      facultyId,
      date,
      startTime,
      endTime,
      course,
      room
    });
    await schedule.save();
    res.status(201).json({ success: true, schedule });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// GET /api/schedule
export const getSchedules = async (req, res) => {
  try {
    const { facultyId, date } = req.query;
    const query = {};

    if (facultyId) {
      query.facultyId = facultyId;
    } else if (req.user && req.user.role === 'faculty') {
      query.facultyId = req.user._id;
    }

    if (date) {
      query.date = date;
    }

    const schedules = await Schedule.find(query).sort({ startTime: 1 });
    res.json({ success: true, schedules });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/schedule/:id
export const deleteSchedule = async (req, res) => {
  try {
    const schedule = await Schedule.findByIdAndDelete(req.params.id);
    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Schedule not found' });
    }
    res.json({ success: true, message: 'Schedule deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
