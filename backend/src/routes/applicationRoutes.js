const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/applicationController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

router.use(authMiddleware);

router.post('/', applicationController.create);
router.get('/', applicationController.list);
router.get('/:id', applicationController.getById);
router.patch('/:id', applicationController.update);
router.post('/:id/validate', applicationController.validate);
router.post('/:id/submit', applicationController.submit);
router.get('/:id/history', applicationController.getHistory);
router.post('/:id/review', requireRole('EMPLOYEE'), applicationController.review);

module.exports = router;
