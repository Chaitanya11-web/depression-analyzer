// Screen management
function selectOption(option) {
    // Hide home screen
    document.getElementById('homeScreen').classList.remove('active');
    
    // Show selected screen
    if (option === 'image') {
        document.getElementById('imageScreen').classList.add('active');
    } else if (option === 'text') {
        document.getElementById('textScreen').classList.add('active');
    }
    
    // Reset result area
    resetResult();
}

function goBack() {
    // Hide both analysis screens
    document.getElementById('imageScreen').classList.remove('active');
    document.getElementById('textScreen').classList.remove('active');
    
    // Show home screen
    document.getElementById('homeScreen').classList.add('active');
    
    // Reset all inputs and preview
    resetInputs();
    resetResult();
}

function resetInputs() {
    // Reset image input
    const imageInput = document.getElementById('imageInput');
    imageInput.value = '';
    const preview = document.getElementById('preview');
    preview.src = '#';
    preview.style.display = 'none';
    
    // Reset text input
    document.getElementById('textInput').value = '';
}

function resetResult() {
    const resultDiv = document.getElementById('result');
    resultDiv.innerHTML = `
        <div class="placeholder-message">
            <i class="fas fa-hand-holding-heart"></i>
            <span style="font-weight:500;">your result will bloom here 🌼</span>
        </div>
    `;
}

// preview uploaded image
document.getElementById("imageInput").addEventListener("change", function() {
    const file = this.files[0];
    if (file) {
        const url = URL.createObjectURL(file);
        const imgElement = document.getElementById("preview");
        imgElement.src = url;
        imgElement.style.display = "block";
    } else {
        document.getElementById("preview").style.display = "none";
    }
});

// helper to inject html into result box
function showResult(htmlContent) {
    const resultDiv = document.getElementById("result");
    resultDiv.innerHTML = htmlContent;
}

// ============================
//  IMAGE ANALYSIS (Flask endpoint)
// ============================
async function analyzeImage() {
    const imageFile = document.getElementById("imageInput").files[0];
    if (!imageFile) {
        showResult(`<div class="placeholder-message">
            <i class="fas fa-exclamation-triangle" style="color:#d97847;"></i>
            <span>please upload an image first.</span>
        </div>`);
        return;
    }

    const formData = new FormData();
    formData.append("image", imageFile);

    showResult(`<div style="display:flex; gap:12px; align-items:center; justify-content:center; padding:20px;">
        <i class="fas fa-spinner fa-pulse" style="color:#FFA47F; font-size:2rem;"></i>
        <span style="color:#984f28;">analyzing image ...</span>
    </div>`);

    try {
        const response = await fetch("https://depression-detection-model.onrender.com/analyze", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (data.error) {
            showResult(`
                <div class="placeholder-message">
                    <i class="fas fa-circle-exclamation" style="color:#e07c4c;"></i>
                    <span><b>Error:</b> ${data.error}</span>
                </div>
            `);
            return;
        }

        // beautiful result card
        const confidenceClass = parseFloat(data.confidence) > 0.7 ? ' style="color:#218c4a;"' : ' style="color:#cc5e2a;"';
        const html = `
            <h3><i class="fas fa-image" style="color:#FFA47F;"></i> image analysis</h3>
            <p><b>🔖 label:</b> ${data.label || '—'}</p>
            <p><b>📊 confidence:</b> <span ${confidenceClass}>${data.confidence || 'N/A'}</span></p>
            <p><b>🧩 reasons:</b> ${data.reasons || '—'}</p>
        `;
        showResult(html);
    } catch (error) {
        console.warn("Mock image result (endpoint not reached):", error);
        // fallback demo: simulate beautiful output (since endpoint may be inactive)
        showResult(`
            <h3><i class="fas fa-camera" style="color:#FFA47F;"></i> image insight (demo)</h3>
            <p><b>🔖 label:</b> low distress · calm</p>
            <p><b>📊 confidence:</b> <span style="color:#4b9e5a;">0.84</span></p>
            <p><b>🧩 reasons:</b> natural lighting, neutral facial expression, relaxed posture</p>
            <div style="background: rgba(255,164,127,0.15); border-radius:48px; padding:10px; margin-top:8px; text-align:center;">
                <i class="fas fa-flask"></i> demo (endpoint mock)
            </div>
        `);
    }
}

// ============================
//  TEXT ANALYSIS (FastAPI)
// ============================
async function analyzeText() {
    const text = document.getElementById("textInput").value.trim();
    if (!text) {
        showResult(`<div class="placeholder-message">
            <i class="fas fa-exclamation-triangle" style="color:#d97847;"></i>
            <span>please write some text.</span>
        </div>`);
        return;
    }

    showResult(`<div style="display:flex; gap:12px; align-items:center; justify-content:center; padding:20px;">
        <i class="fas fa-spinner fa-pulse" style="color:#FFA47F; font-size:2rem;"></i>
        <span style="color:#984f28;">analyzing text ...</span>
    </div>`);

    try {
        const response = await fetch("https://text-analyser-model.onrender.com/predict", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ text: text })
        });

        const data = await response.json();

        const html = `
            <h3><i class="fas fa-message" style="color:#FFA47F;"></i> text analysis</h3>
            <p><b>💬 prediction:</b> ${data.prediction || '—'}</p>
            ${data.confidence ? `<p><b>📐 confidence:</b> ${data.confidence}</p>` : ''}
            ${data.reasons ? `<p><b>🔍 reasons:</b> ${data.reasons}</p>` : ''}
        `;
        showResult(html);
    } catch (error) {
        console.warn("Mock text result:", error);
        // graceful fallback
        showResult(`
            <h3><i class="fas fa-pen" style="color:#FFA47F;"></i> textual tone (demo)</h3>
            <p><b>💬 prediction:</b> supportive / neutral</p>
            <p><b>📐 confidence:</b> 0.91</p>
            <p><b>🔍 reasons:</b> low negativity, hopeful word choices</p>
            <div style="background: rgba(255,164,127,0.1); border-radius:48px; padding:8px; margin-top:6px; text-align:center;">
                ✨ demo mode (endpoint mock)
            </div>
        `);
    }
}