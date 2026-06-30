const db = require('../db');

// Create a new incident (Used by RPA & Manual Upload)
exports.createIncident = async (req, res) => {
    const { title, raw_content, source_type, department, priority, tags } = req.body;
    console.log("Bot sent this body:", req.body);
    
    // If a file was uploaded, we use its filename as a basic hash/identifier for now
    const file_hash = req.body.file_hash || (req.file ? req.file.filename : null);
    
    // If no raw_content was typed, but a file was uploaded, note it
    const finalContent = raw_content || (req.file ? `File uploaded: ${req.file.originalname}` : 'No content provided.');

    try {
        if (file_hash) {
            const [existing] = await db.execute('SELECT id FROM incidents WHERE file_hash = ?', [file_hash]);
            if (existing.length > 0) return res.status(400).json({ msg: 'Duplicate incident detected within 14 days.' });
        }

        const [result] = await db.execute(
            'INSERT INTO incidents (title, raw_content, source_type, file_hash, created_by, department, priority, tags) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [title || 'Untitled Incident', finalContent, source_type || 'Document', file_hash, req.user.id, department || null, priority || 'Medium', tags || null]
        );
        res.status(201).json({ msg: 'Incident created successfully', id: result.insertId });
    } catch (err) {
        console.error("BACKEND UPLOAD ERROR:", err);
        // This will send the exact MySQL error directly to your React popup!
        res.status(500).json({ msg: err.sqlMessage || 'Server Error: Check backend terminal' });
    }
};

// Get all incidents (For the React Viewer Dashboard)
exports.getIncidents = async (req, res) => {
    try {
        const { status, search, startDate, endDate, tag, creator_id } = req.query;
        let query = 'SELECT * FROM incidents WHERE 1=1';
        let params = [];

        if (status) {
            query += ' AND status = ?';
            params.push(status);
        }
        if (search) {
            query += ' AND (title LIKE ? OR raw_content LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }
        if (startDate && endDate) {
            query += ' AND created_at BETWEEN ? AND ?';
            params.push(startDate, endDate);
        }
        if (tag) {
            query += ' AND tags LIKE ?';
            params.push(`%${tag}%`);
        }
        if (creator_id) {
            query += ' AND created_by = ?';
            params.push(creator_id);
        }

        query += ' ORDER BY created_at DESC';
        const [incidents] = await db.execute(query, params);
        res.json(incidents);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

// Get single incident details including history (Phase 3 & 6)
exports.getIncidentById = async (req, res) => {
    const incidentId = req.params.id;
    try {
        const [incident] = await db.execute('SELECT * FROM incidents WHERE id = ?', [incidentId]);
        if (incident.length === 0) return res.status(404).json({ msg: 'Incident not found' });

        const [history] = await db.execute(
            'SELECT * FROM status_history WHERE incident_id = ? ORDER BY id DESC', 
            [incidentId]
        );

        res.json({ incident: incident[0], history });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

// Update an incident's status (Draft -> Reviewed -> Published)
exports.updateStatus = async (req, res) => {
    const { status } = req.body;
    const incidentId = req.params.id;

    try {
        // Get old status for the history log
        const [current] = await db.execute('SELECT status FROM incidents WHERE id = ?', [incidentId]);
        if (current.length === 0) return res.status(404).json({ msg: 'Incident not found' });
        
        const oldStatus = current[0].status;

        // Update the incident
        await db.execute('UPDATE incidents SET status = ? WHERE id = ?', [status, incidentId]);

        // Log the versioning history
        await db.execute(
            'INSERT INTO status_history (incident_id, old_status, new_status, changed_by) VALUES (?, ?, ?, ?)',
            [incidentId, oldStatus, status, req.user.id]
        );

        res.json({ msg: `Status updated to ${status}` });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

// Delete an incident
exports.deleteIncident = async (req, res) => {
    const incidentId = req.params.id;
    try {
        // Delete history first to avoid foreign key constraint errors
        await db.execute('DELETE FROM status_history WHERE incident_id = ?', [incidentId]);
        const [result] = await db.execute('DELETE FROM incidents WHERE id = ?', [incidentId]);
        
        if (result.affectedRows === 0) return res.status(404).json({ msg: 'Incident not found' });
        res.json({ msg: 'Incident deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

// Update incident details (Title & Content)
exports.updateIncident = async (req, res) => {
    const incidentId = req.params.id;
    const { title, raw_content, remove_file, department, priority, tags } = req.body;
    try {
        let query = 'UPDATE incidents SET title = ?, raw_content = ?, department = ?, priority = ?, tags = ?';
        let params = [title, raw_content, department || null, priority || 'Medium', tags || null];
        let newFileHash;

        // Check if user uploaded a new file or requested to remove the existing one
        if (req.file) {
            newFileHash = req.file.filename;
            query += ', file_hash = ?';
            params.push(newFileHash);
        } else if (remove_file === 'true') {
            query += ', file_hash = NULL';
            newFileHash = null;
        }

        query += ' WHERE id = ?';
        params.push(incidentId);

        const [result] = await db.execute(query, params);
        
        if (result.affectedRows === 0) return res.status(404).json({ msg: 'Incident not found' });
        res.json({ 
            msg: 'Incident updated successfully',
            new_file_hash: req.file ? newFileHash : (remove_file === 'true' ? null : undefined)
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

// Update incident status to 'Processed' by filename
exports.updateStatusByFilename = async (req, res) => {
    try {
        const { filename } = req.params;
        
        const [result] = await db.execute(
            "UPDATE incidents SET status = 'Processed' WHERE file_hash = ?",
            [filename]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ msg: 'No incident found with that filename.' });
        }

        res.json({ msg: 'Incident status updated to Processed successfully.' });
    } catch (err) {
        console.error("Database error updating status by filename:", err);
        res.status(500).json({ msg: 'Server Error: Unable to update incident status.' });
    }
};