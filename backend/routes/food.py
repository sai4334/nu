from flask import Blueprint, request, jsonify
import requests
from ..mongo import get_collection, oid
from flask_jwt_extended import jwt_required, get_jwt_identity

food_bp = Blueprint('food', __name__)

OFF_SEARCH = 'https://world.openfoodfacts.org/cgi/search.pl'


def query_off(text, page_size=1):
    params = {'search_terms': text, 'search_simple': 1, 'action': 'process', 'json': 1, 'page_size': page_size}
    r = requests.get(OFF_SEARCH, params=params, timeout=10)
    if r.status_code != 200:
        return None
    return r.json()


@food_bp.route('/analyze', methods=['POST'])
@jwt_required()
def analyze():
    data = request.get_json() or {}
    user_id = get_jwt_identity()
    text = data.get('text')
    method = data.get('method', 'manual')
    quantity = data.get('quantity')
    food_name = data.get('food_name')

    if method == 'manual' and not food_name:
        return jsonify({'msg': 'food_name required for manual'}), 400

    logs = get_collection('food_logs')

    if method == 'camera' or (method == 'manual' and not (food_name and quantity)):
        # try OpenFoodFacts by text
        res = query_off(text or food_name or '')
        if not res or not res.get('products'):
            return jsonify({'msg': 'not_found'}), 404
        p = res['products'][0]
        nutriments = p.get('nutriments', {})
        calories = nutriments.get('energy-kcal_100g') or nutriments.get('energy-kcal')
        protein = nutriments.get('proteins_100g')
        carbs = nutriments.get('carbohydrates_100g')
        fat = nutriments.get('fat_100g')
        q = quantity or '1 serving'
        from datetime import datetime
        fl_doc = {'user_id': oid(user_id), 'method': method, 'food_name': p.get('product_name', 'unknown'), 'quantity': q, 'protein': protein, 'carbs': carbs, 'fat': fat, 'calories': calories, 'timestamp': datetime.utcnow()}
        res = logs.insert_one(fl_doc)
        fl_doc['_id'] = str(res.inserted_id)
        return jsonify({'logged': fl_doc})

    # manual structured entry
    from datetime import datetime
    fl_doc = {'user_id': oid(user_id), 'method': 'manual', 'food_name': food_name, 'quantity': quantity, 'protein': data.get('protein'), 'carbs': data.get('carbs'), 'fat': data.get('fat'), 'calories': data.get('calories'), 'timestamp': datetime.utcnow()}
    res = logs.insert_one(fl_doc)
    fl_doc['_id'] = str(res.inserted_id)
    return jsonify({'logged': fl_doc})
