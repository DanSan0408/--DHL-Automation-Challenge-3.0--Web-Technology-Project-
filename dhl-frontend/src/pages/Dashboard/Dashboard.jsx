import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

const Dashboard = () => {
    const [incidents, setIncidents] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [tagFilter, setTagFilter] = useState('');
    const [dateFromFilter, setDateFromFilter] = useState('');
    const [dateToFilter, setDateToFilter] = useState('');
    const [creatorFilter, setCreatorFilter] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchIncidents();
    }, []);

    const fetchIncidents = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/incidents', {
                headers: { 'x-auth-token': token }
            });
            setIncidents(res.data);
        } catch (err) {
            console.error(err);
            if (err.response?.status === 401) handleLogout();
        }
    };

    // Updated: Now accepts the explicit target status
    const updateStatus = async (id, targetStatus) => {
        try {
            const token = localStorage.getItem('token');
            await axios.patch(`http://localhost:5000/api/incidents/${id}/status`, 
                { status: targetStatus },
                { headers: { 'x-auth-token': token } }
            );
            fetchIncidents(); 
        } catch (err) {
            alert('Failed to update status');
        }
    };

    const deleteIncident = async (id) => {
        if (!window.confirm("Are you sure you want to delete this incident?")) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:5000/api/incidents/${id}`, {
                headers: { 'x-auth-token': token }
            });
            fetchIncidents();
        } catch (err) {
            console.error(err);
            alert('Failed to delete incident');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/');
    };

    // Get unique creators for the dropdown
    const uniqueCreators = [...new Set(incidents.map(inc => inc.created_by).filter(Boolean))];

    const filteredIncidents = incidents.filter(inc => {
        const matchesSearch = inc.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                              (inc.raw_content && inc.raw_content.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesStatus = statusFilter ? inc.status === statusFilter : true;
        const matchesTag = tagFilter ? inc.tags && inc.tags.toLowerCase().includes(tagFilter.toLowerCase()) : true;
        const matchesCreator = creatorFilter ? String(inc.created_by) === String(creatorFilter) : true;
        const matchesDateFrom = dateFromFilter ? new Date(inc.created_at) >= new Date(dateFromFilter) : true;
        const matchesDateTo = dateToFilter ? new Date(inc.created_at) <= new Date(dateToFilter + 'T23:59:59') : true;
        return matchesSearch && matchesStatus && matchesTag && matchesCreator && matchesDateFrom && matchesDateTo;
    });

    return (
        <div className="page-shell dashboard-page">
            <div className="page-shell__inner">
                <section className="page-hero dashboard-hero">
                    <div className="dashboard-hero__content">
                        <span className="eyebrow">Operations Console</span>
                        <h1 className="page-title">Incident Management Console</h1>
                        <p className="page-lead">Manage, review, and track customer support incidents from a single, polished workspace.</p>
                    </div>

                    <div className="page-hero__actions dashboard-hero__actions">
                        <button className="button button--primary" onClick={() => navigate('/upload')}>
                            + New Incident
                        </button>
                        <button className="button button--secondary" onClick={handleLogout}>
                            Logout
                        </button>
                    </div>
                </section>

                <section className="panel dashboard-toolbar" style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', alignItems: 'flex-end' }}>
                    <div className="field dashboard-toolbar__search">
                        <label className="field__label" htmlFor="dashboard-search">Search incidents</label>
                        <input
                            id="dashboard-search"
                            type="text"
                            className="input"
                            placeholder="Search by title or content"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="field dashboard-toolbar__filter">
                        <label className="field__label" htmlFor="status-filter">Status</label>
                        <select
                            id="status-filter"
                            className="select"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="">All Statuses</option>
                            <option value="Draft">Draft</option>
                            <option value="Reviewed">Reviewed</option>
                            <option value="Published">Published</option>
                        </select>
                    </div>

                    <div className="field dashboard-toolbar__filter">
                        <label className="field__label" htmlFor="tag-filter">Tag</label>
                        <input
                            id="tag-filter"
                            type="text"
                            className="input"
                            placeholder="e.g. Late"
                            value={tagFilter}
                            onChange={(e) => setTagFilter(e.target.value)}
                        />
                    </div>

                    <div className="field dashboard-toolbar__filter">
                        <label className="field__label" htmlFor="date-from">From Date</label>
                        <input
                            id="date-from"
                            type="date"
                            className="input"
                            value={dateFromFilter}
                            onChange={(e) => setDateFromFilter(e.target.value)}
                        />
                    </div>

                    <div className="field dashboard-toolbar__filter">
                        <label className="field__label" htmlFor="date-to">To Date</label>
                        <input
                            id="date-to"
                            type="date"
                            className="input"
                            value={dateToFilter}
                            onChange={(e) => setDateToFilter(e.target.value)}
                        />
                    </div>

                    <div className="field dashboard-toolbar__filter">
                        <label className="field__label" htmlFor="creator-filter">Creator</label>
                        <select
                            id="creator-filter"
                            className="select"
                            value={creatorFilter}
                            onChange={(e) => setCreatorFilter(e.target.value)}
                        >
                            <option value="">All Creators</option>
                            {uniqueCreators.map(creatorId => (
                                <option key={creatorId} value={creatorId}>User {creatorId}</option>
                            ))}
                        </select>
                    </div>

                    <div className="dashboard-toolbar__summary helper-text" style={{ width: '100%', marginTop: '10px' }}>
                        {filteredIncidents.length} incident{filteredIncidents.length === 1 ? '' : 's'} visible
                    </div>
                </section>

                <section className="panel table-shell dashboard-table-shell">
                    <table className="data-table dashboard-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Title</th>
                                <th>Source</th>
                                <th>Priority</th>
                                <th>Tags</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredIncidents.length > 0 ? (
                                filteredIncidents.map((inc) => (
                                    <tr key={inc.id}>
                                        <td>
                                            <strong>#{inc.id}</strong>
                                        </td>
                                        <td className="dashboard-table__title" title={inc.title}>
                                            {inc.title}
                                        </td>
                                        <td>{inc.source_type}</td>
                                        <td>{inc.priority || 'N/A'}</td>
                                        <td>{inc.tags || 'N/A'}</td>
                                        <td>
                                            <span
                                                className={`badge ${
                                                    inc.status === 'Draft'
                                                        ? 'badge--draft'
                                                        : inc.status === 'Reviewed'
                                                            ? 'badge--reviewed'
                                                            : 'badge--published'
                                                }`}
                                            >
                                                {inc.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="split-actions dashboard-row-actions">
                                                <button className="button button--link" onClick={() => navigate(`/incident/${inc.id}`)}>
                                                    View details
                                                </button>

                                                {inc.status === 'Draft' && (
                                                    <button className="button button--secondary" onClick={() => updateStatus(inc.id, 'Reviewed')}>
                                                        Mark reviewed
                                                    </button>
                                                )}

                                                {inc.status === 'Reviewed' && (
                                                    <>
                                                        <button className="button button--primary" onClick={() => updateStatus(inc.id, 'Published')}>
                                                            Publish
                                                        </button>
                                                        <button className="button button--ghost" onClick={() => updateStatus(inc.id, 'Draft')}>
                                                            Revert
                                                        </button>
                                                    </>
                                                )}

                                                {inc.status === 'Published' && (
                                                    <button className="button button--secondary" onClick={() => updateStatus(inc.id, 'Reviewed')}>
                                                        Unpublish
                                                    </button>
                                                )}

                                                <button className="button button--danger" onClick={() => deleteIncident(inc.id)}>
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="7" className="empty-state">
                                        No incidents found matching your criteria.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </section>
            </div>
        </div>
    );
};

export default Dashboard;