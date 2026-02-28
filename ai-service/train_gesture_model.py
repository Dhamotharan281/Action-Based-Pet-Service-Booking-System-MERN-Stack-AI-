"""
Optional: Run this script to pre-train and save the gesture model.
The main app.py will auto-train if no model.pkl exists.

For better accuracy, collect real hand landmark data and retrain.
"""
from gesture_classifier import GestureClassifier
import numpy as np

print("🤖 Training PawSign Gesture Recognition Model")
print("=" * 50)
print("Using: RandomForestClassifier (scikit-learn)")
print("Features: 63 (21 landmarks × 3 coordinates)")
print("Classes: 26 ASL letters (A-Z)")
print()

clf = GestureClassifier()
print()
print("✅ Model ready! Saved as model.pkl")
print("📊 Model info:")
if clf.model:
    print(f"   Trees: {clf.model.n_estimators}")
    print(f"   Max depth: {clf.model.max_depth}")
    print(f"   Features: 63")
    print(f"   Classes: {len(clf.letters)}")
