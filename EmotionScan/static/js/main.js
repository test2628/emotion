let videoElement;
let canvas;
let emotionHistory = [];
let chart;
let testMode = false;

document.addEventListener('DOMContentLoaded', () => {
    initializeWebcam();
    initializeChart();
});

async function initializeWebcam() {
    videoElement = document.getElementById('webcam');
    const statusElement = document.getElementById('status');

    try {
        // First check if getUserMedia is supported
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            throw new Error('Your browser does not support webcam access');
        }

        // Request webcam access with specific constraints
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                width: { ideal: 640 },
                height: { ideal: 480 },
                facingMode: 'user'
            }
        });

        videoElement.srcObject = stream;
        await videoElement.play();  // Ensure video starts playing

        // Create canvas for frame capture
        canvas = document.createElement('canvas');
        canvas.width = 640;
        canvas.height = 480;

        // Update status to active
        statusElement.innerHTML = `
            <span class="status-indicator status-active"></span>
            Webcam Active
        `;

        // Start processing frames
        setInterval(processFrame, 1000);

    } catch (error) {
        console.error('Webcam access error:', error);
        handleWebcamError(error);
    }
}

function handleWebcamError(error) {
    const statusElement = document.getElementById('status');
    const videoContainer = videoElement.parentElement;

    // Show user-friendly error message
    statusElement.innerHTML = `
        <span class="status-indicator status-inactive"></span>
        <div class="error-message">
            ${getErrorMessage(error)}
            <br>
            <small>Switching to test mode for demonstration...</small>
        </div>
    `;

    // Disable video element
    videoElement.style.display = 'none';

    // Show placeholder
    const placeholder = document.createElement('div');
    placeholder.className = 'webcam-placeholder';
    placeholder.innerHTML = `
        <div class="placeholder-content">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                <circle cx="12" cy="13" r="4"/>
            </svg>
            <p>Test Mode Active</p>
        </div>
    `;
    videoContainer.insertBefore(placeholder, videoElement);

    // Enable test mode
    testMode = true;
    setInterval(processFrame, 1000);
}

function getErrorMessage(error) {
    if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
        return 'No camera detected. Running in test mode.';
    } else if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        return 'Camera access denied. Running in test mode.';
    } else if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
        return 'Camera is in use by another application. Running in test mode.';
    } else {
        return 'Running in test mode: ' + error.message;
    }
}

function processFrame() {
    if (testMode) {
        // Send test mode request
        fetch('/process_frame', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ test_mode: true })
        })
        .then(response => response.json())
        .then(data => {
            updateEmotionDisplay(data);
            updateEmotionHistory(data);
        })
        .catch(error => {
            console.error('Error:', error);
            updateErrorState(error);
        });
        return;
    }

    if (!videoElement || !canvas || videoElement.style.display === 'none') {
        return; // Skip processing if video is not available
    }

    const context = canvas.getContext('2d');
    context.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

    // Convert canvas to base64
    const imageData = canvas.toDataURL('image/jpeg');

    // Send to backend
    fetch('/process_frame', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ image: imageData })
    })
    .then(response => response.json())
    .then(data => {
        updateEmotionDisplay(data);
        updateEmotionHistory(data);
    })
    .catch(error => {
        console.error('Error:', error);
        updateErrorState(error);
    });
}

function updateErrorState(error) {
    const statusElement = document.getElementById('status');
    statusElement.innerHTML = `
        <span class="status-indicator status-inactive"></span>
        Error processing frame: ${error.message}
    `;
}

function updateEmotionDisplay(data) {
    if (!data.emotion) return;

    const emotionElement = document.getElementById('current-emotion');
    const confidenceElement = document.getElementById('confidence-bar');

    emotionElement.textContent = `${data.emotion}${data.mode === 'test' ? ' (Test Mode)' : ''}`;
    confidenceElement.style.width = `${data.confidence * 100}%`;
}

function updateEmotionHistory(data) {
    if (!data.emotion) return;

    emotionHistory.push({
        emotion: data.emotion,
        confidence: data.confidence,
        timestamp: new Date()
    });

    // Keep only last 10 entries
    if (emotionHistory.length > 10) {
        emotionHistory.shift();
    }

    updateChart();
}

function initializeChart() {
    const ctx = document.getElementById('emotion-chart').getContext('2d');
    chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Emotion Confidence',
                data: [],
                borderColor: '#3498DB',
                backgroundColor: 'rgba(52, 152, 219, 0.1)',
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 1
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}