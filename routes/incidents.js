const express = require('express');
const router = express.Router();
const multer = require('multer');
const auth = require('../middleware/auth');
const path = require('path');
const { createIncident, getIncidents, updateStatus, getIncidentById, deleteIncident, updateIncident, updateStatusByFilename } = require('../controllers/incidentController');

// Configure Multer to keep the original file extension
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// Note the addition of upload.single('incident_file')
router.post('/', auth, upload.single('incident_file'), createIncident);
router.get('/', auth, getIncidents);
router.patch('/:id/status', auth, updateStatus);
router.get('/:id', auth, getIncidentById);
router.delete('/:id', auth, deleteIncident);
router.put('/:id', auth, upload.single('incident_file'), updateIncident);

// RPA Route to update status by filename
router.put('/update-status/:filename', updateStatusByFilename);

module.exports = router;