const GEMINI_API_KEY = CONFIG.GEMINI_API_KEY;

document.getElementById("summarizeBtn").addEventListener("click", async () => {
  const loading = document.getElementById("loading");
  const results = document.getElementById("results");

  loading.classList.remove("hidden");
  results.classList.add("hidden");
  results.innerHTML = "";

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    console.log("Tab found:", tab.url);

    const injectionResults = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => document.body.innerText.slice(0, 3000)
    });

    console.log("Injection result:", injectionResults);
    const pageText = injectionResults[0]?.result || "No content found";
    console.log("Page text length:", pageText.length);

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Summarize this webpage in exactly 3 concise bullet points. Return only the 3 bullets, nothing else.\n\n${pageText}`
            }]
          }]
        })
      }
    );

    console.log("API status:", res.status);
    const data = await res.json();
    console.log("Gemini response:", JSON.stringify(data));

    const text = data.candidates[0].content.parts[0].text;
    const bullets = text.split("\n").filter(line => line.trim());

    loading.classList.add("hidden");
    results.classList.remove("hidden");
    bullets.forEach(b => {
      const li = document.createElement("li");
      li.textContent = b.replace(/^[-•*]\s*/, "");
      results.appendChild(li);
    });

  } catch (err) {
  loading.classList.add("hidden");
  results.classList.remove("hidden");
  results.innerHTML = "<li>❌ Error summarizing. Check console.</li>";
  alert("Error: " + err.message); // ADD THIS
  console.error("Full error:", err);
}
});