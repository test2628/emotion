import os
import cv2
import numpy as np
import base64
from flask import Flask, render_template, Response, jsonify, request
from emotion_detector import EmotionDetector

app = Flask(__name__)
app.secret_key = os.environ.get("SESSION_SECRET")

emotion_detector = EmotionDetector()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/process_frame', methods=['POST'])
def process_frame():
    try:
        data = request.get_json()
        if data.get('test_mode'):
            emotion_detector.enable_test_mode()
            return jsonify(emotion_detector._get_test_emotion())

        # Get base64 image from request
        image_data = data['image'].split(',')[1]
        image_bytes = base64.b64decode(image_data)

        # Convert to numpy array
        nparr = np.frombuffer(image_bytes, np.uint8)
        frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        # Process frame and get emotions
        emotions = emotion_detector.detect_emotion(frame)

        return jsonify(emotions)
    except Exception as e:
        return jsonify({'error': str(e), 'message': 'Failed to process frame'}), 500