# ============================================================
# Task Sync Hub - Database Module
# Purpose: Handle all database connections and queries
# ============================================================

import psycopg2
from psycopg2.extras import RealDictCursor
from config import Config

def get_db_connection():
    """
    Create and return a database connection.
    
    Returns:
        connection: PostgreSQL database connection
    """
    try:
        conn = psycopg2.connect(Config.get_db_connection_string())
        return conn
    except Exception as e:
        print(f"Database connection error: {e}")
        raise

def execute_query(query, params=None, fetch=True):
    """
    Execute a database query and return results.
    
    Args:
        query (str): SQL query to execute
        params (tuple): Query parameters (optional)
        fetch (bool): Whether to fetch results (default: True)
    
    Returns:
        list: Query results as list of dictionaries (if fetch=True)
        None: If fetch=False
    """
    conn = None
    cursor = None
    
    try:
        conn = get_db_connection()
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        
        if params:
            cursor.execute(query, params)
        else:
            cursor.execute(query)
        
        if fetch:
            results = cursor.fetchall()
            conn.commit()
            return results
        else:
            conn.commit()
            return None
            
    except Exception as e:
        if conn:
            conn.rollback()
        print(f"Query execution error: {e}")
        raise
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

def execute_insert(query, params=None, return_id=False):
    """
    Execute an INSERT query and optionally return the inserted ID.
    
    Args:
        query (str): SQL INSERT query
        params (tuple): Query parameters (optional)
        return_id (bool): Whether to return the inserted ID (default: False)
    
    Returns:
        str/None: Inserted ID if return_id=True, None otherwise
    """
    conn = None
    cursor = None
    
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        if params:
            cursor.execute(query, params)
        else:
            cursor.execute(query)
        
        if return_id:
            inserted_id = cursor.fetchone()[0]
            conn.commit()
            return inserted_id
        else:
            conn.commit()
            return None
            
    except Exception as e:
        if conn:
            conn.rollback()
        print(f"Insert execution error: {e}")
        raise
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()
