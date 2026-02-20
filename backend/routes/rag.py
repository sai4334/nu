from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..rag.aunty import aunty

rag_bp = Blueprint('rag', __name__)


@rag_bp.route('/aunty', methods=['POST'])
@jwt_required()
def aunty_route():
    data = request.get_json() or {}
    user_id = get_jwt_identity()
    prompt = data.get('prompt', '')
    confirm = data.get('confirm', False)
    resp = aunty.respond(user_id, prompt, confirm=confirm)
    return jsonify(resp)
