let model;

// Get HTML elements
const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const result = document.getElementById("result");
const startBtn = document.getElementById("startBtn");

// Load Face Detection Model
async function loadModel() {

    result.innerText = "Loading AI model...";

    try {

        model = await faceDetection.createDetector(
            faceDetection.SupportedModels.MediaPipeFaceDetector,
            {
                runtime: "mediapipe",
                solutionPath: "https://cdn.jsdelivr.net/npm/@mediapipe/face_detection"
            }
        );

        result.innerText = "AI Model Loaded Successfully!";

    } catch (error) {

        console.error(error);
        result.innerText = "Error loading AI model!";

    }
}

// Start Webcam
async function startCamera() {

    if (!model) {
        result.innerText = "Please wait! Model is loading...";
        return;
    }

    try {

        const stream = await navigator.mediaDevices.getUserMedia({
            video: true
        });

        video.srcObject = stream;

        video.onloadedmetadata = () => {

            video.play();

            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;

            detectFaces();

        };

        startBtn.disabled = true;
        startBtn.innerText = "Camera Started";

    } catch (error) {

        console.error(error);
        result.innerText = "Unable to access webcam!";

    }
}

// Detect Faces
async function detectFaces() {

    try {

        // Detect faces from webcam
        const faces = await model.estimateFaces(video);

        // Clear previous drawings
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw rectangle and name
        faces.forEach((face, index) => {

            const box = face.box;

            const x = box.xMin;
            const y = box.yMin;
            const width = box.width;
            const height = box.height;

            // Draw red rectangle
            ctx.strokeStyle = "red";
            ctx.lineWidth = 3;

            ctx.strokeRect(x, y, width, height);

            // Face label
            const label = "Face " + (index + 1);

            // Draw label background
            ctx.font = "bold 18px Arial";

            const textWidth = ctx.measureText(label).width;

            ctx.fillStyle = "red";

            ctx.fillRect(
                x,
                y > 30 ? y - 30 : y,
                textWidth + 12,
                25
            );

            // Display name above rectangle
            ctx.fillStyle = "white";

            ctx.fillText(
                label,
                x + 6,
                y > 30 ? y - 12 : y + 18
            );

        });

        // Display number of faces
        result.innerText = "Faces Detected: " + faces.length;

        // Repeat detection
        requestAnimationFrame(detectFaces);

    } catch (error) {

        console.error(error);
        result.innerText = "Face detection error!";

    }

}

// Load model when page opens
loadModel(); 