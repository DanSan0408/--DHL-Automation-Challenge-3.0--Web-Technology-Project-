import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './upload.css';

const Upload = () => {
    const [formData, setFormData] = useState({ title: '', source_type: 'Document', raw_content: '', priority: 'Medium', tags: '' });
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    const handleFileChange = (e) => setFile(e.target.files[0]);

    const onSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        // We must use FormData instead of standard JSON because we are sending a physical file
        const data = new FormData();
        data.append('title', formData.title);
        data.append('source_type', formData.source_type);
        data.append('raw_content', formData.raw_content);
        data.append('priority', formData.priority);
        data.append('tags', formData.tags);
        if (file) {
            data.append('incident_file', file);
        }

        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5000/api/incidents', data, {
                headers: { 
                    'x-auth-token': token,
                    'Content-Type': 'multipart/form-data'
                }
            });
            alert('Incident Draft created successfully!');
            navigate('/dashboard');
        } catch (err) {
            alert(err.response?.data?.msg || 'Error creating incident');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="upload-container">
            <div className="upload-header">
                <h1>Create Incident Record</h1>
                <button className="back-btn" onClick={() => navigate('/dashboard')}>Back to Console</button>
            </div>

            <form className="upload-card" onSubmit={onSubmit}>
                <div className="form-group">
                    <label>Incident Title</label>
                    <input type="text" name="title" value={formData.title} onChange={handleInputChange} placeholder="e.g., Damaged Parcel in Subang" required />
                </div>

                <div className="form-group">
                    <label>Source Channel</label>
                    <select name="source_type" value={formData.source_type} onChange={handleInputChange}>
                        <option value="Document">Standard Document</option>
                        <option value="Email">Email inboxes</option>
                        <option value="Telegram/Teams">Telegram/Teams chat messages</option>
                        <option value="Phone">Phone call notes</option>
                        <option value="Image/Screenshot">Images/screenshots of damaged packages</option>
                        <option value="Handwritten">Handwritten instructions from warehouse</option>
                    </select>
                </div>

                <div className="form-group">
                    <label>Raw Text (Optional if uploading file)</label>
                    <textarea name="raw_content" value={formData.raw_content} onChange={handleInputChange} placeholder="Paste messy chat logs or notes here..."></textarea>
                </div>

                <div className="form-group">
                    <label>Priority</label>
                    <select name="priority" value={formData.priority} onChange={handleInputChange}>
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                        <option value="Critical">Critical</option>
                    </select>
                </div>

                <div className="form-group">
                    <label>Tags</label>
                    <input type="text" name="tags" value={formData.tags} onChange={handleInputChange} placeholder="e.g., Late, Damaged, System Error" />
                    <small style={{ color: '#666', display: 'block', marginTop: '4px' }}>Separate multiple tags with commas.</small>
                </div>

                <div className="form-group">
                    <label>Upload Attachment (.txt, .pdf, .docx, .png, .jpg)</label>
                    <div className="file-drop-area" onClick={() => document.getElementById('fileUpload').click()}>
                        <span className="file-label">
                            {file ? `Selected: ${file.name}` : 'Click to browse files or images'}
                        </span>
                        {/* Notice we added image formats to the accept attribute below */}
                        <input 
                            type="file" 
                            id="fileUpload" 
                            accept=".txt,.pdf,.docx,.png,.jpg,.jpeg" 
                            onChange={handleFileChange} 
                        />
                    </div>
                </div>

                <button type="submit" className="submit-btn" disabled={loading}>
                    {loading ? 'Processing...' : 'Save as Draft'}
                </button>
            </form>
        </div>
    );
};

export default Upload;