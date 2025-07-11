from flask import Blueprint, send_from_directory, send_file
import os

static_bp = Blueprint('static_files', __name__)

@static_bp.route('/')
def index():
    # Serve index.html from the frontend directory
    frontend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../frontend'))
    return send_from_directory(frontend_dir, 'index.html')

@static_bp.route('/static/<path:filename>')
def static_files(filename):
    static_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../static'))
    file_path = os.path.join(static_dir, filename)
    if not os.path.exists(file_path):
        return "File not found", 404
    if filename.endswith('.js'):
        response = send_file(file_path, mimetype='application/javascript')
        response.headers['Content-Type'] = 'application/javascript; charset=utf-8'
        response.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
        response.headers['Pragma'] = 'no-cache'
        response.headers['Expires'] = '0'
        return response
    return send_file(file_path)

@static_bp.route('/mystatic/<path:filename>')
def mystatic_files(filename):
    file_path = os.path.join('static', filename)
    if filename.endswith('.js'):
        return send_file(file_path, mimetype='application/javascript')
    return send_file(file_path)

@static_bp.route('/frontend/<path:filename>')
def frontend_files(filename):
    frontend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../frontend'))
    file_path = os.path.join(frontend_dir, filename)
    if not os.path.exists(file_path):
        return "File not found", 404
    if filename.endswith('.js'):
        response = send_file(file_path, mimetype='application/javascript')
        response.headers['Content-Type'] = 'application/javascript; charset=utf-8'
        response.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
        response.headers['Pragma'] = 'no-cache'
        response.headers['Expires'] = '0'
        return response
    if filename.endswith('.css'):
        response = send_file(file_path, mimetype='text/css')
        response.headers['Content-Type'] = 'text/css; charset=utf-8'
        response.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
        response.headers['Pragma'] = 'no-cache'
        response.headers['Expires'] = '0'
        return response
    return send_file(file_path)

@static_bp.route('/dist/<path:filename>')
def dist_files(filename):
    dist_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../dist'))
    file_path = os.path.join(dist_dir, filename)
    if not os.path.exists(file_path):
        return "File not found", 404
    if filename.endswith('.js'):
        response = send_file(file_path, mimetype='application/javascript')
        response.headers['Content-Type'] = 'application/javascript; charset=utf-8'
        response.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
        response.headers['Pragma'] = 'no-cache'
        response.headers['Expires'] = '0'
        return response
    if filename.endswith('.css'):
        response = send_file(file_path, mimetype='text/css')
        response.headers['Content-Type'] = 'text/css; charset=utf-8'
        response.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
        response.headers['Pragma'] = 'no-cache'
        response.headers['Expires'] = '0'
        return response
    return send_file(file_path)
