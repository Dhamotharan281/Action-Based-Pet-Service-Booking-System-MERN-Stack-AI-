import numpy as np


def extract_landmarks(hand_landmarks, img_shape):
    """
    Extract 21 hand landmarks as normalized feature vector.
    Returns a flat list of (x, y, z) * 21 = 63 features
    """
    h, w = img_shape[:2]
    landmarks = []

    for lm in hand_landmarks.landmark:
        landmarks.extend([lm.x, lm.y, lm.z])

    # Normalize relative to wrist (landmark 0)
    wrist_x, wrist_y, wrist_z = landmarks[0], landmarks[1], landmarks[2]
    normalized = []
    for i in range(0, len(landmarks), 3):
        normalized.extend([
            landmarks[i] - wrist_x,
            landmarks[i+1] - wrist_y,
            landmarks[i+2] - wrist_z
        ])

    return normalized


def count_fingers(hand_landmarks):
    """
    Count number of extended fingers.
    Returns integer 0-5.
    """
    lm = hand_landmarks.landmark

    # Finger tip and pip landmarks
    finger_tips = [8, 12, 16, 20]   # Index, Middle, Ring, Pinky tips
    finger_pips = [6, 10, 14, 18]   # PIPs

    count = 0

    # Count non-thumb fingers (tip above pip = extended)
    for tip, pip in zip(finger_tips, finger_pips):
        if lm[tip].y < lm[pip].y:  # y increases downward, so tip above pip
            count += 1

    # Thumb: check x axis (left/right)
    # If hand is right-facing (wrist x < middle finger base x)
    if lm[0].x < lm[9].x:  # Right hand
        if lm[4].x < lm[3].x:
            count += 1
    else:  # Left hand
        if lm[4].x > lm[3].x:
            count += 1

    return count


def is_fist(hand_landmarks):
    """Detect if hand is making a fist"""
    lm = hand_landmarks.landmark
    finger_tips = [8, 12, 16, 20]
    finger_mcps = [5, 9, 13, 17]

    closed = 0
    for tip, mcp in zip(finger_tips, finger_mcps):
        if lm[tip].y > lm[mcp].y:
            closed += 1

    return closed >= 4


def is_open_palm(hand_landmarks):
    """Detect open palm gesture"""
    return count_fingers(hand_landmarks) >= 4


def get_gesture_features(hand_landmarks, img_shape):
    """Get combined feature vector for classification"""
    landmarks = extract_landmarks(hand_landmarks, img_shape)
    finger_count = count_fingers(hand_landmarks)
    fist = 1 if is_fist(hand_landmarks) else 0
    palm = 1 if is_open_palm(hand_landmarks) else 0

    # Add meta-features
    features = landmarks + [finger_count, fist, palm]
    return features
