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

function updateChart() {
    chart.data.labels = emotionHistory.map(entry => 
        entry.timestamp.toLocaleTimeString()
    );
    chart.data.datasets[0].data = emotionHistory.map(entry => 
        entry.confidence
    );
    chart.update();
}
