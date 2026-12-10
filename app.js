// 会話の記録。AIは前の話を覚えていないので、毎回これを全部送る
const history = [];

// サーバーに会話を送って、返事の文字をもらう
async function ask(messages) {
    console.log("サーバーに送る:", messages); // ★1 何を送ったか
    const res = await fetch("/chat", { method: "POST", body: JSON.stringify(messages) });
    const reply = await res.text();
    console.log("サーバーから届いた:", reply); // ★2 何が返ってきたか
    return reply;
}

// 送信した時
document.getElementById("form").onsubmit = async (event) => {
    event.preventDefault(); // ページの再読み込みを止める
    const text = document.getElementById("text").value;
    console.log("入力された文字:", text); // ★3 入力欄から読めたか
    if (text === "") return;

    // １ 自分の言葉を表示して記録する
    show("user", text);
    history.push({ role: "user", text: text });
    document.getElementById("text").value = "";

    // ２ サーバーに送って、返事をもらう
    const reply = await ask(history);

    // ３ 返事を表示して、記録する
    show("assistant", reply);
    history.push({ role: "assistant", text: reply });
    console.log("いまの会話の記録:", history); // ★4 記録がたまっているか
};

// 「キーワードにする」を押した時
// 会話の最後にお願いを足して送る
document.getElementById("keyword-button").onclick = async () => {
    console.log("キーワードのボタンが押された"); // ★5 ボタンが動いたか
    const request = { role: "user", text: "ここまでの会話から、この人の状況を表すキーワードを3から5個、「、」で区切って出してください。説明は不要です" };
    document.getElementById("keywords").textContent = await ask([...history, request]);
};

// 画面に吹き出しを一つ足す
function show(role, text) {
    const div = document.createElement("div");
    div.className = "msg " + role;
    div.textContent = text;
    document.getElementById("log").append(div);
}