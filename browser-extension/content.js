// ======================================================
// ISRO BROWSER AGENT - CONTENT.JS
// STEP 1: CONFIDENCE-BASED PRIVACY GUARD
// ======================================================

let scannedElements = [];

// ======================================================
// PII DETECTION
// ======================================================

function detectPII(element) {

    const pii = [];

    const tag =
        String(element.tagName || "").toUpperCase();

    const type =
        String(element.type || "").toLowerCase();

    const value =
        String(element.value || "");

    const text =
        String(element.innerText || "");

    const name =
        String(element.name || "").toLowerCase();

    const id =
        String(element.id || "").toLowerCase();

    const placeholder =
        String(element.placeholder || "").toLowerCase();

    const combinedText =
        value + " " +
        text + " " +
        name + " " +
        id + " " +
        placeholder;


    // --------------------------------------------------
    // EMAIL
    // --------------------------------------------------

    const emailPattern =
        /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;

    if (emailPattern.test(combinedText)) {
        pii.push("EMAIL");
    }


    // --------------------------------------------------
    // PHONE
    // --------------------------------------------------

    const phonePattern =
        /(?:\+91[\s-]?)?[6-9]\d{9}/;

    if (phonePattern.test(combinedText)) {
        pii.push("PHONE");
    }


    // --------------------------------------------------
    // PASSWORD
    // --------------------------------------------------

    if (
        type === "password" ||
        (
            tag === "INPUT" &&
            (
                name.includes("password") ||
                id.includes("password") ||
                placeholder.includes("password")
            )
        )
    ) {
        pii.push("PASSWORD");
    }


    // --------------------------------------------------
    // AADHAAR-LIKE NUMBER
    // --------------------------------------------------

    const aadhaarPattern =
        /\b\d{4}[\s-]\d{4}[\s-]\d{4}\b/;

    if (aadhaarPattern.test(combinedText)) {
        pii.push("AADHAAR_LIKE");
    }


    // --------------------------------------------------
    // PAN-LIKE NUMBER
    // --------------------------------------------------

    const panPattern =
        /\b[A-Z]{5}[0-9]{4}[A-Z]\b/i;

    if (panPattern.test(combinedText)) {
        pii.push("PAN_LIKE");
    }


    // --------------------------------------------------
    // CARD-LIKE NUMBER
    // --------------------------------------------------

    const cardPattern =
        /\b(?:\d{4}[\s-]){3}\d{4}\b/;

    if (cardPattern.test(combinedText)) {
        pii.push("CARD_LIKE");
    }


    // --------------------------------------------------
    // DATE OF BIRTH
    // --------------------------------------------------

    const dobPattern =
        /\b(?:0?[1-9]|[12]\d|3[01])[-/](?:0?[1-9]|1[0-2])[-/](?:19|20)\d{2}\b/;

    if (dobPattern.test(combinedText)) {
        pii.push("DOB");
    }


    return [...new Set(pii)];
}


// ======================================================
// PRIVACY RISK SCORE
// ======================================================

function calculatePrivacyRisk(pii) {

    if (!pii || pii.length === 0) {
        return {
            score: 0,
            level: "LOW",
            action: "ALLOW"
        };
    }


    let score = 0;


    // Highly sensitive
    if (pii.includes("PASSWORD")) {
        score += 100;
    }

    if (pii.includes("AADHAAR_LIKE")) {
        score += 95;
    }

    if (pii.includes("PAN_LIKE")) {
        score += 90;
    }


    // Sensitive
    if (pii.includes("CARD_LIKE")) {
        score += 90;
    }

    if (pii.includes("EMAIL")) {
        score += 60;
    }

    if (pii.includes("PHONE")) {
        score += 60;
    }

    if (pii.includes("DOB")) {
        score += 50;
    }


    // Normalize score
    score = Math.min(score, 100);


    // Privacy decision
    if (score >= 80) {

        return {
            score: score,
            level: "HIGH",
            action: "BLOCK"
        };

    }


    if (score >= 40) {

        return {
            score: score,
            level: "MEDIUM",
            action: "REDACT"
        };

    }


    return {
        score: score,
        level: "LOW",
        action: "ALLOW"
    };
}


// ======================================================
// REDACTION
// ======================================================

function redactValue(value, pii) {

    let redacted =
        String(value || "");


    if (pii.includes("EMAIL")) {

        redacted =
            redacted.replace(
                /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi,
                "[REDACTED EMAIL]"
            );
    }


    if (pii.includes("PHONE")) {

        redacted =
            redacted.replace(
                /(?:\+91[\s-]?)?[6-9]\d{9}/g,
                "[REDACTED PHONE]"
            );
    }


    if (pii.includes("PASSWORD")) {

        redacted =
            "[REDACTED PASSWORD]";
    }


    if (pii.includes("AADHAAR_LIKE")) {

        redacted =
            redacted.replace(
                /\b\d{4}[\s-]\d{4}[\s-]\d{4}\b/g,
                "[REDACTED AADHAAR]"
            );
    }


    if (pii.includes("PAN_LIKE")) {

        redacted =
            redacted.replace(
                /\b[A-Z]{5}[0-9]{4}[A-Z]\b/gi,
                "[REDACTED PAN]"
            );
    }


    if (pii.includes("CARD_LIKE")) {

        redacted =
            redacted.replace(
                /\b(?:\d{4}[\s-]){3}\d{4}\b/g,
                "[REDACTED CARD]"
            );
    }


    if (pii.includes("DOB")) {

        redacted =
            redacted.replace(
                /\b(?:0?[1-9]|[12]\d|3[01])[-/](?:0?[1-9]|1[0-2])[-/](?:19|20)\d{2}\b/g,
                "[REDACTED DOB]"
            );
    }


    return redacted;
}


// ======================================================
// SCAN PAGE
// ======================================================

function scanPage() {

    const elements = [];

    const pageElements =
        document.querySelectorAll(
            "button, input, a, textarea, select, label, h1, h2, h3, p"
        );


    pageElements.forEach(
        (element, index) => {

            try {

                const rect =
                    element.getBoundingClientRect();


                const tag =
                    String(
                        element.tagName || ""
                    ).toUpperCase();


                const type =
                    String(
                        element.type || ""
                    ).toLowerCase();


                const rawText =
                    element.innerText ||
                    element.value ||
                    element.placeholder ||
                    "";


                // Detect PII
                const pii =
                    detectPII(element);


                // Calculate privacy risk
                const privacy =
                    calculatePrivacyRisk(pii);


                // Redact
                const redactedText =
                    redactValue(
                        rawText,
                        pii
                    );


                const elementData = {

                    id: index + 1,

                    tag: tag,

                    type: type,

                    text: rawText,

                    redactedText:
                        redactedText,

                    pii: pii,

                    piiDetected:
                        pii.length > 0,

                    privacyScore:
                        privacy.score,

                    privacyLevel:
                        privacy.level,

                    privacyAction:
                        privacy.action,

                    x:
                        Math.round(rect.left),

                    y:
                        Math.round(rect.top),

                    width:
                        Math.round(rect.width),

                    height:
                        Math.round(rect.height)
                };


                elements.push(
                    elementData
                );


                // --------------------------------------------------
                // VISUAL PRIVACY INDICATOR
                // --------------------------------------------------

                if (
                    privacy.action === "BLOCK"
                ) {

                    element.style.outline =
                        "4px solid red";

                }

                else if (
                    privacy.action === "REDACT"
                ) {

                    element.style.outline =
                        "4px solid orange";

                }

                else {

                    element.style.outline =
                        "2px solid red";
                }

            }

            catch (error) {

                console.error(
                    "Element scan error:",
                    error
                );
            }
        }
    );


    scannedElements =
        elements;


    return elements;
}


// ======================================================
// MESSAGE LISTENER
// ======================================================

chrome.runtime.onMessage.addListener(
    (
        request,
        sender,
        sendResponse
    ) => {


        // --------------------------------------------------
        // SCAN PAGE
        // --------------------------------------------------

        if (
            request.action ===
            "scanPage"
        ) {

            try {

                const elements =
                    scanPage();


                console.log(
                    "ISRO Browser Agent:",
                    elements.length,
                    "elements detected."
                );


                sendResponse({

                    success: true,

                    message:
                        "Page scanned successfully!",

                    elements:
                        elements
                });

            }

            catch (error) {

                console.error(
                    "Scan Page Error:",
                    error
                );


                sendResponse({

                    success: false,

                    message:
                        error.message,

                    elements:
                        []
                });
            }


            return true;
        }


        // --------------------------------------------------
        // SELECTED ELEMENT
        // --------------------------------------------------

        if (
            request.action ===
            "getSelectedElement"
        ) {

            try {

                sendResponse({

                    success: true,

                    element:
                        scannedElements[
                            request.index
                        ] || null

                });

            }

            catch (error) {

                sendResponse({

                    success: false,

                    message:
                        error.message

                });
            }


            return true;
        }


        // --------------------------------------------------
        // EXECUTE BROWSER ACTION
        // --------------------------------------------------

        if (
            request.action ===
            "executeAction"
        ) {

            const action =
                request.actionType;


            const target =
                request.target;


            if (!target) {

                sendResponse({

                    success: false,

                    message:
                        "No target element found."

                });

                return true;
            }


            // --------------------------------------------------
            // CLICK
            // --------------------------------------------------

            if (
                action === "CLICK"
            ) {

                const selector =
                    target.tag ||
                    "button";


                const elements =
                    document.querySelectorAll(
                        selector
                    );


                let foundElement =
                    null;


                for (
                    const element
                    of elements
                ) {

                    const text =
                        (
                            element.innerText ||
                            element.value ||
                            ""
                        )
                        .trim()
                        .toLowerCase();


                    const targetText =
                        (
                            target.text ||
                            ""
                        )
                        .trim()
                        .toLowerCase();


                    if (
                        targetText &&
                        text === targetText
                    ) {

                        foundElement =
                            element;

                        break;
                    }
                }


                if (foundElement) {

                    foundElement.click();


                    foundElement.style.outline =
                        "4px solid blue";


                    sendResponse({

                        success: true,

                        message:
                            "Browser action executed: CLICK",

                        action:
                            "CLICK"

                    });

                }

                else {

                    sendResponse({

                        success: false,

                        message:
                            "Target element not found."

                    });
                }


                return true;
            }


            // --------------------------------------------------
            // FOCUS
            // --------------------------------------------------

            if (
                action === "FOCUS"
            ) {

                const inputs =
                    document.querySelectorAll(
                        "input"
                    );


                let foundInput =
                    null;


                for (
                    const input
                    of inputs
                ) {

                    const pii =
                        detectPII(
                            input
                        );


                    const targetPII =
                        Array.isArray(
                            target.pii
                        )
                            ? target.pii
                            : [];


                    const matchingPII =
                        targetPII.some(
                            item =>
                                pii.includes(
                                    item
                                )
                        );


                    if (
                        matchingPII
                    ) {

                        foundInput =
                            input;

                        break;
                    }
                }


                if (foundInput) {

                    foundInput.focus();


                    foundInput.style.outline =
                        "4px solid blue";


                    sendResponse({

                        success: true,

                        message:
                            "Browser action executed: FOCUS",

                        action:
                            "FOCUS"

                    });

                }

                else {

                    sendResponse({

                        success: false,

                        message:
                            "Target input not found."

                    });
                }


                return true;
            }


            // --------------------------------------------------
            // UNKNOWN ACTION
            // --------------------------------------------------

            sendResponse({

                success: false,

                message:
                    "Unknown browser action."

            });


            return true;
        }
    }
);


// ======================================================
// STARTUP
// ======================================================

console.log(
    "ISRO Browser Agent content.js loaded successfully."
);

console.log(
    "🔐 Confidence-Based Privacy Guard enabled."
);