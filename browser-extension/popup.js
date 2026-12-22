// ======================================================
// ISRO BROWSER AGENT - POPUP.JS
// Privacy Guard + Privacy Dashboard
// Visual AI + Browser Agent
// ======================================================

let elements = [];
let visualDetections = [];


// ======================================================
// SCAN PAGE
// ======================================================

document.getElementById("scanPage")?.addEventListener("click", () => {

    chrome.tabs.query(
        { active: true, currentWindow: true },
        tabs => {

            if (!tabs[0]) {
                document.getElementById("scanStatus").innerText =
                    "No active tab found.";
                return;
            }

            chrome.tabs.sendMessage(
                tabs[0].id,
                { action: "scanPage" },
                res => {

                    if (chrome.runtime.lastError) {

                        document.getElementById("scanStatus").innerText =
                            "Cannot access this page";

                        return;
                    }

                    if (!res || !res.success) {

                        document.getElementById("scanStatus").innerText =
                            "Scan failed";

                        return;
                    }

                    elements = res.elements || [];

                    document.getElementById("scanStatus").innerText =
                        "Page scanned successfully! " +
                        elements.length +
                        " elements found.";

                    showElements();
                    showPII();
                    showPrivacyDashboard();
                }
            );
        }
    );
});


// ======================================================
// SHOW DETECTED ELEMENTS
// ======================================================

function showElements() {

    const box =
        document.getElementById("detectedElements");

    if (!box) return;

    box.innerHTML = "";

    elements.forEach(e => {

        const div =
            document.createElement("div");

        div.innerText =
            e.id +
            ". " +
            e.tag +
            " | " +
            (e.redactedText || e.text || "") +
            " | X:" +
            e.x +
            " Y:" +
            e.y;

        box.appendChild(div);
    });
}


// ======================================================
// SHOW PII
// ======================================================

function showPII() {

    const box =
        document.getElementById("piiDetection");

    if (!box) return;

    const pii =
        elements.filter(
            e => e.piiDetected
        );

    if (!pii.length) {

        box.innerText =
            "No PII detected.";

        return;
    }

    box.innerHTML =
        pii.map(e =>
            "⚠ " +
            e.pii.join(", ") +
            " | " +
            e.privacyLevel +
            " | Score: " +
            e.privacyScore +
            " | " +
            e.privacyAction
        ).join("<br>");
}


// ======================================================
// PRIVACY DASHBOARD
// ======================================================

function showPrivacyDashboard() {

    const box =
        document.getElementById(
            "privacyDashboard"
        );

    if (!box) return;

    const totalElements =
        elements.length;

    const piiElements =
        elements.filter(
            e => e.piiDetected
        );

    const blocked =
        elements.filter(
            e =>
                e.privacyAction === "BLOCK"
        );

    const redacted =
        elements.filter(
            e =>
                e.privacyAction === "REDACT"
        );

    const allowed =
        elements.filter(
            e =>
                e.privacyAction === "ALLOW"
        );

    box.innerHTML = `

        <div>
            📄 <b>Total Elements:</b>
            ${totalElements}
        </div>

        <div>
            🔐 <b>PII Detected:</b>
            ${piiElements.length}
        </div>

        <div>
            🔴 <b>Blocked:</b>
            ${blocked.length}
        </div>

        <div>
            🟠 <b>Redacted:</b>
            ${redacted.length}
        </div>

        <div>
            🟢 <b>Safe / Sent:</b>
            ${allowed.length}
        </div>

        <hr>

        <b>Privacy Decision Summary</b>

        <br><br>

        ${
            piiElements.length
                ? piiElements.map(e => `

                    <div style="margin-bottom:8px;">

                        <b>
                            ${e.pii.join(", ")}
                        </b>

                        <br>

                        Score:
                        ${e.privacyScore}

                        |

                        ${e.privacyLevel}

                        |

                        <b>
                            ${e.privacyAction}
                        </b>

                    </div>

                `).join("")
                : "No sensitive information detected."
        }

    `;
}


// ======================================================
// BUILD PRIVACY-SAFE DATA
// ======================================================

function buildPrivacySafeElements() {

    return elements.map(e => {

        let safeText = "";

        // ----------------------------------------------
        // LOW RISK
        // ----------------------------------------------

        if (
            e.privacyAction === "ALLOW"
        ) {

            safeText =
                e.text || "";
        }


        // ----------------------------------------------
        // MEDIUM RISK
        // ----------------------------------------------

        else if (
            e.privacyAction === "REDACT"
        ) {

            safeText =
                e.redactedText || "";
        }


        // ----------------------------------------------
        // HIGH RISK
        // ----------------------------------------------

        else if (
            e.privacyAction === "BLOCK"
        ) {

            // IMPORTANT:
            // Original sensitive value is NOT sent.

            safeText =
                "[BLOCKED BY PRIVACY GUARD]";
        }


        return {

            id:
                e.id,

            tag:
                e.tag,

            type:
                e.type,

            // Only safe value is transmitted
            text:
                safeText,

            pii:
                e.pii,

            piiDetected:
                e.piiDetected,

            privacyScore:
                e.privacyScore,

            privacyLevel:
                e.privacyLevel,

            privacyAction:
                e.privacyAction,

            x:
                e.x,

            y:
                e.y,

            width:
                e.width,

            height:
                e.height
        };

    });
}


// ======================================================
// PRIVACY TRANSMISSION SUMMARY
// ======================================================

function getPrivacySummary() {

    const blocked =
        elements.filter(
            e =>
                e.privacyAction === "BLOCK"
        ).length;

    const redacted =
        elements.filter(
            e =>
                e.privacyAction === "REDACT"
        ).length;

    const allowed =
        elements.filter(
            e =>
                e.privacyAction === "ALLOW"
        ).length;

    return {

        total:
            elements.length,

        blocked:
            blocked,

        redacted:
            redacted,

        allowed:
            allowed
    };
}


// ======================================================
// CAPTURE SCREENSHOT
// ======================================================

document.getElementById("captureScreenshot")
?.addEventListener("click", () => {

    chrome.runtime.sendMessage(
        { action: "captureScreenshot" },

        async res => {

            if (!res || !res.success) {

                document.getElementById(
                    "screenshotStatus"
                ).innerText =
                    "Screenshot failed";

                return;
            }

            const preview =
                document.getElementById(
                    "screenshotPreview"
                );

            if (preview) {

                preview.src =
                    res.screenshot;

                preview.style.display =
                    "block";
            }

            document.getElementById(
                "screenshotStatus"
            ).innerText =
                "Screenshot captured.";

            await runVisualAI(
                res.screenshot
            );
        }
    );
});


// ======================================================
// VISUAL AI
// ======================================================

async function runVisualAI(image) {

    const box =
        document.getElementById(
            "visualResults"
        );

    try {

        if (!window.visualAI) {

            throw new Error(
                "Visual AI not loaded"
            );
        }

        box.innerText =
            "Loading Visual AI...";

        visualDetections =
            await window.visualAI
                .analyzeScreenshot(
                    image
                );

        if (!visualDetections.length) {

            box.innerText =
                "No objects detected.";

            return;
        }

        box.innerHTML =
            "<b>Visual AI: " +
            visualDetections.length +
            " objects detected</b><br>";

        visualDetections.forEach(
            (d, i) => {

                box.innerHTML +=
                    (i + 1) +
                    ". " +
                    d.label +
                    " | " +
                    (
                        d.score * 100
                    ).toFixed(1) +
                    "%<br>";
            }
        );

    }

    catch (error) {

        console.error(error);

        box.innerText =
            "Visual AI error: " +
            error.message;
    }
}


// ======================================================
// RUN AGENT
// ======================================================

document.getElementById("runAgent")
?.addEventListener("click", async () => {

    const task =
        document.getElementById(
            "agentTask"
        ).value.trim();

    const status =
        document.getElementById(
            "agentStatus"
        );

    if (!task) {

        status.innerText =
            "Enter an agent task.";

        return;
    }

    if (!elements.length) {

        status.innerText =
            "Scan page first.";

        return;
    }


    try {

        status.innerText =
            "Agent is thinking...";


        // ==================================================
        // PRIVACY GUARD
        // ==================================================

        const safeElements =
            buildPrivacySafeElements();


        const privacySummary =
            getPrivacySummary();


        console.log(
            "🔐 Privacy Guard Summary:",
            privacySummary
        );


        // IMPORTANT SECURITY LOG
        console.log(
            "🔒 High-risk sensitive values are blocked from transmission."
        );


        // ==================================================
        // SEND SAFE DATA TO FASTAPI
        // ==================================================

        const response =
            await fetch(
                "http://127.0.0.1:8000/decide",
                {

                    method:
                        "POST",

                    headers: {

                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify({

                            task:
                                task,

                            elements:
                                safeElements,

                            visual_detections:
                                visualDetections
                        })
                }
            );


        if (!response.ok) {

            throw new Error(
                "Backend returned HTTP " +
                response.status
            );
        }


        const decision =
            await response.json();


        console.log(
            "Agent Decision:",
            decision
        );


        // ==================================================
        // VISUAL DETECTION
        // ==================================================

        if (
            decision.action ===
            "VISUAL_DETECT"
        ) {

            status.innerText =
                "Visual AI detected: " +
                decision.target.label;

            return;
        }


        // ==================================================
        // CLICK / FOCUS
        // ==================================================

        if (
            decision.action === "CLICK" ||
            decision.action === "FOCUS"
        ) {

            chrome.tabs.query(
                {
                    active: true,
                    currentWindow: true
                },

                tabs => {

                    if (!tabs[0]) {

                        status.innerText =
                            "No active tab found.";

                        return;
                    }


                    chrome.tabs.sendMessage(
                        tabs[0].id,

                        {

                            action:
                                "executeAction",

                            actionType:
                                decision.action,

                            target:
                                decision.target
                        },

                        result => {

                            if (
                                chrome.runtime.lastError
                            ) {

                                status.innerText =
                                    "Browser action failed.";

                                return;
                            }


                            if (
                                result &&
                                result.success
                            ) {

                                status.innerText =
                                    "Agent completed: " +
                                    decision.action;

                            }

                            else {

                                status.innerText =
                                    "Agent action failed.";
                            }
                        }
                    );
                }
            );

            return;
        }


        // ==================================================
        // NO ACTION
        // ==================================================

        status.innerText =
            "Agent: No suitable action found.";

    }

    catch (error) {

        console.error(
            "Agent Error:",
            error
        );

        status.innerText =
            "Agent error: " +
            error.message;
    }
});


// ======================================================
// STARTUP
// ======================================================

console.log(
    "ISRO Browser Agent popup.js loaded successfully."
);

console.log(
    "🔐 Privacy Guard transmission blocking enabled."
);
// ======================================================
// LOCAL OCR
// ======================================================

const runOCRButton = document.getElementById("runOCR");
const ocrResults = document.getElementById("ocrResults");

if (runOCRButton) {

    runOCRButton.addEventListener(
        "click",
        async () => {

            try {

                ocrResults.textContent =
                    "🔄 Capturing screenshot and running OCR...";

                // Capture screenshot
                const response =
                    await new Promise((resolve) => {

                        chrome.runtime.sendMessage(
                            {
                                action:
                                    "captureScreenshot"
                            },
                            resolve
                        );

                    });

                if (
                    !response ||
                    !response.success
                ) {

                    throw new Error(
                        "Screenshot capture failed."
                    );

                }

                console.log(
                    "📸 Screenshot captured for OCR."
                );

                // Run local OCR
                const text =
                    await window.localOCR
                        .analyzeOCR(
                            response.screenshot
                        );

                console.log(
                    "📝 OCR detected text:",
                    text
                );

                if (
                    !text ||
                    text.trim() === ""
                ) {

                    ocrResults.textContent =
                        "⚠️ No text detected.";

                    return;

                }

                ocrResults.textContent =
                    "✅ OCR Text:\n\n" +
                    text;

            }

            catch (error) {

                console.error(
                    "❌ OCR failed:",
                    error
                );

                ocrResults.textContent =
                    "❌ OCR failed: " +
                    error.message;

            }

        }
    );

}

console.log(
    "🔤 Local OCR controls initialized."
);