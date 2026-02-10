import express from "express";
import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();

const app = express();
app.use(express.json());

const EMAIL = process.env.OFFICIAL_EMAIL;

// ---------- Utility Functions ----------
const isPrime = (n) => {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return false;
  }
  return true;
};

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const lcm = (a, b) => (a * b) / gcd(a, b);

// ---------- POST /bfhl ----------
app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;
    const keys = Object.keys(body);

    if (keys.length !== 1) {
      return res.status(400).json({ is_success: false });
    }

    const key = keys[0];

    // Fibonacci
    if (key === "fibonacci") {
      const n = body.fibonacci;
      if (!Number.isInteger(n) || n < 0) {
        return res.status(400).json({ is_success: false });
      }

      const result = [];
      let a = 0, b = 1;
      for (let i = 0; i < n; i++) {
        result.push(a);
        [a, b] = [b, a + b];
      }

      return res.status(200).json({
        is_success: true,
        official_email: EMAIL,
        data: result
      });
    }

    // Prime
    if (key === "prime") {
      const arr = body.prime;
      if (!Array.isArray(arr)) {
        return res.status(400).json({ is_success: false });
      }

      return res.status(200).json({
        is_success: true,
        official_email: EMAIL,
        data: arr.filter(isPrime)
      });
    }

    // LCM
    if (key === "lcm") {
      const arr = body.lcm;
      if (!Array.isArray(arr) || arr.length === 0) {
        return res.status(400).json({ is_success: false });
      }

      return res.status(200).json({
        is_success: true,
        official_email: EMAIL,
        data: arr.reduce((acc, v) => lcm(acc, v))
      });
    }

    // HCF
    if (key === "hcf") {
      const arr = body.hcf;
      if (!Array.isArray(arr) || arr.length === 0) {
        return res.status(400).json({ is_success: false });
      }

      return res.status(200).json({
        is_success: true,
        official_email: EMAIL,
        data: arr.reduce((acc, v) => gcd(acc, v))
      });
    }

    // AI (FIXED)
    if (key === "AI") {
      const question = body.AI;
      if (typeof question !== "string") {
        return res.status(400).json({ is_success: false });
      }

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1/models/gemini-3-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: `Answer in ONE WORD only.\n${question}` }
                ]
              }
            ]
          })
        }
      );

      const aiData = await response.json();
      const raw =
        aiData?.candidates?.[0]?.content?.parts?.[0]?.text || "";

      const answer = raw.trim().split(/\s+/)[0];

      return res.status(200).json({
        is_success: true,
        official_email: EMAIL,
        data: answer
      });
    }

    return res.status(400).json({ is_success: false });
  } catch {
    return res.status(500).json({ is_success: false });
  }
});

// ---------- GET /health ----------
app.get("/health", (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: EMAIL
  });
});

// ---------- Server ----------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
