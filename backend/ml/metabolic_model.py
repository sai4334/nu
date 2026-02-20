import numpy as np
from datetime import datetime
from ..mongo import get_collection, oid

class MetabolicModel:
    def __init__(self):
        self.trained = False

    def compute_baseline(self, hr_series):
        if not hr_series:
            return None
        return float(np.median(hr_series))

    def compute_post_meal_spike(self, hr_series):
        if not hr_series:
            return 0.0
        peak = max(hr_series[-10:]) if len(hr_series) >= 10 else max(hr_series)
        baseline = self.compute_baseline(hr_series)
        return float(peak - baseline) if baseline is not None else 0.0

    def compute_activity_load(self, motion_series):
        if not motion_series:
            return 0.0
        return float(np.mean(motion_series))

    def compute_fatigue_score(self, hrv, activity_load):
        # simple heuristic: higher activity + low HRV => fatigue
        if hrv is None:
            return 0.0
        score = max(0.0, (activity_load * 0.5) + (1.0 - min(1.0, hrv/50.0)) * 0.5)
        return float(score)

    def recommend_intensity(self, baseline, spike, activity_load, fatigue_score):
        # return 'low','moderate','high'
        if fatigue_score > 0.6:
            return 'low'
        load = activity_load + (spike/20.0)
        if load < 1.0:
            return 'moderate'
        if load < 2.0:
            return 'moderate'
        return 'high'

    def retrain(self):
        # Placeholder retrain routine: could load data and fit incremental model
        self.trained = True
        # Optionally compute global risk summary and store
        # Example: store a dummy health risk for debug; real logic should compute meaningful value
        try:
            # No-op: in real setup we'd process DB records
            pass
        except Exception:
            pass

model = MetabolicModel()

def evaluate_and_store_risk(user_id, score):
    coll = get_collection('health_risks')
    doc = {'user_id': oid(user_id), 'risk_score': float(score), 'detected_at': datetime.utcnow()}
    coll.insert_one(doc)
