from apscheduler.schedulers.background import BackgroundScheduler
from ..ml.metabolic_model import model
import logging
from ..mongo import get_collection, oid
from ..services.notifications import trigger_parent_alert

logger = logging.getLogger('scheduler')

scheduler = BackgroundScheduler()

def start_scheduler(app):
    @app.before_first_request
    def _start():
        # Retrain every 6 hours
        scheduler.add_job(lambda: _retrain_job(app), 'interval', hours=6, id='retrain_job')
        # Check for missed meals every 15 minutes
        scheduler.add_job(lambda: _check_missed_meals(app), 'interval', minutes=15, id='missed_meals')
        scheduler.start()
        logger.info('Scheduler started')

def _retrain_job(app):
    with app.app_context():
        try:
            model.retrain()
            logger.info('Metabolic model retrained')
        except Exception as e:
            logger.exception('Retrain failed: %s', e)


def _check_missed_meals(app):
    with app.app_context():
        try:
            users_coll = get_collection('users')
            food_coll = get_collection('food_logs')
            from datetime import datetime, timedelta
            now = datetime.utcnow()
            window = timedelta(hours=6)
            for u in users_coll.find():
                uid = str(u.get('_id'))
                last_food = food_coll.find_one({'user_id': oid(uid)}, sort=[('_id', -1)])
                if not last_food:
                    continue
                # MongoDB ObjectId contains timestamp; convert to datetime via insertion time if needed
                # For simplicity, assume `last_food` contains an inserted timestamp field; if not, skip time check
                lf_time = last_food.get('timestamp')
                if not lf_time:
                    continue
                if now - lf_time > window:
                    trigger_parent_alert(uid, 'Meal not logged within expected window')
        except Exception:
            logger.exception('Missed meal check failed')
