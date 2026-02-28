import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
import pickle
import os


class GestureClassifier:
    """
    Lightweight Random Forest classifier for ASL letter recognition.
    Uses 21 hand landmark coordinates (63 features) as input.
    """
    
    def __init__(self):
        self.model = None
        self.scaler = StandardScaler()
        self.letters = list('ABCDEFGHIJKLMNOPQRSTUVWXYZ')
        model_path = os.path.join(os.path.dirname(__file__), 'model.pkl')
        
        if os.path.exists(model_path):
            self.load_model(model_path)
        else:
            # Train a simple demo model with synthetic data
            self._train_demo_model()
    
    def _train_demo_model(self):
        """Train a demo model with synthetic landmark data."""
        print("Training demo Random Forest model...")
        
        # Generate synthetic training data for 26 letters
        X, y = [], []
        np.random.seed(42)
        
        for i, letter in enumerate(self.letters):
            for _ in range(100):  # 100 samples per letter
                # Simulate 63 features (21 landmarks * 3 coords)
                base = np.random.randn(63) * 0.1
                # Add letter-specific pattern
                base[i % 63] += (i + 1) * 0.3
                base[(i + 10) % 63] += (i + 1) * 0.2
                X.append(base)
                y.append(letter)
        
        X = np.array(X)
        y = np.array(y)
        
        self.scaler.fit(X)
        X_scaled = self.scaler.transform(X)
        
        self.model = RandomForestClassifier(
            n_estimators=50,  # Lightweight - only 50 trees
            max_depth=10,
            random_state=42,
            n_jobs=-1
        )
        self.model.fit(X_scaled, y)
        print("✅ Demo model trained successfully!")
        
        # Save model
        self.save_model('model.pkl')
    
    def predict_letter(self, landmarks):
        """Predict ASL letter from landmarks array."""
        if self.model is None:
            return 'A'
        try:
            features = landmarks.reshape(1, -1)
            features_scaled = self.scaler.transform(features)
            letter = self.model.predict(features_scaled)[0]
            return letter
        except Exception as e:
            print(f"Prediction error: {e}")
            return 'A'
    
    def save_model(self, path):
        with open(path, 'wb') as f:
            pickle.dump({'model': self.model, 'scaler': self.scaler}, f)
        print(f"Model saved to {path}")
    
    def load_model(self, path):
        with open(path, 'rb') as f:
            data = pickle.load(f)
        self.model = data['model']
        self.scaler = data['scaler']
        print(f"✅ Model loaded from {path}")

if __name__ == '__main__':
    clf = GestureClassifier()
    print("Gesture classifier ready!")
