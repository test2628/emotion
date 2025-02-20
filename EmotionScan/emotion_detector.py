import cv2
import numpy as np
from datetime import datetime

class EmotionDetector:
    def __init__(self):
        # Load face detection cascade
        self.face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

        # Emotion labels
        self.emotions = ['Angry', 'Happy', 'Neutral', 'Sad', 'Surprised']

        # Test mode state
        self.test_mode = False
        self.test_mode_start = None

    def enable_test_mode(self):
        """Enable test mode when webcam is not available"""
        self.test_mode = True
        self.test_mode_start = datetime.now()

    def disable_test_mode(self):
        """Disable test mode"""
        self.test_mode = False
        self.test_mode_start = None

    def detect_emotion(self, frame):
        if self.test_mode:
            return self._get_test_emotion()

        # Convert to grayscale
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

        # Detect faces
        faces = self.face_cascade.detectMultiScale(gray, 1.1, 4)

        if len(faces) == 0:
            return {'emotion': None, 'confidence': 0, 'mode': 'webcam'}

        # For demo purposes, return random emotion with confidence
        # In a real implementation, this would use a trained model
        emotion = np.random.choice(self.emotions)
        confidence = np.random.uniform(0.6, 0.9)

        return {
            'emotion': emotion,
            'confidence': float(confidence),
            'mode': 'webcam'
        }

    def _get_test_emotion(self):
        """Generate test emotions in a more realistic pattern"""
        if not self.test_mode_start:
            return {'emotion': None, 'confidence': 0, 'mode': 'test'}

        # Calculate time since test mode started
        elapsed = (datetime.now() - self.test_mode_start).total_seconds()

        # Create a repeating pattern of emotions
        time_per_emotion = 3  # seconds
        emotion_index = int((elapsed / time_per_emotion) % len(self.emotions))
        emotion = self.emotions[emotion_index]

        # Generate a slightly varying confidence
        base_confidence = 0.75
        variation = np.sin(elapsed) * 0.15
        confidence = base_confidence + variation

        return {
            'emotion': emotion,
            'confidence': float(max(0.6, min(0.9, confidence))),
            'mode': 'test'
        }