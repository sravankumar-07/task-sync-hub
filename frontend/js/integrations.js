/**
 * File: frontend/js/integrations.js
 * Purpose: React component for managing platform integrations
 * Dependencies: React 18, ReactDOM
 * 
 * This component allows users to:
 * - View connection status for all four platforms (Notion, Trello, Asana, ClickUp)
 * - Connect platforms by entering API keys
 * - Disconnect platforms
 * - See toast notifications for success/error messages
 * 
 * Data is fetched from the backend API on component mount.
 */

const { useState, useEffect } = React;

const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Platform Configuration
 * Defines metadata for each supported platform
 */
const PLATFORM_CONFIG = {
    notion: {
        name: 'Notion',
        icon: 'N',
        color: '#000000',
        description: 'Sync tasks with Notion databases',
        apiKeyLabel: 'Integration Token',
        apiKeyPlaceholder: 'secret_...',
        helpUrl: 'https://www.notion.so/my-integrations'
    },
    trello: {
        name: 'Trello',
        icon: 'T',
        color: '#0079BF',
        description: 'Sync tasks with Trello boards',
        apiKeyLabel: 'API Key:Token',
        apiKeyPlaceholder: 'your_api_key:your_token',
        helpUrl: 'https://trello.com/app-key'
    },
    asana: {
        name: 'Asana',
        icon: 'A',
        color: '#F06A6A',
        description: 'Sync tasks with Asana projects',
        apiKeyLabel: 'Personal Access Token',
        apiKeyPlaceholder: '0/...',
        helpUrl: 'https://app.asana.com/0/my-apps'
    },
    clickup: {
        name: 'ClickUp',
        icon: 'C',
        color: '#7B68EE',
        description: 'Sync tasks with ClickUp lists',
        apiKeyLabel: 'API Token',
        apiKeyPlaceholder: 'pk_...',
        helpUrl: 'https://app.clickup.com/settings/apps'
    }
};

/**
 * Main Integrations Component
 * 
 * Manages platform connections and displays integration cards
 */
const Integrations = () => {
    // ===== STATE MANAGEMENT =====
    const [integrations, setIntegrations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [selectedPlatform, setSelectedPlatform] = useState(null);
    const [apiKey, setApiKey] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // ===== DATA FETCHING =====
    // Fetch integration status on component mount
    useEffect(() => {
        fetchIntegrations();
    }, []);

    /**
     * Fetch integration status from API
     * Gets connection status and task count for all platforms
     */
    async function fetchIntegrations() {
        try {
            setLoading(true);
            setError(null);

            const response = await fetch(`${API_BASE_URL}/integrations`);

            if (!response.ok) {
                throw new Error('Failed to fetch integrations');
            }

            const data = await response.json();
            setIntegrations(data);
            setLoading(false);
        } catch (err) {
            console.error('Error fetching integrations:', err);
            setError(err.message);
            setLoading(false);
        }
    }

    /**
     * Handle Connect Button Click
     * Opens modal for API key input
     * 
     * @param {string} platform - Platform name (notion, trello, asana, clickup)
     */
    const handleConnect = (platform) => {
        setSelectedPlatform(platform);
        setShowModal(true);
        setApiKey(''); // Reset API key field
    };

    /**
     * Handle Disconnect Button Click
     * Sends disconnect request to backend
     * 
     * @param {string} platform - Platform name to disconnect
     */
    const handleDisconnect = async (platform) => {
        if (!confirm(`Are you sure you want to disconnect ${PLATFORM_CONFIG[platform].name}?`)) {
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/integrations/disconnect`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ platform_name: platform })
            });

            if (!response.ok) {
                throw new Error('Failed to disconnect platform');
            }

            // Show success message and refresh integration status
            showToast(`Successfully disconnected from ${PLATFORM_CONFIG[platform].name}`);
            fetchIntegrations();
        } catch (err) {
            console.error('Error disconnecting platform:', err);
            showToast('Failed to disconnect. Please try again.', 'error');
        }
    };

    /**
     * Handle API Key Form Submission
     * Sends connect request with API key to backend
     * 
     * @param {Event} e - Form submit event
     */
    const handleSubmitApiKey = async (e) => {
        e.preventDefault();

        // Validate API key is not empty
        if (!apiKey.trim()) {
            showToast('Please enter an API key', 'error');
            return;
        }

        try {
            setSubmitting(true);

            const response = await fetch(`${API_BASE_URL}/integrations/connect`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    platform_name: selectedPlatform,
                    api_key: apiKey
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to connect platform');
            }

            // Close modal and show success message
            setShowModal(false);
            setApiKey('');
            setSubmitting(false);
            showToast(`Successfully connected to ${PLATFORM_CONFIG[selectedPlatform].name}`);
            
            // Refresh integration status
            fetchIntegrations();
        } catch (err) {
            console.error('Error connecting platform:', err);
            setSubmitting(false);
            showToast(err.message, 'error');
        }
    };

    // ===== RENDER FUNCTIONS =====
    // Loading state
    if (loading) {
        return (
            <div className="content-area">
                <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
                    Loading integrations...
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

    // Main integrations render
    return (
        <div className="content-area">
            <div className="integrations-grid">
                {integrations.map(integration => (
                    <IntegrationCard
                        key={integration.platform_name}
                        integration={integration}
                        onConnect={handleConnect}
                        onDisconnect={handleDisconnect}
                    />
                ))}
            </div>

            {/* API Key Modal */}
            {showModal && (
                <ApiKeyModal
                    platform={selectedPlatform}
                    apiKey={apiKey}
                    setApiKey={setApiKey}
                    onSubmit={handleSubmitApiKey}
                    onClose={() => setShowModal(false)}
                    submitting={submitting}
                />
            )}
        </div>
    );
};

/**
 * Integration Card Component
 * 
 * Displays a single platform integration card with:
 * - Platform logo and name
 * - Connection status
 * - Task count (if connected)
 * - Connect/Disconnect button
 * 
 * @param {Object} props.integration - Integration data from API
 * @param {Function} props.onConnect - Callback for connect button
 * @param {Function} props.onDisconnect - Callback for disconnect button
 */
const IntegrationCard = ({ integration, onConnect, onDisconnect }) => {
    const config = PLATFORM_CONFIG[integration.platform_name];

    return (
        <div className="integration-card">
            {/* Platform Header */}
            <div className="integration-header">
                <div 
                    className="integration-icon" 
                    style={{ backgroundColor: config.color }}
                >
                    {config.icon}
                </div>
                <div className="integration-info">
                    <h3 className="integration-name">{config.name}</h3>
                </div>
            </div>

            {/* Platform Description */}
            <p className="integration-description">{config.description}</p>

            {/* Connection Status */}
            <div className="integration-meta">
                {integration.connected ? (
                    <>
                        <span className="badge badge-success">Connected</span>
                        <span style={{ marginLeft: '8px', color: 'var(--text-muted)' }}>
                            {integration.task_count} tasks synced
                        </span>
                    </>
                ) : (
                    <span className="badge badge-gray">Not Connected</span>
                )}
            </div>

            {/* Action Buttons */}
            <div className="integration-actions">
                {integration.connected ? (
                    <button 
                        className="btn-secondary"
                        onClick={() => onDisconnect(integration.platform_name)}
                    >
                        Disconnect
                    </button>
                ) : (
                    <button 
                        className="btn-primary"
                        onClick={() => onConnect(integration.platform_name)}
                    >
                        Connect
                    </button>
                )}
            </div>
        </div>
    );
};

/**
 * API Key Modal Component
 * 
 * Modal dialog for entering platform API key
 * 
 * @param {string} props.platform - Platform name
 * @param {string} props.apiKey - Current API key value
 * @param {Function} props.setApiKey - Callback to update API key
 * @param {Function} props.onSubmit - Callback for form submission
 * @param {Function} props.onClose - Callback to close modal
 * @param {boolean} props.submitting - Whether form is submitting
 */
const ApiKeyModal = ({ platform, apiKey, setApiKey, onSubmit, onClose, submitting }) => {
    const config = PLATFORM_CONFIG[platform];

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                {/* Modal Header */}
                <div className="modal-header">
                    <h2 className="modal-title">Connect to {config.name}</h2>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>

                {/* Modal Body */}
                <form onSubmit={onSubmit}>
                    <div className="modal-body">
                        <p className="text-muted" style={{ marginBottom: '16px' }}>
                            Enter your {config.name} API key to connect your account.
                        </p>

                        <div className="form-group">
                            <label htmlFor="api-key" className="form-label">
                                {config.apiKeyLabel}
                            </label>
                            <input
                                type="text"
                                id="api-key"
                                className="form-input"
                                placeholder={config.apiKeyPlaceholder}
                                value={apiKey}
                                onChange={(e) => setApiKey(e.target.value)}
                                required
                                disabled={submitting}
                                autoFocus
                            />
                        </div>

                        <div className="text-small text-muted" style={{ marginTop: '12px', padding: '12px', backgroundColor: 'var(--bg-secondary)', borderRadius: '6px' }}>
                            <strong>📖 How to get your API key:</strong>
                            <br />
                            <a href={config.helpUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', textDecoration: 'none' }}>
                                {config.helpUrl} →
                            </a>
                        </div>
                    </div>

                    {/* Modal Footer */}
                    <div className="modal-footer">
                        <button 
                            type="button" 
                            className="btn-secondary" 
                            onClick={onClose}
                            disabled={submitting}
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            className="btn-primary"
                            disabled={submitting}
                        >
                            {submitting ? 'Connecting...' : 'Connect'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

/**
 * Show Toast Notification
 * 
 * Displays a temporary toast message at the bottom-right of the screen
 * Auto-removes after 3 seconds
 * 
 * @param {string} message - Message to display
 * @param {string} type - Toast type ('success' or 'error')
 */
function showToast(message, type = 'success') {
    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'error' ? 'error' : ''}`;
    toast.textContent = message;

    // Add to DOM
    document.body.appendChild(toast);

    // Remove after 3 seconds
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// ===== RENDER THE INTEGRATIONS COMPONENT =====
// Mount the Integrations component to the DOM
const root = ReactDOM.createRoot(document.getElementById('integrations-root'));
root.render(<Integrations />);
