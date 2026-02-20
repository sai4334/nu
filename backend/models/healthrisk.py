from datetime import datetime
from ..db import db

class HealthRisk(db.Model):
    __tablename__ = 'health_risks'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    risk_score = db.Column(db.Float)
    detected_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'risk_score': self.risk_score,
            'detected_at': self.detected_at.isoformat(),
        }
