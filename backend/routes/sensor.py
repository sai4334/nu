from flask import Blueprint, request, jsonify, current_app
from ..mongo import get_collection, oid
from ..services.sensor_processing import smooth_signal, detect_steps, detect_meal, detect_abnormal_hr
from ..services.hardware_control import trigger_vibration
from ..app import socketio
from flask_socketio import emit
from flask_jwt_extended import jwt_required, get_jwt_identity

sensor_bp = Blueprint('sensor', __name__)


@sensor_bp.route('/stream', methods=['POST'])
@jwt_required()
def stream():
    data = request.get_json() or {}
    user_id = get_jwt_identity()
    hr_series = data.get('heart_rate_series', [])
    motion_series = data.get('motion_series', [])
    temperature = data.get('temperature')

    if not hr_series or not motion_series:
        return jsonify({'msg': 'missing_series'}), 400

    # Process
    smoothed = smooth_signal(hr_series)
    steps = detect_steps(motion_series)
    meal = detect_meal(smoothed, motion_series)
    abnormal = detect_abnormal_hr(smoothed)

    # Store aggregated values in MongoDB
    readings = get_collection('sensor_readings')
    from datetime import datetime
    reading_doc = {'user_id': oid(user_id), 'heart_rate': float(smoothed[-1]), 'motion': float(steps), 'temperature': temperature, 'timestamp': datetime.utcnow()}
    readings.insert_one(reading_doc)

    # Trigger actions
    if meal:
        trigger_vibration(user_id, reason='meal_detected')
    if abnormal:
        trigger_vibration(user_id, reason='abnormal_hr')

    # Emit live update to connected dashboard clients
    try:
        payload = {'user_id': user_id, 'heart_rate': float(smoothed[-1]), 'steps': steps, 'meal_detected': bool(meal), 'abnormal_hr': bool(abnormal)}
        socketio.emit('live_update', payload, namespace='/live')
    except Exception:
        pass

    return jsonify({'heart_rate': smoothed[-1], 'steps': steps, 'meal_detected': bool(meal), 'abnormal_hr': bool(abnormal)})


@sensor_bp.route('/ingest', methods=['POST'])
@jwt_required()
def ingest():
    data = request.get_json() or {}
    user_id = get_jwt_identity()
    hr = data.get('heart_rate')
    motion = data.get('motion')
    temperature = data.get('temperature')
    spo2 = data.get('spo2')
    readings = get_collection('sensor_readings')
    from datetime import datetime
    reading_doc = {'user_id': oid(user_id), 'heart_rate': hr, 'motion': motion, 'temperature': temperature, 'spo2': spo2, 'timestamp': datetime.utcnow()}
    readings.insert_one(reading_doc)
    return jsonify({'msg': 'ok'})
