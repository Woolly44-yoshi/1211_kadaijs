// server.js：API の窓口。キーを持って Gemini に聞き、返事を画面に返す
// 動かし方：このフォルダで  node server.js  → ブラウザーで http://localhost:8080

const http = require("node:http");
const fs = require("node:fs");

// キーを読む（1つ上のフォルダの .env を使う）
try { process.loadEnvFile(__dirname + "/../.env"); } catch {}
const KEY = process.env.GEMINI_API_KEY;

// バディの口調。ここを変えると返事の雰囲気が変わる
const SYSTEM_PROMPT = "あなたは高校生の話し相手です。やさしく短く答え、最後に1つ質問します。";

// 画面に配るファイル（ここに無いファイルは配らない）
const files = {
  "/":          ["index.html", "text/html; charset=utf-8"],
  "/style.css": ["style.css",  "text/css"],
  "/app.js":    ["app.js",     "text/javascript"],
};

// Gemini に会話を送って、返事の文字をもらう
async function askAI(body) {
  const messages = JSON.parse(body); // 届いた文字 → 会話の記録 [{ role, text }, ...]
  if (!KEY) return "Gemini のキーがありません。.env に GEMINI_API_KEY を書いて、起動しなおしてね。";

  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": KEY, "Api-Revision": "2026-05-20" },
    body: JSON.stringify({
      model: "gemini-3.5-flash-lite",
      system_instruction: SYSTEM_PROMPT,
      store: false,
      // 会話の記録を Gemini の形に直す（user = 人、それ以外 = AI）
      input: messages.map((m) => ({
        type: m.role === "user" ? "user_input" : "model_output",
        content: [{ type: "text", text: m.text }],
      })),
    }),
  });
  const data = await res.json();
  if (!res.ok) return "エラー：" + data.error.message;
  return data.steps.at(-1).content[0].text; // いちばん最後が AI の返事
}

// サーバー本体
http.createServer(async (req, res) => {
  // ① 画面のファイルを配る
  const file = files[req.url];
  if (file) {
    res.writeHead(200, { "Content-Type": file[1] });
    return res.end(fs.readFileSync(__dirname + "/" + file[0]));
  }

  // ② チャット：会話の記録を受け取り、Gemini の返事を返す
  if (req.url === "/chat") {
    let body = "";
    for await (const chunk of req) body += chunk;
    const reply = await askAI(body).catch((e) => "エラー：" + e.message);
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end(reply);
  }

  res.end("not found");
}).listen(8080, "127.0.0.1");

console.log("起動しました → http://localhost:8080（止めるときは Ctrl + C）");