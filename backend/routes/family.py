from flask import Blueprint, request, jsonify
from ..mongo import get_collection, oid
from flask_jwt_extended import jwt_required, get_jwt_identity

family_bp = Blueprint('family', __name__)


@family_bp.route('/connect', methods=['POST'])
@jwt_required()
def connect():
    data = request.get_json() or {}
    user_id = get_jwt_identity()
    target_id = data.get('target_id')
    if not target_id:
        return jsonify({'msg': 'target_id required'}), 400
    links = get_collection('family_links')
    doc = {'requester_id': oid(user_id), 'linked_user_id': oid(target_id), 'status': 'pending'}
    links.insert_one(doc)
    return jsonify({'msg': 'requested'})


@family_bp.route('/report/<user_id>', methods=['GET'])
@jwt_required()
def report(user_id):
    # child compliance report: last food log and last sensor reading summaries
    logs = get_collection('food_logs')
    reads = get_collection('sensor_readings')
    last_food = logs.find_one({'user_id': oid(user_id)}, sort=[('_id', -1)])
    last_read = reads.find_one({'user_id': oid(user_id)}, sort=[('_id', -1)])
    return jsonify({'last_food': last_food, 'last_read': last_read})
