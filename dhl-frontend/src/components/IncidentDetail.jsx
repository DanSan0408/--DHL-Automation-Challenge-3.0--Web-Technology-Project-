import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './IncidentDetail.css';

const IncidentDetail = () => {
    const { id } = useParams();
    const [incidentData, setIncidentData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({ title: '', raw_content: '', priority: 'Medium', tags: '' });
    const [newFile, setNewFile] = useState(null);
    const [removeFile, setRemoveFile] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchIncident = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await axios.get(`http://localhost:5000/api/incidents/${id}`, {
                    headers: { 'x-auth-token': token }
                });
                setIncidentData(res.data);
                setEditForm({ 
                    title: res.data.incident.title || '', 
                    raw_content: res.data.incident.raw_content || '',
                    priority: res.data.incident.priority || 'Medium',
                    tags: res.data.incident.tags || ''
                });
            } catch (err) {
                console.error("Failed to load incident:", err);
                if (err.response?.status === 401) {
                    localStorage.removeItem('token');
                    navigate('/');
                } else if (err.response?.status === 404) {
                    // If the backend returned a specific message, show it. Otherwise warn about the route.
                    setErrorMsg(err.response.data?.msg || "Backend route not found. Did you restart your Node server?");
                } else {
                    setErrorMsg("A server error occurred. Check backend terminal.");
                }
            } finally {
                setLoading(false);
            }
        };
        
        fetchIncident();
    }, [id, navigate]);

    const handleSave = async () => {
        try {
            const token = localStorage.getItem('token');
            const formData = new FormData();
            formData.append('title', editForm.title);
            formData.append('raw_content', editForm.raw_content);
            formData.append('priority', editForm.priority);
            formData.append('tags', editForm.tags);
            if (newFile) formData.append('incident_file', newFile);
            if (removeFile) formData.append('remove_file', 'true');

            const res = await axios.put(`http://localhost:5000/api/incidents/${id}`, formData, {
                headers: { 
                    'x-auth-token': token,
                    'Content-Type': 'multipart/form-data'
                }
            });
            setIncidentData(prev => ({
                ...prev,
                incident: { 
                    ...prev.incident, 
                    title: editForm.title,
                    raw_content: editForm.raw_content,
                    priority: editForm.priority,
                    tags: editForm.tags,
                    file_hash: res.data.new_file_hash !== undefined ? res.data.new_file_hash : prev.incident.file_hash 
                }
            }));
            setNewFile(null);
            setRemoveFile(false);
            setIsEditing(false);
        } catch (err) {
            console.error(err);
            alert('Failed to update incident: ' + (err.response?.data?.msg || err.message));
        }
    };

    const handleDelete = async () => {
        if (!window.confirm("Are you sure you want to delete this incident?")) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:5000/api/incidents/${id}`, {
                headers: { 'x-auth-token': token }
            });
            navigate('/dashboard'); // Navigate back to dashboard
        } catch (err) {
            console.error(err);
            alert('Failed to delete incident: ' + (err.response?.data?.msg || err.message));
        }
    };

    if (loading) return <div className="page-shell"><div className="page-shell__inner"><div className="detail-state">Loading incident...</div></div></div>;
    if (errorMsg) return <div className="page-shell"><div className="page-shell__inner"><div className="detail-state detail-state--error">{errorMsg}</div></div></div>;
    if (!incidentData || !incidentData.incident) return <div className="page-shell"><div className="page-shell__inner"><div className="detail-state detail-state--error">Incident not found.</div></div></div>;

    const { incident, history } = incidentData;

    // Helper to determine file type for rendering
    const isImage = incident.file_hash && incident.file_hash.match(/\.(jpeg|jpg|gif|png)$/i);
    const isPdfOrText = incident.file_hash && incident.file_hash.match(/\.(pdf|txt)$/i);
    const isDocx = incident.file_hash && incident.file_hash.match(/\.(docx|doc)$/i);
    const fileUrl = incident.file_hash ? `http://localhost:5000/uploads/${incident.file_hash}` : null;

    return (
        <div className="page-shell incident-page">
            <div className="page-shell__inner incident-layout">
                <div style={{ marginBottom: '1rem' }}>
                    <button onClick={() => navigate('/dashboard')} className="button button--ghost" style={{ paddingLeft: 0 }}>
                        &larr; Back to Dashboard
                    </button>
                </div>
                <section className="page-hero incident-hero">
                    <div className="incident-hero__content">
                        {isEditing ? (
                            <input
                                type="text"
                                className="incident-title-input"
                                value={editForm.title}
                                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                            />
                        ) : (
                            <h1 className="page-title incident-title">{incident.title}</h1>
                        )}
                        <p className="page-lead">
                            Incident ID #{incident.id} · Source channel {incident.source_type}
                            {incident.priority && ` · Priority: ${incident.priority}`}
                            {incident.tags && ` · Tags: ${incident.tags}`}
                        </p>
                    </div>

                    <div className="incident-hero__actions">
                        <span
                            className={`badge ${
                                incident.status === 'Draft'
                                    ? 'badge--draft'
                                    : incident.status === 'Reviewed'
                                        ? 'badge--reviewed'
                                        : 'badge--published'
                            }`}
                        >
                            {incident.status}
                        </span>

                        <div className="button-row incident-action-row">
                            {isEditing ? (
                                <>
                                    <button onClick={handleSave} className="button button--primary">
                                        Save changes
                                    </button>
                                    <button
                                        onClick={() => {
                                            setIsEditing(false);
                                            setNewFile(null);
                                            setRemoveFile(false);
                                        }}
                                        className="button button--secondary"
                                    >
                                        Cancel
                                    </button>
                                </>
                            ) : (
                                <button onClick={() => setIsEditing(true)} className="button button--secondary">
                                    Edit
                                </button>
                            )}
                            <button onClick={handleDelete} className="button button--danger">
                                Delete
                            </button>
                        </div>
                    </div>
                </section>

                <div className="incident-grid">
                    <div className="incident-main">
                        {isEditing && (
                            <section className="detail-card incident-section">
                                <div className="incident-section__heading">
                                    <h2>Metadata</h2>
                                    <p className="helper-text">Update the priority and tags manually.</p>
                                </div>
                                <div className="field" style={{ marginBottom: '1.5rem' }}>
                                    <label className="field__label">Priority</label>
                                    <select
                                        value={editForm.priority}
                                        onChange={(e) => setEditForm({ ...editForm, priority: e.target.value })}
                                        className="select"
                                        style={{ width: '100%' }}
                                    >
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                        <option value="Critical">Critical</option>
                                    </select>
                                </div>
                                <div className="field" style={{ marginBottom: '1rem' }}>
                                    <label className="field__label">Tags</label>
                                    <input
                                        type="text"
                                        placeholder="e.g., Late, Damaged, System Error"
                                        value={editForm.tags}
                                        onChange={(e) => setEditForm({ ...editForm, tags: e.target.value })}
                                        className="input"
                                        style={{ width: '100%' }}
                                    />
                                    <p className="helper-text" style={{ marginTop: '0.5rem' }}>Separate multiple tags with commas.</p>
                                </div>
                            </section>
                        )}
                        <section className="detail-card incident-section">
                            <div className="incident-section__heading">
                                <h2>Description / Raw Content</h2>
                                <p className="helper-text">The raw content helps preserve the original incident context.</p>
                            </div>

                            {isEditing ? (
                                <textarea
                                    className="textarea incident-textarea"
                                    rows="8"
                                    value={editForm.raw_content}
                                    onChange={(e) => setEditForm({ ...editForm, raw_content: e.target.value })}
                                />
                            ) : (
                                <p className="incident-copy">{incident.raw_content}</p>
                            )}
                        </section>

                        {(incident.file_hash || isEditing) && (
                            <section className="detail-card incident-section">
                                <div className="incident-section__heading">
                                    <h2>Attached File</h2>
                                    <p className="helper-text">Preview supported file types or download the attachment if needed.</p>
                                </div>

                                {isEditing ? (
                                    <div className="incident-upload-box">
                                        {incident.file_hash && !removeFile && !newFile ? (
                                            <div className="incident-upload-state">
                                                <p className="helper-text">
                                                    Current file: <strong>{incident.file_hash}</strong>
                                                </p>
                                                <button
                                                    onClick={() => setRemoveFile(true)}
                                                    className="button button--ghost"
                                                >
                                                    Remove current file
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="incident-upload-state">
                                                <p className="helper-text">Upload a new file to replace the existing attachment.</p>
                                                <input
                                                    type="file"
                                                    className="incident-file-input"
                                                    onChange={(e) => {
                                                        setNewFile(e.target.files[0]);
                                                        setRemoveFile(false);
                                                    }}
                                                />
                                                {(removeFile || newFile) && incident.file_hash && (
                                                    <button
                                                        onClick={() => {
                                                            setRemoveFile(false);
                                                            setNewFile(null);
                                                        }}
                                                        className="button button--link"
                                                    >
                                                        Cancel file change
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ) : incident.file_hash ? (
                                    <>
                                        <div className="incident-preview-shell">
                                            {isImage ? (
                                                <img src={fileUrl} alt="Attached evidence" className="incident-preview-image" />
                                            ) : isPdfOrText ? (
                                                <iframe src={fileUrl} title="Document viewer" className="incident-preview-frame" />
                                            ) : isDocx ? (
                                                <div className="incident-docx-note">
                                                    <p>Word documents (.docx) cannot be previewed natively in the browser.</p>
                                                    <a href={fileUrl} download className="button button--primary">
                                                        Download to view
                                                    </a>
                                                </div>
                                            ) : (
                                                <p className="helper-text">Preview not available for this file type.</p>
                                            )}
                                        </div>
                                        <div className="incident-download-row">
                                            <a href={fileUrl} download className="button button--link">
                                                Download attachment ↓
                                            </a>
                                        </div>
                                    </>
                                ) : null}
                            </section>
                        )}
                    </div>

                    <aside className="detail-card incident-section incident-history">
                        <div className="incident-section__heading">
                            <h2>Status History Timeline</h2>
                            <p className="helper-text">Track who changed the record and when.</p>
                        </div>

                        <div className="incident-timeline">
                            {history.map((log, index) => (
                                <div key={index} className="incident-timeline__item">
                                    <span className="incident-timeline__dot" />
                                    <h3>{log.old_status} → {log.new_status}</h3>
                                    <time>Changed by User {log.changed_by}</time>
                                </div>
                            ))}
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
};
export default IncidentDetail;