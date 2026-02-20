from ..db import db
from ..models.user import User
from ..services.hardware_control import trigger_vibration

class Aunty:
    def __init__(self):
        pass

    def respond(self, user_id, prompt, confirm=False):
        user = User.query.get(user_id)
        age = (user.age or 30)
        # Very short, sassy responses driven by commands
        cmd = prompt.strip().lower()
        if 'send' in cmd and 'alert' in cmd:
            if not confirm:
                return {'reply_key': 'confirm_required', 'reply': 'Confirm? Say it again.'}
            # risky action: trigger vibration and log
            trigger_vibration(user_id, reason='aunty_alert')
            return {'reply_key': 'alert_sent', 'reply': 'Done. I buzzed them.'}

        if 'status' in cmd:
            return {'reply_key': 'status', 'reply': f"Age:{age} HR status fetched."}

        # default
        return {'reply_key': 'noop', 'reply': 'Nope. Try a command.'}

aunty = Aunty()
