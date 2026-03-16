from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from database import *

app = Flask(__name__, static_folder='../frontend', static_url_path='')
CORS(app)

@app.route('/')
def index():
    return send_from_directory('../frontend', 'index.html')

@app.route('/frontend/<path:filename>')
def frontend(filename):
    return send_from_directory('../frontend', filename)

@app.route('/api/register', methods=['POST'])
def api_register():
    data = request.json
    user = register_user(data['username'], data.get('email'), data['password'])
    if user:
        return jsonify({'success': True, 'user': user})
    return jsonify({'success': False, 'error': 'User exists'}), 400

@app.route('/api/login', methods=['POST'])
def api_login():
    data = request.json
    user = login_user(data['username'], data['password'])
    if user:
        return jsonify({'success': True, 'user': user})
    return jsonify({'success': False, 'error': 'Invalid credentials'}), 401

@app.route('/api/submit_score', methods=['POST'])
def api_submit_score():
    data = request.json
    user_id = get_user_id(data['username'])
    if not user_id:
        return jsonify({'success': False, 'error': 'User not found'}), 404
    success = submit_score(user_id, data['wpm'], data['accuracy'], data['difficulty'])
    return jsonify({'success': success})

@app.route('/api/leaderboard')
def api_leaderboard():
    lb = get_leaderboard()
    return jsonify(lb)

@app.route('/api/history')
def api_history():
    username = request.args.get('user')
    history = get_user_history(username)
    return jsonify(history)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
