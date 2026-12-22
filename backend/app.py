from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any, Optional


# ======================================================
# ISRO BROWSER AGENT - FASTAPI BACKEND
# ======================================================

app = FastAPI(
    title="ISRO Browser Agent API",
    description="Privacy-preserving lightweight browser agent",
    version="1.0.0"
)


# ======================================================
# CORS
# ======================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ======================================================
# HOME
# ======================================================

@app.get("/")
def home():

    return {
        "project": "ISRO Browser Agent",
        "student": "Nikita Gaikwad",
        "status": "Backend is running successfully!"
    }


# ======================================================
# PAGE SCAN
# ======================================================

class ScanData(BaseModel):

    elements: List[Dict[str, Any]]


@app.post("/scan")
def scan_page(data: ScanData):

    return {

        "status": "success",

        "message":
            "Page scanned successfully!",

        "elements_found":
            len(data.elements),

        "elements":
            data.elements
    }


# ======================================================
# SCREENSHOT
# ======================================================

class ScreenshotData(BaseModel):

    screenshot: str


@app.post("/screenshot")
def receive_screenshot(
    data: ScreenshotData
):

    screenshot_length = \
        len(data.screenshot)

    return {

        "status": "success",

        "message":
            "Screenshot received successfully!",

        "screenshot_received":
            True,

        "data_length":
            screenshot_length
    }


# ======================================================
# AGENT DECISION DATA
# ======================================================

class DecisionData(BaseModel):

    task: str

    elements: List[
        Dict[str, Any]
    ]

    visual_detections: Optional[
        List[Dict[str, Any]]
    ] = []


# ======================================================
# AGENT DECISION
# ======================================================

@app.post("/decide")
def decide_action(
    data: DecisionData
):

    task = data.task.lower()

    elements = data.elements

    visual_detections = \
        data.visual_detections or []


    # --------------------------------------------------
    # VISUAL AI INFORMATION
    # --------------------------------------------------

    visual_objects = []

    for detection in visual_detections:

        label = str(
            detection.get(
                "label",
                ""
            )
        ).lower()

        score = detection.get(
            "score",
            0
        )

        visual_objects.append({

            "label": label,

            "confidence": score,

            "box":
                detection.get(
                    "box",
                    None
                )
        })


    # --------------------------------------------------
    # LOGIN TASK
    # --------------------------------------------------

    if (
        "login" in task
        or
        "sign in" in task
    ):

        for element in elements:

            text = str(
                element.get(
                    "text",
                    ""
                )
            ).lower()

            tag = str(
                element.get(
                    "tag",
                    ""
                )
            ).lower()


            if (
                "login" in text
                or
                "sign in" in text
            ):

                return {

                    "status":
                        "success",

                    "action":
                        "CLICK",

                    "target":
                        element,

                    "reason":
                        "Login button detected",

                    "visual_objects":
                        visual_objects
                }


    # --------------------------------------------------
    # PASSWORD TASK
    # --------------------------------------------------

    if "password" in task:

        for element in elements:

            pii = element.get(
                "pii",
                []
            )

            tag = str(
                element.get(
                    "tag",
                    ""
                )
            ).upper()


            if (
                "PASSWORD" in pii
                and
                tag == "INPUT"
            ):

                return {

                    "status":
                        "success",

                    "action":
                        "FOCUS",

                    "target":
                        element,

                    "reason":
                        "Password field detected",

                    "visual_objects":
                        visual_objects
                }


    # --------------------------------------------------
    # EMAIL TASK
    # --------------------------------------------------

    if "email" in task:

        for element in elements:

            pii = element.get(
                "pii",
                []
            )

            tag = str(
                element.get(
                    "tag",
                    ""
                )
            ).upper()


            if (
                "EMAIL" in pii
                and
                tag == "INPUT"
            ):

                return {

                    "status":
                        "success",

                    "action":
                        "FOCUS",

                    "target":
                        element,

                    "reason":
                        "Email field detected",

                    "visual_objects":
                        visual_objects
                }


    # --------------------------------------------------
    # CLICK TASK
    # --------------------------------------------------

    if "click" in task:

        for element in elements:

            tag = str(
                element.get(
                    "tag",
                    ""
                )
            ).upper()


            if tag == "BUTTON":

                return {

                    "status":
                        "success",

                    "action":
                        "CLICK",

                    "target":
                        element,

                    "reason":
                        "Button selected for click",

                    "visual_objects":
                        visual_objects
                }


    # --------------------------------------------------
    # VISUAL OBJECT TASK
    # --------------------------------------------------

    visual_keywords = [

        "car",
        "truck",
        "bus",
        "person",
        "bicycle",
        "motorcycle",
        "dog",
        "cat",
        "chair",
        "table"
    ]


    for keyword in visual_keywords:

        if keyword in task:

            matching_objects = [

                obj
                for obj in visual_objects
                if keyword in obj["label"]
            ]


            if matching_objects:

                return {

                    "status":
                        "success",

                    "action":
                        "VISUAL_DETECT",

                    "target":
                        matching_objects[0],

                    "reason":
                        "Visual AI detected " +
                        keyword,

                    "visual_objects":
                        visual_objects
                }


    # --------------------------------------------------
    # NO ACTION
    # --------------------------------------------------

    return {

        "status":
            "success",

        "action":
            "NONE",

        "target":
            None,

        "reason":
            "No suitable action found",

        "visual_objects":
            visual_objects
    }