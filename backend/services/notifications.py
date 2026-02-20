import logging
from ..mongo import get_collection, oid

logger = logging.getLogger('notifications')

def trigger_parent_alert(child_user_id, message):
    # find parent links where child is linked_user_id
    links = get_collection('family_links')
    users = get_collection('users')
    rows = links.find({'linked_user_id': oid(child_user_id), 'status': 'accepted'})
    parent_ids = [str(r.get('requester_id')) for r in rows]
    for pid in parent_ids:
        user = users.find_one({'_id': oid(pid)})
        logger.info(f"Notify parent {user.get('email') if user else pid}: {message}")
    return True
