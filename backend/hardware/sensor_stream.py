"""Helpers for Raspberry Pi sensor POSTs.

The Pi should POST JSON with arrays to /sensor/stream (handled by routes/sensor.py).
This module contains helpers if the Pi code is placed in the backend.
"""
from typing import List
from ..services.sensor_processing import smooth_signal, detect_steps, detect_meal

def handle_incoming_payload(payload: dict):
    hr = payload.get('heart_rate_series', [])
    motion = payload.get('motion_series', [])
    temperature = payload.get('temperature')
    smoothed = smooth_signal(hr)
    steps = detect_steps(motion)
    meal = detect_meal(smoothed, motion)
    return {'smoothed': smoothed, 'steps': steps, 'meal': meal, 'temperature': temperature}
