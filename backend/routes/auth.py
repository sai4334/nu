from flask import Blueprint, request, jsonify
from werkzeug.exceptions import BadRequest
from ..mongo import get_collection, oid
from flask_jwt_extended import create_access_token
import bcrypt

auth_bp = Blueprint('auth', __name__)


@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    email = data.get('email')
    password = data.get('password')
    name = data.get('name')
    if not email or not password or not name:
        raise BadRequest('name, email, password required')

    users = get_collection('users')
    if users.find_one({'email': email}):
        return jsonify({'msg': 'email_taken'}), 400

    pw_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    from datetime import datetime
    doc = {'name': name, 'email': email, 'password_hash': pw_hash, 'created_at': datetime.utcnow()}
    res = users.insert_one(doc)
    user_id = str(res.inserted_id)
    token = create_access_token(identity=user_id)
    doc['_id'] = user_id
    return jsonify({'access_token': token, 'user': {'id': user_id, 'name': name, 'email': email}})


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = data.get('email')
    password = data.get('password')
    if not email or not password:
        raise BadRequest('email and password required')
    users = get_collection('users')
    user = users.find_one({'email': email})
    if not user:
        return jsonify({'msg': 'bad_credentials'}), 401
    if not bcrypt.checkpw(password.encode('utf-8'), user.get('password_hash', '').encode('utf-8')):
        return jsonify({'msg': 'bad_credentials'}), 401
    token = create_access_token(identity=str(user['_id']))
    out = {'id': str(user['_id']), 'name': user.get('name'), 'email': user.get('email')}
    return jsonify({'access_token': token, 'user': out})
