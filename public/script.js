
const form = document.getElementById("downloadForm");
const input = document.getElementById("videoUrl");

const downloadBtn = document.getElementById("downloadBtn");
const btnText = document.getElementById("btnText");

const pasteBtn = document.getElementById("pasteBtn");

const message = document.getElementById("message");
const result = document.getElementById("result");

const videoPreview = document.getElementById("videoPreview");
const saveBtn = document.getElementById("saveBtn");

document.getElementById("year").textContent =
  new Date().getFullYear();


function showMessage(text, type) {
  message.textContent = text;
  message.className = "message " + type;
}


function clearResult() {
  result.classList.add("hidden");

  videoPreview.pause();
  videoPreview.removeAttribute("src");
  videoPreview.load();

  saveBtn.href = "#";
}


pasteBtn.addEventListener("click", async () => {
  try {
    const text = await navigator.clipboard.readText();

    if (!text) {
      showMessage("Clipboard is empty.", "error");
      return;
    }

    input.value = text.trim();
    showMessage("Link pasted successfully!", "success");

  } catch (error) {
    showMessage(
      "Please paste your link manually.",
      "error"
    );
  }
});


input.addEventListener("input", () => {
  message.classList.add("hidden");
  clearResult();
});


form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const url = input.value.trim();

  if (!url) {
    showMessage("Please enter a video link.", "error");
    return;
  }

  downloadBtn.disabled = true;
  btnText.textContent = "Processing your video...";

  message.classList.add("hidden");
  clearResult();

  try {
    const response = await fetch("/api/download", {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({ url })
    });

    const data = await response.json();

    if (!response.ok || !data.success || !data.video) {
      throw new Error(
        data.message || "Unable to process this link."
      );
    }

    const videoUrl = new URL(data.video);

    if (videoUrl.protocol !== "https:") {
      throw new Error("Invalid video URL.");
    }

    videoPreview.src = videoUrl.href;
    saveBtn.href = videoUrl.href;

    result.classList.remove("hidden");

    showMessage(
      "Your video link is ready!",
      "success"
    );

    result.scrollIntoView({
      behavior: "smooth",
      block: "nearest"
    });

  } catch (error) {

    console.error("NEXA DOWN:", error);

    showMessage(
      error.message || "Something went wrong. Please try again.",
      "error"
    );

  } finally {

    downloadBtn.disabled = false;
    btnText.textContent = "Download Video";

  }
});
