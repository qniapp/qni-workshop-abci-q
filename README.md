# qni-workshop-abci-q

産総研 ABCI-Q 向け Qni WebGPU 実践ワークショップ教材（3 時間・2 部構成: 前半 NISQ / QAOA、後半 FTQC / 誤り訂正・大規模もつれ）です。

## 構成

- `index.html`: はじめに（2 つの計算モード、動作確認用埋め込み回路、全体マップ）
- `ch1-debug.html`: 第 1 章 表示ブロックをデバッガとして使う（位相キックバック、ベル状態の相対位相）
- `ch2-qaoa.html`: 第 2 章 QAOA の仕組みを 4 量子ビットで解剖する（手計算ワーク、インタラクティブ図解、埋め込み回路）
- `ch3-qaoa-32.html`: 第 3 章 32 量子ビットへのスケールアップとパラメータ転移（16 qubit 埋め込み + ABCI-Q 32 qubit リンク）
- `ch4-qec.html`: 第 4 章 非破壊シンドローム測定と自動訂正（5 qubit 反転符号、古典条件付きゲート）
- `ch5-ghz-32.html`: 第 5 章 大規模もつれ状態と 32 量子ビットのノイズ伝播（8 qubit GHZ 埋め込み + ABCI-Q 32 qubit リンク）
- `docs/plan.html`: 企画書・構成案・来年 3 月までの Qni WebGPU 追加機能ロードマップ
- `qni-webgpu-6f52bf0f/`: 埋め込み用 Qni WebGPU ランタイム（ビルド済み WASM / JS）

## ローカルでの開き方

WebAssembly と WebGPU の仕様上、`file://` ではなくローカル HTTP サーバー経由で開きます。

```sh
python3 -m http.server 4380 --bind 127.0.0.1
```

ブラウザで `http://127.0.0.1:4380/` を開いてください。企画書は `http://127.0.0.1:4380/docs/plan.html` から見られます。
