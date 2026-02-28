from flask import Flask, request, jsonify
from flask_cors import CORS
import base64
import numpy as np
import cv2
import mediapipe as mp
from gesture_classifier import GestureClassifier
import io
from PIL import Image

app = Flask(__name__)
CORS(app)

# Initialize MediaPipe Hands
mp_hands = mp.solutions.hands
hands = mp_hands.Hands(
    static_image_mode=True,
    max_num_hands=1,
    min_detection_confidence=0.7,
    min_tracking_confidence=0.5
)

# Initialize classifier
classifier = GestureClassifier()

def extract_landmarks(image_np):
    """Extract 21 hand landmarks from image"""
    rgb = cv2.cvtColor(image_np, cv2.COLOR_BGR2RGB)
    results = hands.process(rgb)
    if not results.multi_hand_landmarks:
        return None
    landmarks = results.multi_hand_landmarks[0]
    coords = []
    for lm in landmarks.landmark:
        coords.extend([lm.x, lm.y, lm.z])
    return np.array(coords)

def count_fingers(landmarks_array):
    """Count extended fingers from landmarks"""
    if landmarks_array is None:
        return -1
    
    # Reshape to (21, 3)
    lm = landmarks_array.reshape(21, 3)
    
    # Finger tip and pip indices
    tips = [8, 12, 16, 20]   # index, middle, ring, pinky tips
    pips = [6, 10, 14, 18]   # corresponding PIPs
    
    count = 0
    for tip, pip in zip(tips, pips):
        if lm[tip][1] < lm[pip][1]:  # tip above pip = extended
            count += 1
    
    # Thumb (check x direction)
    if lm[4][0] < lm[3][0]:  # left hand
        count += 1
    
    return count

def classify_gesture(landmarks_array):
    """Classify gesture from landmarks"""
    if landmarks_array is None:
        return "NO_HAND"
    
    finger_count = count_fingers(landmarks_array)
    lm = landmarks_array.reshape(21, 3)
    
    # Check for FIST (all fingers closed)
    all_closed = all(lm[tip][1] > lm[pip][1] for tip, pip in zip([8,12,16,20],[6,10,14,18]))
    if all_closed:
        return "EMERGENCY"
    
    # Check for OPEN PALM (all fingers extended)
    all_open = all(lm[tip][1] < lm[pip][1] for tip, pip in zip([8,12,16,20],[6,10,14,18]))
    if all_open:
        return "TOMORROW"
    
    # Map finger count to gesture
    gesture_map = {
        1: "BOOK",
        2: "CAT",
        3: "DOG",
    }
    return gesture_map.get(finger_count, f"FINGERS_{finger_count}")

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "AI Service Running", "version": "1.0.0"})

@app.route('/predict-gesture', methods=['POST'])
def predict_gesture():
    """Main endpoint: receives base64 image, returns gesture"""
    try:
        data = request.json
        if not data or 'image' not in data:
            return jsonify({"error": "No image provided"}), 400
        
        # Decode base64 image
        image_data = data['image']
        if ',' in image_data:
            image_data = image_data.split(',')[1]
        
        img_bytes = base64.b64decode(image_data)
        img = Image.open(io.BytesIO(img_bytes))
        img_np = np.array(img)
        
        # Convert RGB to BGR for OpenCV
        if img_np.shape[2] == 4:
            img_np = cv2.cvtColor(img_np, cv2.COLOR_RGBA2BGR)
        else:
            img_np = cv2.cvtColor(img_np, cv2.COLOR_RGB2BGR)
        
        # Extract landmarks
        landmarks = extract_landmarks(img_np)
        
        if landmarks is None:
            return jsonify({
                "gesture": "NO_HAND",
                "confidence": 0,
                "message": "No hand detected"
            })
        
        # Classify gesture
        gesture = classify_gesture(landmarks)
        finger_count = count_fingers(landmarks)
        
        return jsonify({
            "gesture": gesture,
            "finger_count": finger_count,
            "confidence": 0.95,
            "landmarks_detected": True,
            "message": f"Detected: {gesture}"
        })
    
    except Exception as e:
        return jsonify({"error": str(e), "gesture": "ERROR"}), 500

@app.route('/predict-letter', methods=['POST'])
def predict_letter():
    """Predict ASL letter for pet name input"""
    try:
        data = request.json
        if not data or 'image' not in data:
            return jsonify({"error": "No image provided"}), 400
        
        image_data = data['image']
        if ',' in image_data:
            image_data = image_data.split(',')[1]
        
        img_bytes = base64.b64decode(image_data)
        img = Image.open(io.BytesIO(img_bytes))
        img_np = np.array(img)
        
        if img_np.shape[2] == 4:
            img_np = cv2.cvtColor(img_np, cv2.COLOR_RGBA2BGR)
        else:
            img_np = cv2.cvtColor(img_np, cv2.COLOR_RGB2BGR)
        
        landmarks = extract_landmarks(img_np)
        
        if landmarks is None:
            return jsonify({"letter": None, "message": "No hand detected"})
        
        # Use classifier for letter prediction
        letter = classifier.predict_letter(landmarks)
        
        return jsonify({
            "letter": letter,
            "confidence": 0.85,
            "message": f"Letter: {letter}"
        })
    
    except Exception as e:
        return jsonify({"error": str(e), "letter": None}), 500

if __name__ == '__main__':
    print("🤖 AI Gesture Service starting on port 5001...")
    app.run(host='0.0.0.0', port=5001, debug=False)
