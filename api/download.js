
const ALLOWED_DOMAINS = [
  "facebook.com",
  "fb.watch",
  "instagram.com",
  "tiktok.com",
  "vm.tiktok.com",
  "vt.tiktok.com"
];

function isAllowedUrl(value) {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();

    return (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      ALLOWED_DOMAINS.some(
        domain => host === domain || host.endsWith("." + domain)
      )
    );
  } catch {
    return false;
  }
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed"
    });
  }

  try {
    const { url } = req.body || {};

    if (!url || typeof url !== "string" || url.length > 3000) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid video link."
      });
    }

    const cleanUrl = url.trim();

    if (!isAllowedUrl(cleanUrl)) {
      return res.status(400).json({
        success: false,
        message: "This platform is not supported."
      });
    }

    const endpoint =
      "https://nayan-video-downloader.vercel.app/alldown?url=" +
      encodeURIComponent(cleanUrl);

    const controller = new AbortController();

    const timeout = setTimeout(() => {
      controller.abort();
    }, 25000);

    let response;

    try {
      response = await fetch(endpoint, {
        method: "GET",
        headers: {
          Accept: "application/json"
        },
        signal: controller.signal
      });
    } finally {
      clearTimeout(timeout);
    }

    if (!response.ok) {
      throw new Error("External API request failed");
    }

    const result = await response.json();
    const video = result?.data?.low;

    if (
      typeof video !== "string" ||
      !video.startsWith("https://")
    ) {
      return res.status(422).json({
        success: false,
        message: "Video not found. Please try another link."
      });
    }

    return res.status(200).json({
      success: true,
      video,
      quality: "Available"
    });

  } catch (error) {
    console.error("NEXA API Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server is busy. Please try again later."
    });
  }
};
