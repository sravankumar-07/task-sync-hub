# ============================================================
# Task Sync Hub - Main Flask Application
# Purpose: API server for Task Sync Hub SaaS application
# ============================================================

from flask import Flask, jsonify, request
from flask_cors import CORS
import requests
import uuid
from datetime import datetime, timedelta
from config import Config
from database import execute_query, execute_insert

# Initialize Flask app
app = Flask(__name__)
app.config.from_object(Config)

# Enable CORS for frontend
CORS(app, resources={
    r"/api/*": {
        "origins": ["*"],  # Allow all origins for development
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"]
    }
})

# ============================================================
# HELPER FUNCTIONS
# ============================================================

def trigger_n8n_webhook(task_data):
    """
    Trigger N8N webhook to sync task to platforms.
    
    Args:
        task_data (dict): Task data to send to N8N
    
    Returns:
        bool: True if successful, False otherwise
    """
    try:
        if not Config.N8N_WEBHOOK_URL:
            print("Warning: N8N_WEBHOOK_URL not configured")
            return False
        
        response = requests.post(
            Config.N8N_WEBHOOK_URL,
            json=task_data,
            timeout=10
        )
        
        return response.status_code == 200
    except Exception as e:
        print(f"N8N webhook error: {e}")
        return False

# ============================================================
# API ENDPOINTS
# ============================================================

@app.route('/api/health', methods=['GET'])
def health_check():
    """
    Health check endpoint to verify API is running.
    
    Returns:
        JSON: Status message
    """
    return jsonify({
        'status': 'ok',
        'message': 'Task Sync Hub API is running',
        'timestamp': datetime.now().isoformat()
    }), 200

@app.route('/api/stats', methods=['GET'])
def get_stats():
    """
    Get dashboard statistics.
    
    Returns:
        JSON: Dashboard stats (total_tasks, synced_today, active_platforms, failed_syncs)
    """
    try:
        # Total tasks
        total_tasks_query = "SELECT COUNT(*) as count FROM tasks_master"
        total_tasks = execute_query(total_tasks_query)[0]['count']
        
        # Synced today (last 24 hours)
        synced_today_query = """
            SELECT COUNT(*) as count FROM sync_events 
            WHERE created_at >= NOW() - INTERVAL '24 hours' 
            AND status = 'success'
        """
        synced_today = execute_query(synced_today_query)[0]['count']
        
        # Active platforms (platforms with at least one mapping)
        active_platforms_query = """
            SELECT COUNT(DISTINCT platform_name) as count FROM task_mappings
        """
        active_platforms = execute_query(active_platforms_query)[0]['count']
        
        # Failed syncs (last 24 hours)
        failed_syncs_query = """
            SELECT COUNT(*) as count FROM sync_events 
            WHERE created_at >= NOW() - INTERVAL '24 hours' 
            AND status = 'failed'
        """
        failed_syncs = execute_query(failed_syncs_query)[0]['count']
        
        return jsonify({
            'total_tasks': total_tasks,
            'synced_today': synced_today,
            'active_platforms': active_platforms,
            'failed_syncs': failed_syncs
        }), 200
        
    except Exception as e:
        print(f"Error in get_stats: {e}")
        return jsonify({'error': 'Failed to fetch stats'}), 500

@app.route('/api/tasks', methods=['GET'])
def get_tasks():
    """
    Get list of all tasks (20 most recent).
    
    Returns:
        JSON: Array of tasks
    """
    try:
        query = """
            SELECT id, title, description, status, priority, 
                   due_date, platform_source, created_at, updated_at, loop_token
            FROM tasks_master 
            ORDER BY created_at DESC 
            LIMIT 20
        """
        tasks = execute_query(query)
        
        # Convert datetime objects to ISO format strings
        for task in tasks:
            if task['created_at']:
                task['created_at'] = task['created_at'].isoformat()
            if task['updated_at']:
                task['updated_at'] = task['updated_at'].isoformat()
            if task['due_date']:
                task['due_date'] = task['due_date'].isoformat()
            if task['loop_token']:
                task['loop_token'] = str(task['loop_token'])
            if task['id']:
                task['id'] = str(task['id'])
        
        return jsonify(tasks), 200
        
    except Exception as e:
        print(f"Error in get_tasks: {e}")
        return jsonify({'error': 'Failed to fetch tasks'}), 500

@app.route('/api/tasks', methods=['POST'])
def create_task():
    """
    Create a new task and trigger N8N sync.
    
    Request Body:
        title (str): Task title (required)
        description (str): Task description (optional)
        status (str): Task status (optional, default: 'To Do')
        priority (str): Task priority (optional, default: 'Medium')
        due_date (str): Due date ISO format (optional)
        platform_source (str): Source platform (required, default: 'web')
    
    Returns:
        JSON: Created task data
    """
    try:
        data = request.get_json()
        
        # Validate required fields
        if not data.get('title'):
            return jsonify({'error': 'Title is required'}), 400
        
        # Generate unique loop token
        loop_token = str(uuid.uuid4())
        
        # Insert task into database
        insert_query = """
            INSERT INTO tasks_master 
            (title, description, status, priority, due_date, platform_source, loop_token)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            RETURNING id
        """
        
        params = (
            data.get('title'),
            data.get('description', ''),
            data.get('status', 'To Do'),
            data.get('priority', 'Medium'),
            data.get('due_date'),
            data.get('platform_source', 'web'),
            loop_token
        )
        
        task_id = execute_insert(insert_query, params, return_id=True)
        
        # Prepare data for N8N webhook
        webhook_data = {
            'id': str(task_id),
            'title': data.get('title'),
            'description': data.get('description', ''),
            'status': data.get('status', 'To Do'),
            'priority': data.get('priority', 'Medium'),
            'due_date': data.get('due_date'),
            'platform_source': data.get('platform_source', 'web'),
            'loop_token': loop_token
        }
        
        # Trigger N8N webhook (async, don't wait for response)
        trigger_n8n_webhook(webhook_data)
        
        return jsonify({
            'id': str(task_id),
            'message': 'Task created successfully',
            'loop_token': loop_token
        }), 201
        
    except Exception as e:
        print(f"Error in create_task: {e}")
        return jsonify({'error': 'Failed to create task'}), 500

@app.route('/api/events', methods=['GET'])
def get_events():
    """
    Get sync event history (50 most recent).
    
    Returns:
        JSON: Array of sync events
    """
    try:
        query = """
            SELECT id, canonical_task_id, event_type, source_platform, 
                   target_platform, status, error_message, created_at
            FROM sync_events 
            ORDER BY created_at DESC 
            LIMIT 50
        """
        events = execute_query(query)
        
        # Convert datetime and UUID objects to strings
        for event in events:
            if event['created_at']:
                event['created_at'] = event['created_at'].isoformat()
            if event['canonical_task_id']:
                event['canonical_task_id'] = str(event['canonical_task_id'])
        
        return jsonify(events), 200
        
    except Exception as e:
        print(f"Error in get_events: {e}")
        return jsonify({'error': 'Failed to fetch events'}), 500

@app.route('/api/integrations', methods=['GET'])
def get_integrations():
    """
    Get platform integration status.
    
    Returns:
        JSON: Array of platform statuses with connection info
    """
    try:
        platforms = ['notion', 'trello', 'asana', 'clickup']
        integrations = []
        
        for platform in platforms:
            # Check if platform has stored credentials
            cred_query = """
                SELECT is_active FROM platform_credentials 
                WHERE platform_name = %s
            """
            cred_result = execute_query(cred_query, (platform,))
            is_connected = len(cred_result) > 0 and cred_result[0]['is_active']
            
            # Get task count
            task_query = """
                SELECT COUNT(*) as count FROM task_mappings 
                WHERE platform_name = %s
            """
            task_result = execute_query(task_query, (platform,))
            task_count = task_result[0]['count']
            
            integrations.append({
                'platform_name': platform,
                'connected': is_connected,
                'task_count': task_count
            })
        
        return jsonify(integrations), 200
        
    except Exception as e:
        print(f"Error in get_integrations: {e}")
        return jsonify({'error': 'Failed to fetch integrations'}), 500

@app.route('/api/integrations/connect', methods=['POST'])
def connect_integration():
    """
    Connect a platform integration by storing API key.
    
    Request Body:
        platform_name (str): Platform name (required)
        api_key (str): Platform API key (required)
    
    Returns:
        JSON: Success message
    """
    try:
        data = request.get_json()
        
        platform = data.get('platform_name')
        api_key = data.get('api_key')
        
        if not platform or not api_key:
            return jsonify({'error': 'Platform and API key are required'}), 400
        
        if platform not in ['notion', 'trello', 'asana', 'clickup']:
            return jsonify({'error': 'Invalid platform'}), 400
        
        # Store or update API key in database
        upsert_query = """
            INSERT INTO platform_credentials (platform_name, api_key, is_active)
            VALUES (%s, %s, TRUE)
            ON CONFLICT (platform_name) 
            DO UPDATE SET 
                api_key = EXCLUDED.api_key,
                is_active = TRUE,
                updated_at = CURRENT_TIMESTAMP
        """
        
        execute_insert(upsert_query, (platform, api_key))
        
        return jsonify({
            'message': f'{platform.capitalize()} connected successfully',
            'platform': platform
        }), 200
        
    except Exception as e:
        print(f"Error in connect_integration: {e}")
        return jsonify({'error': 'Failed to connect integration'}), 500

@app.route('/api/integrations/disconnect', methods=['POST'])
def disconnect_integration():
    """
    Disconnect a platform integration.
    
    Request Body:
        platform_name (str): Platform name (required)
    
    Returns:
        JSON: Success message
    """
    try:
        data = request.get_json()
        
        platform = data.get('platform_name')
        
        if not platform:
            return jsonify({'error': 'Platform is required'}), 400
        
        if platform not in ['notion', 'trello', 'asana', 'clickup']:
            return jsonify({'error': 'Invalid platform'}), 400
        
        # Mark platform as inactive (don't delete, keep for history)
        update_query = """
            UPDATE platform_credentials 
            SET is_active = FALSE, updated_at = CURRENT_TIMESTAMP
            WHERE platform_name = %s
        """
        
        execute_insert(update_query, (platform,))
        
        return jsonify({
            'message': f'{platform.capitalize()} disconnected successfully',
            'platform': platform
        }), 200
        
    except Exception as e:
        print(f"Error in disconnect_integration: {e}")
        return jsonify({'error': 'Failed to disconnect integration'}), 500

# ============================================================
# ERROR HANDLERS
# ============================================================

@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors."""
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors."""
    return jsonify({'error': 'Internal server error'}), 500

# ============================================================
# RUN APPLICATION
# ============================================================

if __name__ == '__main__':
    import os
    port = int(os.environ.get('PORT', Config.PORT))
    
    print("=" * 50)
    print("Task Sync Hub API Server")
    print("=" * 50)
    print(f"Server running on: http://{Config.HOST}:{port}")
    print(f"Database: {Config.DB_NAME}")
    print(f"N8N Webhook: {Config.N8N_WEBHOOK_URL}")
    print("=" * 50)
    
    app.run(
        host=Config.HOST,
        port=port,
        debug=Config.DEBUG
    )
