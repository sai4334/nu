from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity, decode_token
from ..models.sensorreading import SensorReading
from ..ml.metabolic_model import model
from ..app import socketio
from flask_socketio import join_room, leave_room, disconnect

dashboard_bp = Blueprint('dashboard', __name__)


@dashboard_bp.route('/live', methods=['GET'])
@jwt_required()
def live():
    user_id = get_jwt_identity()
    last = SensorReading.query.filter_by(user_id=user_id).order_by(SensorReading.timestamp.desc()).first()
    if not last:
        return jsonify({'msg': 'no_data'}), 404
    # compute simple hydration/fatigue placeholders
    hydration_score = max(0.0, 1.0 - (last.temperature or 36.5 - 36.5) * 0.1)
    fatigue_score = 0.0
    return jsonify({'heart_rate': last.heart_rate, 'steps': last.motion, 'hydration_score': hydration_score, 'fatigue_score': fatigue_score, 'last_meal': None})


@socketio.on('connect', namespace='/live')
def socket_connect():
    # Validate JWT passed either as query param `token` or `Authorization` header
    token = request.args.get('token') or request.headers.get('Authorization')
    if token and token.startswith('Bearer '):
        token = token.split(' ', 1)[1]
    if not token:
        disconnect()
        return
    try:
        decoded = decode_token(token)
        # token identity is usually in 'sub'
        user_id = decoded.get('sub') or decoded.get('identity')
        if not user_id:
            disconnect()
            return
        # join a room for the user for targeted emits
        join_room(str(user_id))
    except Exception:
        disconnect()


@socketio.on('disconnect', namespace='/live')
def socket_disconnect():
    # On disconnect, nothing special required; rooms are ephemeral
    return


@socketio.on('subscribe', namespace='/live')
def handle_subscribe(data):
    # Additional subscribe can accept a user_id but only join if already validated by connect
    user_id = data.get('user_id')
    if user_id:
        join_room(str(user_id))


@socketio.on('unsubscribe', namespace='/live')
def handle_unsub(data):
    user_id = data.get('user_id')
    if user_id:
        leave_room(str(user_id))
