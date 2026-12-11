const studentsRepo = require('../repositories/students.repository');

async function getMe(req, res, next) {
  try {
    const profile = await studentsRepo.findByUserId(req.user.id);
    if (!profile) {
      return res.status(404).json({ error: 'Student profile not found' });
    }
    return res.status(200).json(profile);
  } catch (err) {
    return next(err);
  }
}

async function search(req, res, next) {
  try {
    const { branch, minCgpa } = req.query;
    if (minCgpa !== undefined && minCgpa !== '' && Number.isNaN(Number(minCgpa))) {
      return res.status(400).json({ error: 'minCgpa must be a valid number' });
    }
    const students = await studentsRepo.searchStudents({ branch, minCgpa });
    return res.status(200).json({ students });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getMe,
  search,
};
