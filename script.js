// Variables globales
const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const statusDiv = document.getElementById('status');
const toggleBtn = document.getElementById('toggleBtn');

let modelsLoaded = false;
let cameraActive = false;

// Colores para las emociones
const emotionColors = {
    'neutral': '#95a5a6',
    'happy': '#f1c40f',
    'sad': '#3498db',
    'angry': '#e74c3c',
    'fearful': '#9b59b6',
    'disgusted': '#27ae60',
    'surprised': '#e67e22'
};

// Inicialización
async function init() {
    try {
        statusDiv.textContent = '⏳ Cargando modelos...';
        statusDiv.className = 'status loading';

        // Cargar modelos necesarios
        await Promise.all([
            faceapi.nets.ssdMobilenetv1.loadFromUri('./models'),
            faceapi.nets.ageGenderNet.loadFromUri('./models'),
            faceapi.nets.faceExpressionNet.loadFromUri('./models'),
            faceapi.nets.faceLandmark68Net.loadFromUri('./models')
        ]);

        modelsLoaded = true;
        statusDiv.textContent = '✅ Modelos cargados. Haz clic en "Iniciar Cámara"';
        statusDiv.className = 'status ready';
        toggleBtn.disabled = false;
    } catch (error) {
        console.error('Error cargando modelos:', error);
        statusDiv.textContent = '❌ Error al cargar los modelos';
        statusDiv.className = 'status loading';
    }
}

// Alternar cámara
async function toggleCamera() {
    if (!modelsLoaded) {
        alert('Los modelos aún se están cargando. Intenta más tarde.');
        return;
    }

    if (cameraActive) {
        stopCamera();
    } else {
        startCamera();
    }
}

// Iniciar cámara
async function startCamera() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 640 }, height: { ideal: 480 } }
        });

        video.srcObject = stream;
        cameraActive = true;
        toggleBtn.textContent = 'Detener Cámara';
        statusDiv.textContent = '🎥 Cámara activa - Detectando...';
        statusDiv.className = 'status detecting';

        // Ajustar canvas al tamaño del video
        video.onloadedmetadata = () => {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            detectFaces();
        };
    } catch (error) {
        console.error('Error accediendo a la cámara:', error);
        statusDiv.textContent = '❌ Error al acceder a la cámara';
        statusDiv.className = 'status loading';
        
        let errorMessage = 'No se pudo acceder a la cámara. Verifica los permisos de tu navegador.';
        if (error.name === 'NotAllowedError') {
            errorMessage = 'Acceso a la cámara denegado. Por favor, permite el acceso a la cámara en la configuración de tu navegador.';
        } else if (error.name === 'NotFoundError') {
            errorMessage = 'No se encontró ninguna cámara. Asegúrate de que tu cámara esté conectada y funcionando.';
        } else if (error.name === 'NotReadableError') {
            errorMessage = 'La cámara está siendo utilizada por otra aplicación. Cierra la otra aplicación e inténtalo de nuevo.';
        }
        
        alert(errorMessage);
    }
}

// Detener cámara
function stopCamera() {
    const stream = video.srcObject;
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
    }
    video.srcObject = null;
    cameraActive = false;
    toggleBtn.textContent = 'Iniciar Cámara';
    statusDiv.textContent = '⏸️ Cámara detenida';
    statusDiv.className = 'status ready';
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    clearDetections();
}

// Detectar rostros
async function detectFaces() {
    if (!cameraActive) return;

    try {
        // Detectar todos los rostros con edad, género y expresiones
        const detections = await faceapi
            .detectAllFaces(video)
            .withFaceLandmarks()
            .withFaceExpressions()
            .withAgeAndGender();

        // Limpiar canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Dibujar detecciones
        if (detections && detections.length > 0) {
            drawDetections(detections);
            updateInfo(detections);
        } else {
            clearDetections();
        }
    } catch (error) {
        console.error('Error en detección:', error);
    }

    // Continuar detectando
    requestAnimationFrame(detectFaces);
}

// Dibujar detecciones en el canvas
function drawDetections(detections) {
    detections.forEach((detection, index) => {
        const { x, y, width, height } = detection.detection.box;

        // Dibujar rectángulo del rostro
        ctx.strokeStyle = '#667eea';
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, width, height);

        // Información del rostro
        const age = Math.round(detection.age);
        const expressions = detection.expressions;
        const topEmotion = Object.keys(expressions).reduce((a, b) =>
            expressions[a] > expressions[b] ? a : b
        );

        // Dibujar texto
        const gender = detection.gender === 'male' ? 'Hombre' : 'Mujer';
        const text = `Edad: ${age} | ${gender} | ${topEmotion.charAt(0).toUpperCase() + topEmotion.slice(1)}`;
        ctx.fillStyle = '#667eea';
        ctx.font = 'bold 14px Arial';
        ctx.fillRect(x, y - 30, ctx.measureText(text).width + 10, 25);
        ctx.fillStyle = 'white';
        ctx.fillText(text, x + 5, y - 12);

        // Dibujar puntos de referencia (landmarks)
        ctx.fillStyle = '#764ba2';
        ctx.globalAlpha = 0.5;
        detection.landmarks.positions.forEach(point => {
            ctx.beginPath();
            ctx.arc(point.x, point.y, 2, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.globalAlpha = 1.0;
    });
}

// Actualizar información en el panel
function updateInfo(detections) {
    // Actualizar cantidad de rostros
    document.querySelector('#faceCount .value').textContent = detections.length;

    if (detections.length === 0) {
        clearDetections();
        return;
    }

    // Procesar el primer rostro detectado
    const detection = detections[0];
    const age = Math.round(detection.age);
    const gender = detection.gender === 'male' ? 'Hombre' : 'Mujer';
    const genderConfidence = Math.round(detection.genderProbability * 100);
    const expressions = detection.expressions;

    // Actualizar edad
    const ageInfo = document.getElementById('ageInfo');
    ageInfo.innerHTML = `<div class="detection-item">
        <span class="label">Rango estimado</span>
        <span class="value">${age} años</span>
    </div>`;

    // Actualizar género
    const genderInfo = document.getElementById('genderInfo');
    genderInfo.innerHTML = `<div class="detection-item">
        <span class="label">${gender}</span>
        <span class="value">${genderConfidence}%</span>
    </div>`;

    // Encontrar emoción principal
    const topEmotion = Object.keys(expressions).reduce((a, b) =>
        expressions[a] > expressions[b] ? a : b
    );
    const emotionConfidence = Math.round(expressions[topEmotion] * 100);

    // Actualizar emociones principales
    const emotionsInfo = document.getElementById('emotionsInfo');
    const emotionEmoji = getEmotionEmoji(topEmotion);
    emotionsInfo.innerHTML = `<div class="detection-item">
        <span class="label">${emotionEmoji} ${topEmotion.charAt(0).toUpperCase() + topEmotion.slice(1)}</span>
        <span class="value">${emotionConfidence}%</span>
    </div>`;

    // Actualizar gráfico de emociones
    const emotionsChart = document.getElementById('emotionsChart');
    let chartHTML = '';

    Object.entries(expressions).forEach(([emotion, confidence]) => {
        const percentage = Math.round(confidence * 100);
        const emoji = getEmotionEmoji(emotion);
        chartHTML += `
            <div class="emotion-bar">
                <span class="emotion-name">${emoji} ${emotion}</span>
                <div class="emotion-progress">
                    <div class="emotion-fill" style="width: ${percentage}%"></div>
                </div>
                <span class="emotion-percentage">${percentage}%</span>
            </div>
        `;
    });

    emotionsChart.innerHTML = chartHTML;
}

// Obtener emoji para cada emoción
function getEmotionEmoji(emotion) {
    const emojis = {
        'neutral': '😐',
        'happy': '😊',
        'sad': '😢',
        'angry': '😠',
        'fearful': '😨',
        'disgusted': '🤢',
        'surprised': '😲'
    };
    return emojis[emotion] || '😶';
}

    // Limpiar información
function clearDetections() {
    document.querySelector('#faceCount .value').textContent = '0';
    document.getElementById('ageInfo').innerHTML = '<div class="no-faces">Sin rostros detectados</div>';
    document.getElementById('genderInfo').innerHTML = '<div class="no-faces">Sin rostros detectados</div>';
    document.getElementById('emotionsInfo').innerHTML = '<div class="no-faces">Sin rostros detectados</div>';
    document.getElementById('emotionsChart').innerHTML = '<div class="no-faces">Sin rostros detectados</div>';
}

// Iniciar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', init);
