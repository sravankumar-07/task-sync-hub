/**
 * File: frontend/js/create-task.js
 * Purpose: React component for the create task page
 * Dependencies: React 18, ReactDOM
 * 
 * This component provides a form for creating new tasks with:
 * - Title input (required, max 500 characters)
 * - Description textarea (optional)
 * - Status dropdown (To Do, In Progress, Done)
 * - Priority dropdown (Low, Medium, High)
 * - Due date picker (optional)
 * - Form validation and error handling
 * - Success message and redirect to dashboard
 */

const { useState } = React;

const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Create Task Component
 * 
 * Form for creating new tasks with validation
 */
const CreateTask = () => {
    // ===== STATE MANAGEMENT =====
    // Form data state
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        status: 'To Do',
        priority: 'Medium',
        due_date: '',
        platform_source: 'web'
    });
    
    // Error state for validation messages
    const [errors, setErrors] = useState({});
    
    // Submitting state for loading indicator
    const [submitting, setSubmitting] = useState(false);
    
    // Success state for success message
    const [success, setSuccess] = useState(false);

    // ===== FORM HANDLERS =====
    /**
     * Handle input changes
     * Updates formData state when user types
     */
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        
        // Clear error for this field when user starts typing
        if (errors[name]) {
            setErrors({ ...errors, [name]: null });
        }
    };

    /**
     * Handle form submission
     * Validates form data and sends POST request to API
     */
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // ===== VALIDATION =====
        const newErrors = {};
        
        // Check if title is empty
        if (!formData.title.trim()) {
            newErrors.title = 'Title is required';
        }
        
        // Check if title exceeds 500 characters
        if (formData.title.length > 500) {
            newErrors.title = 'Title must be 500 characters or less';
        }
        
        // If there are validation errors, display them and stop
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }
        
        // ===== SUBMIT TO API =====
        try {
            setSubmitting(true);
            setErrors({});
            
            const response = await fetch(`${API_BASE_URL}/tasks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            
            if (!response.ok) {
                const errorData = await response.json();
                setErrors({ submit: errorData.error || 'Failed to create task' });
                setSubmitting(false);
                return;
            }
            
            // Success! Show success message
            setSuccess(true);
            setSubmitting(false);
            
            // Redirect to dashboard after 2 seconds
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 2000);
            
        } catch (err) {
            console.error('Error creating task:', err);
            setErrors({ submit: 'Network error. Please try again.' });
            setSubmitting(false);
        }
    };

    /**
     * Clear form and reset to default values
     */
    const handleClear = () => {
        setFormData({
            title: '',
            description: '',
            status: 'To Do',
            priority: 'Medium',
            due_date: '',
            platform_source: 'web'
        });
        setErrors({});
    };

    // ===== RENDER =====
    return (
        <div className="content-area">
            <div className="form-container">
                <div className="form-card">
                    {/* Form Header */}
                    <div className="form-header">
                        <h2 className="form-title">Create New Task</h2>
                        <p className="form-subtitle">
                            This task will be synced to all connected platforms
                        </p>
                    </div>

                    {/* Success Message */}
                    {success && (
                        <div className="success-message">
                            Task created! Syncing to 4 platforms... Redirecting to dashboard...
                        </div>
                    )}

                    {/* Submit Error Message */}
                    {errors.submit && (
                        <div className="error-message">
                            {errors.submit}
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit}>
                        {/* Title Field */}
                        <div className="form-group">
                            <label htmlFor="title" className="form-label">
                                Title <span style={{ color: 'var(--error)' }}>*</span>
                            </label>
                            <input
                                type="text"
                                id="title"
                                name="title"
                                className="form-input"
                                placeholder="Enter task title..."
                                value={formData.title}
                                onChange={handleChange}
                                maxLength={500}
                            />
                            <div className={`character-counter ${formData.title.length > 500 ? 'error' : ''}`}>
                                {formData.title.length}/500 characters
                            </div>
                            {errors.title && (
                                <div style={{ color: 'var(--error)', fontSize: '14px', marginTop: '4px' }}>
                                    {errors.title}
                                </div>
                            )}
                        </div>

                        {/* Description Field */}
                        <div className="form-group">
                            <label htmlFor="description" className="form-label">
                                Description
                            </label>
                            <textarea
                                id="description"
                                name="description"
                                className="form-input"
                                placeholder="Add a description..."
                                value={formData.description}
                                onChange={handleChange}
                                rows={5}
                                style={{ resize: 'vertical', minHeight: '120px' }}
                            />
                        </div>

                        {/* Status and Priority Row */}
                        <div className="form-row">
                            {/* Status Dropdown */}
                            <div className="form-group">
                                <label htmlFor="status" className="form-label">
                                    Status
                                </label>
                                <select
                                    id="status"
                                    name="status"
                                    className="form-input"
                                    value={formData.status}
                                    onChange={handleChange}
                                >
                                    <option value="To Do">To Do</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Done">Done</option>
                                </select>
                            </div>

                            {/* Priority Dropdown */}
                            <div className="form-group">
                                <label htmlFor="priority" className="form-label">
                                    Priority
                                </label>
                                <select
                                    id="priority"
                                    name="priority"
                                    className="form-input"
                                    value={formData.priority}
                                    onChange={handleChange}
                                >
                                    <option value="Low">Low</option>
                                    <option value="Medium">Medium</option>
                                    <option value="High">High</option>
                                </select>
                            </div>
                        </div>

                        {/* Due Date Field */}
                        <div className="form-group">
                            <label htmlFor="due_date" className="form-label">
                                Due Date
                            </label>
                            <input
                                type="date"
                                id="due_date"
                                name="due_date"
                                className="form-input"
                                value={formData.due_date}
                                onChange={handleChange}
                            />
                        </div>

                        {/* Form Actions */}
                        <div className="form-actions">
                            <button
                                type="submit"
                                className="btn-primary"
                                disabled={submitting || success}
                                style={{ flex: 1 }}
                            >
                                {submitting ? 'Creating...' : success ? 'Created!' : 'Create Task'}
                            </button>
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={handleClear}
                                disabled={submitting || success}
                            >
                                Clear Form
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

// ===== RENDER THE CREATE TASK COMPONENT =====
// Mount the CreateTask component to the DOM
const root = ReactDOM.createRoot(document.getElementById('create-task-root'));
root.render(<CreateTask />);
