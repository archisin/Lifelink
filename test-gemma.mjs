import fs from 'fs';

console.time("Chat request");
try {
    const res = await fetch("http://localhost:11434/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            model: "gemma3:4b",
            messages: [{ role: "user", content: "Generate a strictly formatted JSON array of 1 object with keys: 'day' and 'meals'." }],
            stream: false
        })
    });

    const data = await res.json();
    console.timeEnd("Chat request");
    console.log("Response:", data.message.content);
} catch (e) {
    console.error("Error:", e);
}
