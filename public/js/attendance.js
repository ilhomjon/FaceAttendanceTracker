const video = document.getElementById('video');
const canvas = document.getElementById('overlay');
const statusEl = document.getElementById('status');
const matchedName = document.getElementById('matchedName');
const checkinBtn = document.getElementById('checkinBtn');
const checkoutBtn = document.getElementById('checkoutBtn');
const activityLog = document.getElementById('activityLog');

let faceMatcher = null;
let modelsLoaded = false;
let currentMatch = null;

async function loadModels() {
  statusEl.textContent = 'Loading face detection models...';
  await faceapi.nets.ssdMobilenetv1.loadFromUri('/models');
  await faceapi.nets.faceLandmark68Net.loadFromUri('/models');
  await faceapi.nets.faceRecognitionNet.loadFromUri('/models');
  modelsLoaded = true;
  statusEl.textContent = 'Models loaded. Loading face database...';
  await loadFaceDatabase();
}

async function loadFaceDatabase() {
  try {
    const res = await fetch('/api/descriptors/all');
    const users = await res.json();

    if (users.length === 0) {
      statusEl.textContent = 'No registered faces found. Please register employees first.';
      return;
    }

    const labeledDescriptors = users.map((user) => {
      const descriptors = user.descriptors.map((d) => new Float32Array(d));
      return new faceapi.LabeledFaceDescriptors(
        JSON.stringify({ id: user.user_id, name: user.name }),
        descriptors
      );
    });

    faceMatcher = new faceapi.FaceMatcher(labeledDescriptors, 0.6);
    statusEl.textContent = `Ready! ${users.length} employee(s) loaded. Show your face to the camera.`;
  } catch (err) {
    statusEl.textContent = 'Error loading face database: ' + err.message;
  }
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
    if (!modelsLoaded || !faceMatcher) return;

    const detection = await faceapi
      .detectSingleFace(video)
      .withFaceLandmarks()
      .withFaceDescriptor();

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!detection) {
      matchedName.textContent = 'No face detected';
      matchedName.className = 'match-status no-match';
      currentMatch = null;
      checkinBtn.disabled = true;
      checkoutBtn.disabled = true;
      return;
    }

    const resized = faceapi.resizeResults(detection, displaySize);
    faceapi.draw.drawDetections(canvas, [resized]);

    const match = faceMatcher.findBestMatch(detection.descriptor);

    if (match.label !== 'unknown') {
      const userData = JSON.parse(match.label);
      currentMatch = userData;
      matchedName.textContent = `Recognized: ${userData.name}`;
      matchedName.className = 'match-status matched';
      checkinBtn.disabled = false;
      checkoutBtn.disabled = false;
    } else {
      matchedName.textContent = 'Unknown face';
      matchedName.className = 'match-status no-match';
      currentMatch = null;
      checkinBtn.disabled = true;
      checkoutBtn.disabled = true;
    }
  }, 500);
});

function addLog(message, type) {
  const li = document.createElement('li');
  li.className = type;
  li.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
  activityLog.prepend(li);
}

checkinBtn.addEventListener('click', async () => {
  if (!currentMatch) return;
  try {
    const res = await fetch('/api/attendance/checkin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: currentMatch.id }),
    });
    const data = await res.json();
    if (res.ok) {
      addLog(`${currentMatch.name} checked in. Status: ${data.status}`, 'success');
    } else {
      addLog(`${currentMatch.name}: ${data.error}`, 'error');
    }
  } catch (err) {
    addLog('Error: ' + err.message, 'error');
  }
});

checkoutBtn.addEventListener('click', async () => {
  if (!currentMatch) return;
  try {
    const res = await fetch('/api/attendance/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: currentMatch.id }),
    });
    const data = await res.json();
    if (res.ok) {
      addLog(`${currentMatch.name} checked out. Hours: ${data.hours_worked}h`, 'success');
    } else {
      addLog(`${currentMatch.name}: ${data.error}`, 'error');
    }
  } catch (err) {
    addLog('Error: ' + err.message, 'error');
  }
});

loadModels();
startVideo();
