# sotto. Docs for experts (Frontend)

本ドキュメントは `sotto.` フロントエンド（React 19 + TypeScript + Vite）のディレクトリ構成、ルーティング、状態管理、デザインシステム、AI検索スコアリング、およびデプロイ構成を記録したものです。

**関連ドキュメント**
- バックエンド API / DB / AI 仕様：別リポジトリ `backend/docs/engineering/`（`api_spec.md`, `backend_spec.md`, `db_spec.md`, `ai_spec.md`）を参照

---

## 技術スタック

| 項目 | 採用技術 | 備考 |
| --- | --- | --- |
| UI ライブラリ | React 19 + TypeScript 5.9 | 関数コンポーネント + Custom Hooks 中心 |
| ルーティング | React Router v7 (`react-router-dom`) | SPA ルーティング（`vercel.json` で全パスを `/index.html` へリライト） |
| ビルドツール | Vite 8 + Lightning CSS | CSS Custom Media Queries (`breakpoints.css`) をネイティブ処理 |
| パッケージ管理 | pnpm 12 | CI (`.github/workflows/ci.yml`) で `pnpm lint` + `pnpm build` (`tsc -b && vite build`) を自動検証 |
| ホスティング | Vercel | 環境変数 `VITE_API_BASE_URL` でバックエンド接続先を切替 |

---

## ディレクトリ構成（Feature-based）

画面・業務ドメインごとに `api/`, `components/`, `hooks/`, `pages/`, `types.ts`, `*.css` を凝集させる Feature-based 構成に変更

```text
src/
  features/
    auth/        # ログイン・新規登録 (AuthPage)
    products/    # ホーム(BrowsePage)・全商品AI検索(ItemsCatalogPage)・詳細(ProductPage)
    listing/     # 2ステップ出品(SellPage)・9カテゴリ別説明文ワークフロー・価格相場ヒストグラム・AI説明文生成/相談/モデレーション
    purchase/    # 購入完了画面(PurchaseCompletePage)
    messages/    # DM一覧・チャット・リアクション・既読表示・離席時AI自動応答・発送ワンプッシュ定型文(MessagesPage)
    profile/     # マイページ(ProfilePage)・プロフィールバッジ/AI自動応答設定・公開出品者プロフィール(PublicProfilePage)
    chatbot/     # フローティングサイト案内チャットボット(SiteChatbot)
  components/    # BrandLogo, InfoTooltip, PageFrame, HeaderActions, BottomNav, GlobalToast, ErrorBoundary, Icon
  hooks/         # useApiErrorHandler（401/403/404/500 の統一ハンドリング）
  utils/         # apiClient, session, productHistory, messageReadState, theme, toast
  styles/        # breakpoints.css（タブレット・モバイル境界定義）
  pages/         # ErrorPage (403 / 404 / 500)
```

---

## ルーティング一覧

| パス | ページ | 認証 | 備考 |
| --- | --- | :---: | --- |
| `/` , `/browse` | `BrowsePage` | 不要 | 新着最大 20 件、9大カテゴリ×サブカテゴリ絞り込み、`⌘K` 検索窓 |
| `/items` | `ItemsCatalogPage` | 不要 | `AI検索 / 通常検索` 切替・`POST /api/ai/search` 連携の自然文検索・検索中アニメーション・関連度ソート・24件ページネーション |
| `/products/:id` , `/purchase/:id` | `ProductPage` | 不要（購入・コメント投稿・DM開始は要認証） | 画像ギャラリー・商品情報テーブル・出品者カード・公開コメント |
| `/users/:id` | `PublicProfilePage` | 不要（フォローは要認証） | 出品者プロフィール・販売中絞り込み |
| `/sell` | `SellPage` | 必要 | 2ステップ出品・価格ヒストグラム・AI補助・モデレーション |
| `/sell/complete/:id` | `ListingCompletePage` | 必要 | 出品完了画面 |
| `/purchase/complete/:id` | `PurchaseCompletePage` | 必要 | 購入完了画面・取引DM遷移 |
| `/messages` | `MessagesPage` | 必要 | 役割タブ・商品別フィルタ・max-height内スクロール・5分ポーリング＋フォーカス時再取得・離席時AI案内・発送ワンプッシュ定型文 |
| `/profile/:tab?` | `ProfilePage` | 必要 | `favorites` / `listings` / `transactions` / `history` / `profile` / `address` / `payment` / `settings` |
| `/login` , `/register` | `AuthPage` | 不要 | 認証後 `location.state.from` へ自動リダイレクト |
| `/403` , `/404` , `/500` | `ErrorPage` | 不要 | 異常系フォールバック |

---

## 状態・永続化ポリシー

| データ種別 | 保存先 | 設計理由 |
| --- | --- | --- |
| 認証セッション (`token`, `user`) | `sessionStorage` (`nook-token`, `nook-user`) | タブを閉じると自動クリアし共有端末での残留リスクを低減 |
| お気に入り（いいね） | **MySQL (`likes` テーブル)** | `GET /api/me/likes`, `POST/DELETE /api/products/{id}/like` による楽観的更新＋失敗時ロールバック。ログアウト・別端末でも維持 |
| 閲覧履歴 | `localStorage` (`nook-history:<userId>`) | ユーザー ID 単位で最大 50 件を軽量保持 |
| テーマ設定・通知設定 | `localStorage` | 端末ごとの表示嗜好として保持（既読通知・プロフィールバッジ・DM AI自動応答設定は DB 永続化） |

---

## デザインシステム規約（`src/index.css`）

- **配色**：純黒 (`#000`) / 純白 (`#fff`) を避けたグリーン系ニュートラルパレット。`:root[data-theme='dark']` でライト／ダーク両対応。
- **セマンティックタグ配色（背景とのコントラスト担保）**：
  - 出品側・出品者バッジ・本人確認・出品中ステータス：青系トークン（`--color-info` / `--color-info-soft` / `--color-info-soft-border`）
  - 購入側・取引中ステータス：オレンジ系トークン（`--color-warning` / `--color-warning-soft`）
  - 危険・未読バッジ・出品停止：赤系トークン（`--color-danger` / `--color-danger-soft`）
- **スケール**：余白 7 段階（`--space-1`: 4px 〜 `--space-7`: 48px）、文字サイズ 5 段階（`--text-xs` 〜 `--text-display`）、角丸 4 段階（`--radius-sm` 〜 `--radius-pill`）。

---

## エラーハンドリング方針

- `apiClient.ts` が非 2xx レスポンスを `ApiError(status, message)` に正規化。
- `useApiErrorHandler` が `401`（ログイン誘導）、`403` / `404` / `500`（専用エラー画面または下部 `GlobalToast` 通知）を一貫処理。
- React レンダリング例外はルート直下の `ErrorBoundary` で捕捉し `/500` 相当の復旧 UI を提示。
