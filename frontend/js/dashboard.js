/**
 * File: frontend/js/dashboard.js
 * Purpose: React component for the dashboard page
 * Dependencies: React 18, ReactDOM
 * 
 * This component displays:
 * - Statistics cards (total tasks, synced today, active platforms, failed syncs)
 * - Activity timeline (recent sync events)
 * - Connected platforms panel
 * 
 * Data is fetched from the backend API on component mount.
 */

const { useState, useEffect } = React;

const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Main Dashboard Component
 * 
 * Displays statistics, activity timeline, and connected platforms
 * Fetches data from backend API on mount
 */
const Dashboard = () => {
    // ===== STATE MANAGEMENT =====
    const [stats, setStats] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [integrations, setIntegrations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // ===== DATA FETCHING =====
    // Fetch data on component mount
    useEffect(() => {
        fetchDashboardData();
    }, []);

    /**
     * Fetch all dashboard data from API
     * Makes parallel requests to stats, tasks, and integrations endpoints
     */
    async function fetchDashboardData() {
        try {
            setLoading(true);
            setError(null);

            // Parallel API calls for better performance
            const [statsRes, tasksRes, integrationsRes] = await Promise.all([
                fetch(`${API_BASE_URL}/stats`),
                fetch(`${API_BASE_URL}/tasks`),
                fetch(`${API_BASE_URL}/integrations`)
            ]);

            // Check if all requests succeeded
            if (!statsRes.ok || !tasksRes.ok || !integrationsRes.ok) {
                throw new Error('Failed to fetch dashboard data');
            }

            // Parse JSON responses
            const statsData = await statsRes.json();
            const tasksData = await tasksRes.json();
            const integrationsData = await integrationsRes.json();

            // Update state with fetched data
            setStats(statsData);
            setTasks(tasksData.slice(0, 10)); // Show only 10 most recent
            setIntegrations(integrationsData);
            setLoading(false);
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
            setError(err.message);
            setLoading(false);
        }
    }

    // ===== RENDER FUNCTIONS =====
    // Loading state
    if (loading) {
        return (
            <div className="content-area">
                <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
                    Loading dashboard...
                </div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="content-area">
                <div className="error-message">
                    {error}
                </div>
            </div>
        );
    }

    // Main dashboard render
    return (
        <div className="content-area">
            <StatCards stats={stats} />
            <div className="dashboard-grid">
                <RecentTasks tasks={tasks} />
                <PlatformsPanel integrations={integrations} />
            </div>
        </div>
    );
};

/**
 * Statistics Cards Component
 * 
 * Displays four metric cards in a grid
 * 
 * @param {Object} props.stats - Statistics data from API
 */
const StatCards = ({ stats }) => {
    if (!stats) return null;

    return (
        <div className="stat-cards-row">
            <div className="stat-card">
                <div className="stat-card-icon blue">📊</div>
                <div className="stat-card-content">
                    <div className="stat-card-label">Total Tasks</div>
                    <div className="stat-card-value">{stats.total_tasks}</div>
                </div>
            </div>

            <div className="stat-card">
                <div className="stat-card-icon green">✓</div>
                <div className="stat-card-content">
                    <div className="stat-card-label">Synced Today</div>
                    <div className="stat-card-value">{stats.synced_today}</div>
                </div>
            </div>

            <div className="stat-card">
                <div className="stat-card-icon blue">🔗</div>
                <div className="stat-card-content">
                    <div className="stat-card-label">Active Platforms</div>
                    <div className="stat-card-value">{stats.active_platforms}</div>
                </div>
            </div>

            <div className="stat-card">
                <div className="stat-card-icon red">✗</div>
                <div className="stat-card-content">
                    <div className="stat-card-label">Failed Syncs</div>
                    <div className="stat-card-value">{stats.failed_syncs}</div>
                </div>
            </div>
        </div>
    );
};

/**
 * Recent Tasks Component
 * 
 * Displays recent tasks with status and priority badges
 * 
 * @param {Array} props.tasks - Array of tasks from API
 */
const RecentTasks = ({ tasks }) => {
    return (
        <div className="activity-timeline">
            <div className="activity-header">
                <h3 className="activity-title">Recent Tasks</h3>
            </div>
            <div className="activity-list">
                {tasks.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
                        No tasks yet. Create your first task!
                    </div>
                ) : (
                    tasks.map(task => (
                        <TaskItem key={task.id} task={task} />
                    ))
                )}
            </div>
        </div>
    );
};

/**
 * Task Item Component
 * 
 * Single task in the recent tasks list
 * 
 * @param {Object} props.task - Task data
 */
const TaskItem = ({ task }) => {
    const statusColors = {
        'To Do': 'gray',
        'In Progress': 'warning',
        'Done': 'success'
    };
    
    const priorityColors = {
        'Low': 'gray',
        'Medium': 'warning',
        'High': 'error'
    };
    
    const timeAgo = formatTimeAgo(task.created_at);

    return (
        <div className="activity-item">
            <div className={`activity-dot ${statusColors[task.status] || 'gray'}`}></div>
            <div className="activity-content">
                <div className="activity-action" style={{ fontWeight: '600' }}>
                    {task.title}
                </div>
                {task.description && (
                    <div className="activity-platform" style={{ fontSize: '13px', marginTop: '4px' }}>
                        {task.description.substring(0, 60)}{task.description.length > 60 ? '...' : ''}
                    </div>
                )}
                <div className="activity-time">{timeAgo}</div>
            </div>
            <div style={{ display: 'flex', gap: '6px', flexDirection: 'column', alignItems: 'flex-end' }}>
                <span className={`badge badge-${statusColors[task.status] || 'gray'}`}>
                    {task.status}
                </span>
                <span className={`badge badge-${priorityColors[task.priority] || 'gray'}`} style={{ fontSize: '11px' }}>
                    {task.priority}
                </span>
            </div>
        </div>
    );
};

/**
 * Platforms Panel Component
 * 
 * Displays connected platform status
 * 
 * @param {Array} props.integrations - Array of platform integration statuses
 */
const PlatformsPanel = ({ integrations }) => {
    return (
        <div className="platforms-panel">
            <div className="platforms-header">
                <h3 className="platforms-title">Connected Platforms</h3>
            </div>
            <div className="platforms-list">
                {integrations.map(integration => (
                    <PlatformItem key={integration.platform_name} integration={integration} />
                ))}
            </div>
        </div>
    );
};

/**
 * Platform Item Component
 * 
 * Single platform connection status
 * 
 * @param {Object} props.integration - Platform integration data
 */
const PlatformItem = ({ integration }) => {
    // Platform configuration with colors and icons
    const platformConfig = {
        notion: { name: 'Notion', icon: 'N', color: '#000000' },
        trello: { name: 'Trello', icon: 'T', color: '#0079BF' },
        asana: { name: 'Asana', icon: 'A', color: '#F06A6A' },
        clickup: { name: 'ClickUp', icon: 'C', color: '#7B68EE' }
    };

    const config = platformConfig[integration.platform_name];

    return (
        <div className="platform-item">
            <div 
                className="platform-item-icon" 
                style={{ backgroundColor: config.color }}
            >
                {config.icon}
            </div>
            <div className="platform-item-info">
                <div className="platform-item-name">{config.name}</div>
                <div className="text-small text-muted">
                    {integration.connected ? 
                        `${integration.task_count} tasks synced` : 
                        'Not connected'}
                </div>
            </div>
            <span className={`badge ${integration.connected ? 'badge-success' : 'badge-gray'}`}>
                {integration.connected ? 'Connected' : 'Disconnected'}
            </span>
        </div>
    );
};

/**
 * Format timestamp as relative time (e.g., "2 hours ago")
 * 
 * @param {string} timestamp - ISO 8601 timestamp
 * @returns {string} Human-readable relative time
 */
function formatTimeAgo(timestamp) {
    const now = new Date();
    const past = new Date(timestamp);
    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
}

// ===== RENDER THE DASHBOARD COMPONENT =====
// Mount the Dashboard component to the DOM
const root = ReactDOM.createRoot(document.getElementById('dashboard-root'));
root.render(<Dashboard />);
