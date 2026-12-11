<p align="center">
  <img src="./public/sotto-logo.svg" alt="sotto. logo" height="56" />
</p>

# sotto. — ことばで探せて、気負わず出せる。

**AIがそっと寄り添うフリマアプリ `sotto.`（ソット）のフロントエンド（React 19 + TypeScript + Vite）リポジトリです。**

音楽用語の *sotto voce*（ささやくように）と日本語の「そっと」に由来し、正確な商品名を知らなくても自然な言葉で探せ、出品ややり取りの不安を AI が裏方で静かに支えるフリマ体験を目指すべくして名付けました。

Backend のレポジトリは[コチラ](https://github.com/caspicalex/uttc-hackathon-backend)です。こちらに詳しい機能の解説を記しました。

---

## 技術スタック

| 項目 | 技術 |
| --- | --- |
| フレームワーク | React 19 + TypeScript 5.9 + React Router v7 |
| ビルド / CSS | Vite 8 + Lightning CSS（カスタム CSS トークン・ライト／ダーク両対応） |
| パッケージ管理 | pnpm 12 |
| ホスティング / CI | Vercel (`vercel.json` SPA リライト) / GitHub Actions (`.github/workflows/ci.yml`) |

詳細なディレクトリ構成・ルーティング・状態管理・デザインシステム規約は [`docs/frontend_spec.md`](./docs/frontend_spec.md) を参照してください。
