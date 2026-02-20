from datetime import datetime
from ..db import db

class SensorReading(db.Model):
    __tablename__ = 'sensor_readings'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    heart_rate = db.Column(db.Float)
    spo2 = db.Column(db.Float)
    motion = db.Column(db.Float)
    temperature = db.Column(db.Float)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'timestamp': self.timestamp.isoformat(),
            'heart_rate': self.heart_rate,
            'spo2': self.spo2,
            'motion': self.motion,
            'temperature': self.temperature,
        }
