from flask import Blueprint, request, jsonify
from ..services.hardware_control import trigger_vibration
from flask_jwt_extended import jwt_required

hardware_bp = Blueprint('hardware', __name__)


@hardware_bp.route('/vibrate', methods=['POST'])
@jwt_required()
def vibrate():
    data = request.get_json() or {}
    user_id = data.get('user_id')
    reason = data.get('reason', 'manual')
    trigger_vibration(user_id, reason=reason)
    return jsonify({'msg': 'vibration_sent'})
