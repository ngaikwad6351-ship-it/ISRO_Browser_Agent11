ISRO – On-device Visual Perception for Lightweight Browser Agents

Project ID: SIH26171
Domain: Software / Miscellaneous
Technology: JavaScript, Python, FastAPI, Chrome Extension, Tesseract.js, Transformers.js

📌 Project Overview

This project develops a privacy-aware lightweight browser agent that understands webpage elements, detects sensitive information, extracts text from screenshots, and performs browser actions.

It combines webpage scanning, Personally Identifiable Information (PII) detection, OCR, and on-device visual perception to support safer browser automation.

🎯 Objectives

- Detect webpage elements such as buttons, links, and input fields.
- Identify sensitive personal information.
- Redact or block sensitive information using privacy rules.
- Extract text from webpage screenshots using OCR.
- Detect visual objects using an on-device AI model.
- Perform browser actions through a Chrome extension.

⚙️ Key Features

1. Webpage Element Detection: Scans webpage elements using JavaScript.
2. PII Detection: Detects email addresses, phone numbers, passwords, and other sensitive patterns.
3. Privacy Guard: Classifies information into Allow, Redact, and Block categories.
4. OCR: Uses Tesseract.js to extract text from screenshots.
5. Visual AI: Uses Transformers.js with DETR ResNet-50 for object detection.
6. Browser Automation: Uses a decision engine and Chrome extension to perform browser actions.
7. Backend Integration: Uses FastAPI for API-based communication.

🛠️ Technologies Used

- JavaScript
- HTML and CSS
- Python
- FastAPI
- Chrome Extension (Manifest V3)
- Tesseract.js
- Transformers.js
- DETR ResNet-50
- ONNX Runtime WebAssembly
- Git and GitHub

🏗️ System Workflow

1. User opens a webpage.
2. Chrome extension scans webpage elements.
3. Screenshot is captured when visual analysis is required.
4. OCR extracts visible text.
5. PII detection identifies sensitive information.
6. Privacy guard applies redaction or blocking rules.
7. Agent decision engine determines the required action.
8. Chrome extension executes the browser action.

🧪 Prototype Testing Results

Test| Recorded Result
Webpage elements scanned| 16
PII detections| 8
Blocked elements| 4
Redacted elements| 4
Safe elements| 8
OCR processing time| Approximately 2 seconds
Dog detection confidence| 99.8%
Login click test| PASS

Note: These are observations from prototype test runs, not comprehensive benchmark or system accuracy measurements.

🚀 Future Scope

- Improve PII detection using advanced models.
- Support multilingual OCR.
- Improve visual perception and browser automation.
- Optimize memory and processing requirements.
- Conduct broader privacy and performance testing.

⚠️ Limitations

- Rule-based PII detection may miss uncommon formats.
- Complex webpages may affect element detection.
- Visual AI performance depends on device resources.
- Additional security and scalability testing is required.

👩‍💻 Project Team

- Nikita Gaikwad
- Suraj Athavale
- Aditi Bene
- Venkatesh Deshmukh

Institution: MIT College of Railway Engineering and Research, Barshi.
