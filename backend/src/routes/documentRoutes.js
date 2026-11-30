const express = require('express');
const router = express.Router({ mergeParams: true });
const documentController = require('../controllers/documentController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

router.use(authMiddleware);

router.post('/', upload.single('document'), documentController.upload);
router.get('/', documentController.list);
router.get('/:documentId/download', documentController.getDownloadUrl);
router.delete('/:documentId', documentController.delete);

module.exports = router;
