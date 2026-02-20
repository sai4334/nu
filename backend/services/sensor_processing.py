import numpy as np

def smooth_signal(series, window=5):
    if not series:
        return []
    arr = np.array(series, dtype=float)
    if len(arr) < window:
        return arr.tolist()
    kernel = np.ones(window)/window
    sm = np.convolve(arr, kernel, mode='valid')
    # pad to original length
    pad_left = [sm[0]]*(window-1)
    out = pad_left + sm.tolist()
    return [float(x) for x in out]

def detect_steps(motion_series, threshold=1.0):
    if not motion_series:
        return 0
    arr = np.array(motion_series, dtype=float)
    # simple burst detection: count values above threshold
    return int((arr > threshold).sum())

def detect_meal(hr_smoothed, motion_series):
    # heuristics: post-meal HR spike and reduced motion
    if not hr_smoothed:
        return False
    recent = hr_smoothed[-10:]
    if len(recent) < 3:
        return False
    baseline = float(np.median(recent[:max(1, len(recent)//2)]))
    peak = float(max(recent))
    motion = np.mean(np.array(motion_series[-10:]) if motion_series else [0])
    if peak - baseline > 8 and motion < 0.5:
        return True
    return False

def detect_abnormal_hr(hr_smoothed):
    if not hr_smoothed:
        return False
    recent = hr_smoothed[-20:]
    avg = float(np.mean(recent))
    if avg > 120 or avg < 40:
        return True
    # detect sudden large changes
    diffs = np.abs(np.diff(recent))
    if len(diffs) and np.max(diffs) > 30:
        return True
    return False
