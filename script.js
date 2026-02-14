// 要素を取得（新しい名前に対応！）
const byteInput = document.getElementById('byte-income');
const salesInput = document.getElementById('freelance-sales');
const expensesInput = document.getElementById('expenses');

// ここが新しくなりました！
const resByte = document.getElementById('result-byte');
const resFreelance = document.getElementById('result-freelance');
const progByte = document.getElementById('progress-byte');
const alertMsg = document.getElementById('alert-message');

// 定数 (2026年版)
const LIMITS = {
    TAX: 580000,        // 基礎控除（所得の上限）
    DEDUCTION: 650000,  // 給与所得控除
    INSURANCE: 1300000  // 社会保険の壁（収入合計）
};

function calculate() {
    // 1. 入力値の取得（マイナス入力は0扱いにする）
    const W = Math.max(0, Number(byteInput.value) || 0); // バイト
    const S = Math.max(0, Number(salesInput.value) || 0); // 売上
    const E = Math.max(0, Number(expensesInput.value) || 0); // 経費

    // 業務委託の「所得」（利益）
    const D = Math.max(0, S - E);
    // バイトの「所得」
    const ByteProfit = Math.max(0, W - LIMITS.DEDUCTION);

    // ==========================================
    // 計算A：あといくら「バイト」できる？
    // ==========================================
    
    // 税金の壁からの残り (58万 - 業務委託利益 + 65万 - 今のバイト)
    const restByteTax = LIMITS.TAX - D + LIMITS.DEDUCTION - W;
    
    // 社会保険の壁からの残り (130万 - 業務委託売上 - 今のバイト)
    const restByteIns = LIMITS.INSURANCE - S - W;

    // 小さい方（厳しい方）を採用 & 0未満にならないように制御
    const finalByte = Math.max(0, Math.min(restByteTax, restByteIns));

    // ==========================================
    // 計算B：あといくら「業務委託」できる？ (今のバイト代前提)
    // ==========================================

    // 税金の壁からの残り売上枠 (58万 - バイト所得 + 経費 - 今の売上)
    const restFreeTax = (LIMITS.TAX - ByteProfit) + E - S;

    // 社会保険の壁からの残り売上枠 (130万 - バイト給与 - 今の売上)
    const restFreeIns = LIMITS.INSURANCE - W - S;

    // 小さい方を採用 & 0未満制御
    const finalFreelance = Math.max(0, Math.min(restFreeTax, restFreeIns));

    // ==========================================
    // 表示の更新
    // ==========================================
    resByte.textContent = `¥ ${finalByte.toLocaleString()}`;
    resFreelance.textContent = `¥ ${finalFreelance.toLocaleString()}`;

    // 色とバーの制御
    updateUI(finalByte);
}

function updateUI(val) {
    let color = "bg-green-400";
    let text = "text-green-400";
    let width = "100%";
    let msg = "まだ余裕があります！";

    if (val === 0) {
        color = "bg-red-500";
        text = "text-red-500";
        msg = "⚠️ 上限に達しています！これ以上働くと扶養外れます";
    } else if (val < 100000) {
        color = "bg-yellow-400";
        text = "text-yellow-400";
        width = "30%"; // バーを短く
        msg = "そろそろ調整が必要です";
    }

    resByte.className = `text-4xl font-bold ${text}`;
    progByte.className = `h-2.5 rounded-full transition-all duration-500 ${color}`;
    // 0のときは赤ゲージ満タンで警告
    progByte.style.width = val === 0 ? "100%" : width; 
    alertMsg.textContent = msg;
    
    // 0の時だけ警告色にする
    if(val === 0) {
         resByte.parentElement.parentElement.classList.add("animate-pulse");
    } else {
         resByte.parentElement.parentElement.classList.remove("animate-pulse");
    }
}

// イベントリスナー
[byteInput, salesInput, expensesInput].forEach(input => {
    input.addEventListener('input', calculate);
});

// 初期実行
calculate();
