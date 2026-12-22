chrome.runtime.onMessage.addListener(
    (request, sender, sendResponse) => {

        if (request.action === "captureScreenshot") {

            chrome.tabs.captureVisibleTab(
                null,
                {
                    format: "png"
                },
                (dataUrl) => {

                    if (chrome.runtime.lastError) {

                        sendResponse({
                            success: false,
                            error:
                                chrome.runtime.lastError.message
                        });

                        return;
                    }

                    sendResponse({
                        success: true,
                        screenshot: dataUrl
                    });
                }
            );

            return true;
        }
    }
);