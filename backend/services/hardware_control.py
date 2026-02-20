import logging

logger = logging.getLogger('hardware_control')

def trigger_vibration(user_id, reason='generic'):
    # Placeholder: in real deployment this would call a device gateway
    logger.info(f'Trigger vibration for user {user_id}: {reason}')
    # Could call external service, MQTT broker, or GPIO proxy
    return True
