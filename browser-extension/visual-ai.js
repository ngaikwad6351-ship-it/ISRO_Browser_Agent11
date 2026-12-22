import {
    pipeline,
    env
} from "@huggingface/transformers";


// ==========================================
// CHROME EXTENSION LOCAL WASM CONFIG
// ==========================================

const localWasmPath =
    chrome.runtime.getURL("onnx-wasm/");

console.log(
    "🔧 Local ONNX WASM path:",
    localWasmPath
);


// Use local ONNX Runtime WASM files
env.backends.onnx.wasm.wasmPaths =
    localWasmPath;


// Disable proxy worker
// This helps with Chrome Extension CSP
env.backends.onnx.wasm.proxy = false;


// Use single thread for better extension compatibility
env.backends.onnx.wasm.numThreads = 1;


// ==========================================
// VISUAL AI MODEL
// ==========================================

let detector = null;


// ==========================================
// LOAD VISUAL MODEL
// ==========================================

async function loadVisualModel() {

    console.log(
        "🧠 Loading Visual AI model..."
    );

    if (!detector) {

        detector = await pipeline(
            "object-detection",
            "Xenova/detr-resnet-50"
        );

    }

    console.log(
        "✅ Visual AI model loaded successfully."
    );

    return true;
}


// ==========================================
// ANALYZE SCREENSHOT
// ==========================================

async function analyzeScreenshot(
    imageSource
) {

    try {

        if (!detector) {

            await loadVisualModel();

        }

        console.log(
            "🔍 Analysing screenshot..."
        );

        const results =
            await detector(
                imageSource,
                {
                    threshold: 0.2
                }
            );

        console.log(
            "🤖 Visual AI Results:",
            results
        );

        return results;

    } catch (error) {

        console.error(
            "❌ Visual AI analysis error:",
            error
        );

        throw error;
    }
}


// ==========================================
// EXPOSE VISUAL AI
// ==========================================

window.visualAI = {

    loadVisualModel,
    analyzeScreenshot

};


console.log(
    "✅ Visual AI module initialized."
);