const video = document.getElementById('video');
const canvas = document.getElementById('overlay');
const captureBtn = document.getElementById('captureBtn');
const saveBtn = document.getElementById('saveBtn');
const captureCount = document.getElementById('captureCount');
const statusEl = document.getElementById('status');
const userForm = document.getElementById('userForm');

let descriptors = [];
let modelsLoaded = false;

async function loadModels() {
  statusEl.textContent = 'Loading face detection models...';
  await faceapi.nets.ssdMobilenetv1.loadFromUri('/models');
  await faceapi.nets.faceLandmark68Net.loadFromUri('/models');
  await faceapi.nets.faceRecognitionNet.loadFromUri('/models');
  modelsLoaded = true;
  statusEl.textContent = 'Models loaded. Ready to capture faces.';
}

async function startVideo() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480 },
    });
    video.srcObject = stream;
  } catch (err) {
    statusEl.textContent = 'Error: Cannot access webcam. ' + err.message;
  }
}

video.addEventListener('play', () => {
  const displaySize = { width: video.videoWidth, height: video.videoHeight };
  faceapi.matchDimensions(canvas, displaySize);

  setInterval(async () => {
    if (!modelsLoaded) return;
    const detections = await faceapi
      .detectAllFaces(video)
      .withFaceLandmarks();

    const resized = faceapi.resizeResults(detections, displaySize);
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    faceapi.draw.drawDetections(canvas, resized);
    faceapi.draw.drawFaceLandmarks(canvas, resized);
  }, 200);
});

captureBtn.addEventListener('click', async () => {
  if (!modelsLoaded) {
    statusEl.textContent = 'Models still loading, please wait...';
    return;
  }

  statusEl.textContent = 'Capturing face...';
  const detection = await faceapi
    .detectSingleFace(video)
    .withFaceLandmarks()
    .withFaceDescriptor();

  if (!detection) {
    statusEl.textContent = 'No face detected. Please position your face in the camera.';
    return;
  }

  descriptors.push(Array.from(detection.descriptor));
  captureCount.textContent = descriptors.length;
  statusEl.textContent = `Face captured! (${descriptors.length}/5) - Try different angles.`;

  if (descriptors.length >= 3) {
    saveBtn.disabled = false;
  }
});

saveBtn.addEventListener('click', async () => {
  const formData = new FormData(userForm);
  const userData = {
    employee_id: formData.get('employee_id'),
    name: formData.get('name'),
    email: formData.get('email'),
    department: formData.get('department'),
    hourly_rate: parseFloat(formData.get('hourly_rate')) || 0,
  };

  if (!userData.employee_id || !userData.name) {
    statusEl.textContent = 'Please fill in Employee ID and Name.';
    return;
  }

  statusEl.textContent = 'Saving employee...';

  try {
    const userRes = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });

    if (!userRes.ok) {
      const err = await userRes.json();
      statusEl.textContent = 'Error: ' + err.error;
      return;
    }

    const user = await userRes.json();
    statusEl.textContent = 'Saving face data...';

    for (let i = 0; i < descriptors.length; i++) {
      await fetch(`/api/users/${user.id}/descriptors`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          descriptor: descriptors[i],
          label: `capture_${i + 1}`,
        }),
      });
    }

    statusEl.textContent = `Employee "${user.name}" registered with ${descriptors.length} face captures!`;
    descriptors = [];
    captureCount.textContent = '0';
    saveBtn.disabled = true;
    userForm.reset();
  } catch (err) {
    statusEl.textContent = 'Error: ' + err.message;
  }
});

loadModels();
startVideo();
