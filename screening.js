// Screening Page JavaScript

document.addEventListener('DOMContentLoaded', function () {
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    const previewArea = document.getElementById('previewArea');
    const previewImage = document.getElementById('previewImage');
    const removeImage = document.getElementById('removeImage');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const patientName = document.getElementById('patientName');

    // Camera elements
    const cameraArea = document.getElementById('cameraArea');
    const cameraPreview = document.getElementById('cameraPreview');
    const captureBtn = document.getElementById('captureBtn');
    const switchCameraBtn = document.getElementById('switchCameraBtn');
    const uploadOptionBtn = document.getElementById('uploadOptionBtn');
    const cameraOptionBtn = document.getElementById('cameraOptionBtn');
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');

    const steps = document.querySelectorAll('.step');
    const stepContents = document.querySelectorAll('.step-content');

    let currentStep = 1;
    let uploadedFile = null;
    let mediaStream = null;
    let useFrontCamera = true;

    // Valid file types
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];

    // Show error message
    function showError(message) {
        if (errorMessage && errorText) {
            errorText.textContent = message;
            errorMessage.style.display = 'flex';
            setTimeout(() => {
                errorMessage.style.display = 'none';
            }, 5000);
        }
    }

    // Hide error message
    function hideError() {
        if (errorMessage) {
            errorMessage.style.display = 'none';
        }
    }

    // Toggle between upload and camera mode
    if (uploadOptionBtn && cameraOptionBtn) {
        uploadOptionBtn.addEventListener('click', () => {
            uploadOptionBtn.classList.add('active');
            cameraOptionBtn.classList.remove('active');
            uploadArea.style.display = 'block';
            cameraArea.style.display = 'none';
            stopCamera();
        });

        cameraOptionBtn.addEventListener('click', async () => {
            cameraOptionBtn.classList.add('active');
            uploadOptionBtn.classList.remove('active');
            uploadArea.style.display = 'none';
            cameraArea.style.display = 'block';
            await startCamera();
        });
    }

    // Start Camera
    async function startCamera() {
        try {
            // Stop any existing stream
            stopCamera();

            const constraints = {
                video: {
                    facingMode: useFrontCamera ? 'user' : 'environment',
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            };

            mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
            cameraPreview.srcObject = mediaStream;
            hideError();
        } catch (error) {
            console.error('Camera error:', error);
            let errorMessage = 'Tidak dapat mengakses kamera. Pastikan Anda memberikan izin akses kamera.';

            // Check for file protocol limitation
            if (window.location.protocol === 'file:') {
                errorMessage = 'Fitur kamera diblokir oleh browser pada file lokal. Gunakan Live Server atau localhost untuk mencoba fitur ini.';
            }

            showError(errorMessage);
        }
    }

    // Stop Camera
    function stopCamera() {
        if (mediaStream) {
            mediaStream.getTracks().forEach(track => track.stop());
            mediaStream = null;
        }
    }

    // Switch Camera
    if (switchCameraBtn) {
        switchCameraBtn.addEventListener('click', async () => {
            useFrontCamera = !useFrontCamera;
            await startCamera();
        });
    }

    // Capture Photo
    if (captureBtn) {
        captureBtn.addEventListener('click', () => {
            if (!mediaStream) return;

            // Create canvas and capture image
            const canvas = document.createElement('canvas');
            canvas.width = cameraPreview.videoWidth;
            canvas.height = cameraPreview.videoHeight;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(cameraPreview, 0, 0);

            // Convert to blob
            canvas.toBlob((blob) => {
                uploadedFile = new File([blob], 'camera_capture.jpg', { type: 'image/jpeg' });
                previewImage.src = canvas.toDataURL('image/jpeg');

                // Hide camera, show preview
                stopCamera();
                cameraArea.style.display = 'none';
                previewArea.style.display = 'block';
                analyzeBtn.disabled = false;

                // Reset option buttons
                cameraOptionBtn.classList.remove('active');
                uploadOptionBtn.classList.add('active');
            }, 'image/jpeg', 0.9);
        });
    }

    // Upload Area Click
    if (uploadArea) {
        uploadArea.addEventListener('click', () => {
            fileInput.click();
        });

        // Drag and Drop
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                handleFile(files[0]);
            }
        });
    }

    // File Input Change
    if (fileInput) {
        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                handleFile(e.target.files[0]);
            }
        });
    }

    // Handle File with validation
    function handleFile(file) {
        hideError();

        // Validate file type
        if (!validTypes.includes(file.type)) {
            showError('Format file tidak valid. Gunakan file JPG atau PNG saja.');
            fileInput.value = '';
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            showError('Ukuran file terlalu besar. Maksimal 5MB.');
            fileInput.value = '';
            return;
        }

        uploadedFile = file;
        const reader = new FileReader();

        reader.onload = (e) => {
            previewImage.src = e.target.result;
            uploadArea.style.display = 'none';
            previewArea.style.display = 'block';
            analyzeBtn.disabled = false;
        };

        reader.readAsDataURL(file);
    }

    // Remove Image
    if (removeImage) {
        removeImage.addEventListener('click', () => {
            uploadedFile = null;
            previewImage.src = '';
            previewArea.style.display = 'none';
            uploadArea.style.display = 'block';
            analyzeBtn.disabled = true;
            fileInput.value = '';
            hideError();

            // Make sure upload option is active
            uploadOptionBtn?.classList.add('active');
            cameraOptionBtn?.classList.remove('active');
        });
    }

    // Analyze Button
    if (analyzeBtn) {
        analyzeBtn.addEventListener('click', () => {
            if (!uploadedFile) return;

            // Validate Skin first
            if (!isLikelySkin(previewImage)) {
                alert('eror = foto yang diberikan tidak sesuai');
                return;
            }

            // Go to step 2
            goToStep(2);

            // Simulate analysis
            simulateAnalysis();
        });
    }

    // Simple Heuristic Skin Detection
    function isLikelySkin(imgElement) {
        try {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');

            // Limit size for performance
            canvas.width = 100;
            canvas.height = 100 * (imgElement.naturalHeight / imgElement.naturalWidth);

            ctx.drawImage(imgElement, 0, 0, canvas.width, canvas.height);

            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;

            let totalR = 0, totalG = 0, totalB = 0;
            let count = 0;

            for (let i = 0; i < data.length; i += 4) {
                const r = data[i];
                const g = data[i + 1];
                const b = data[i + 2];

                // Ignore white/black background pixels if generic
                if ((r > 10 && g > 10 && b > 10) && (r < 240 || g < 240 || b < 240)) {
                    totalR += r;
                    totalG += g;
                    totalB += b;
                    count++;
                }
            }

            if (count === 0) return true; // Fallback if image is weird

            const avgR = totalR / count;
            const avgG = totalG / count;
            const avgB = totalB / count;

            // Skin Logic: Red represents blood under skin, so R is usually dominant
            // Logic: R > G and R > B is a strong indicator of skin-like tones (including dark skin)
            // Exceptions: Some very dark skin might have Blue creep up, but Red usually stays top.
            // Pemandangan (langit/laut) = B dominant
            // Tumbuhan = G dominant

            console.log(`RGB Analysis: R=${avgR.toFixed(0)}, G=${avgG.toFixed(0)}, B=${avgB.toFixed(0)}`);

            const isSkin = (avgR > avgG && avgR > avgB);

            return isSkin;

        } catch (e) {
            console.error("Skin detection error", e);
            return true; // Allow on error to not block user
        }
    }

    // Simulate Analysis
    function simulateAnalysis() {
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');
        let progress = 0;

        const interval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);

                // Go to questionnaire after delay
                setTimeout(() => {
                    goToStep(3);
                }, 500);
            }

            progressFill.style.width = progress + '%';
            progressText.textContent = Math.round(progress) + '%';
        }, 200);
    }

    // Questionnaire Form
    const questionnaireForm = document.getElementById('questionnaireForm');
    if (questionnaireForm) {
        questionnaireForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Validate form
            const formData = new FormData(questionnaireForm);
            let allAnswered = true;

            for (let i = 1; i <= 4; i++) {
                if (!formData.get('q' + i)) {
                    allAnswered = false;
                    break;
                }
            }

            if (!formData.get('q5')) {
                allAnswered = false;
            }

            if (!allAnswered) {
                alert('Mohon jawab semua pertanyaan');
                return;
            }

            // Go to results
            goToStep(4);
        });
    }

    // Go To Step
    function goToStep(step) {
        currentStep = step;

        // Update step indicators
        steps.forEach((s, index) => {
            s.classList.remove('active', 'completed');
            if (index + 1 < step) {
                s.classList.add('completed');
            } else if (index + 1 === step) {
                s.classList.add('active');
            }
        });

        // Update step content
        stepContents.forEach((content, index) => {
            content.classList.remove('active');
            if (index + 1 === step) {
                content.classList.add('active');
            }
        });

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
});
