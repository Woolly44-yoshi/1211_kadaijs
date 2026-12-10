// app.js：画面の動き（ブラウザーで動く。だれでも中身を見られるので、キーは書かない）

// 会話の記録。AI は前の話を覚えていないので、毎回これをぜんぶ送る
const history = [];

// サーバーに「動かし方」と会話を送って、返事の文字をもらう
async function ask(messages) {
  const mode = document.getElementById("mode").value;
  const res = await fetch("/chat", { method: "POST", body: JSON.stringify({ mode, messages }) });
  return res.text();
}

// 送信したとき
document.getElementById("form").onsubmit = async (event) => {
  event.preventDefault(); // ページの再読みこみを止める
  const text = document.getElementById("text").value;
  if (text === "") return;

  // ① 自分の言葉を表示して、記録する
  show("user", text);
  history.push({ role: "user", text: text });
  document.getElementById("text").value = "";

  // ② サーバーに送って、返事をもらう
  const reply = await ask(history);

  // ③ 返事を表示して、記録する
  show("assistant", reply);
  history.push({ role: "assistant", text: reply });
};

// 「キーワードにする」を押したとき
// 会話の最後にお願いを足して送る（お願いと返事は、会話の記録には入れない）
document.getElementById("keyword-button").onclick = async () => {
  const request = { role: "user", text: "ここまでの会話から、この人の状況を表すキーワードを3〜5個、「、」で区切って出してください。説明はいりません。" };
  document.getElementById("keywords").textContent = await ask([...history, request]);
};

// 画面に吹き出しを1つ足す（role は "user" か "assistant"）
function show(role, text) {
  const div = document.createElement("div");
  div.className = "msg " + role;
  div.textContent = text;
  document.getElementById("log").append(div);
}