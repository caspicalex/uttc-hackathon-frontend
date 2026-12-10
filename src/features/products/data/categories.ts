import type { CategoryIconKey } from '../../../components/icons'

export const CATEGORY_TREE: Record<string, string[]> = {
  'ファッション': ['トップス', 'アウター', 'ボトムス', '靴・バッグ', 'アクセサリー・小物'],
  '本・音楽・ゲーム': ['本・参考書', '漫画', 'CD・DVD・Blu-ray', 'テレビゲーム', 'ボードゲーム'],
  'おもちゃ・ホビー': ['フィギュア・ぬいぐるみ', 'トレーディングカード', 'プラモデル・模型', '楽器・器材', 'キャラクターグッズ'],
  '家電・スマホ・カメラ': ['スマホ・タブレット', 'PC・周辺機器', 'オーディオ・イヤホン', 'カメラ', '生活家電'],
  'コスメ・美容': ['スキンケア', 'メイクアップ', '香水', 'ヘアケア', '美容家電・ツール'],
  'インテリア・日用品': ['家具・照明', 'キッチン・食器', '雑貨・小物', '文房具', '寝具・ファブリック'],
  'スポーツ・アウトドア': ['キャンプ・登山', 'フィットネス・トレーニング', 'ウェア・シューズ', '自転車・パーツ', '球技・その他スポーツ'],
  '食品・飲料': ['菓子・スイーツ', 'コーヒー・お茶・飲料', '調味料・加工食品', '健康食品・プロテイン'],
  'その他': ['ハンドメイド', 'チケット・クーポン', 'ペット用品', 'その他'],
}

export const productCategories = Object.keys(CATEGORY_TREE)

export const getSubcategories = (category: string): string[] => CATEGORY_TREE[category] ?? []

export const browseCategoryItems = [
  { value: 'すべて', iconKey: 'all', className: 'all' },
  { value: 'ファッション', iconKey: 'fashion', className: 'fashion' },
  { value: '本・音楽・ゲーム', iconKey: 'books', className: 'books' },
  { value: 'おもちゃ・ホビー', iconKey: 'hobby', className: 'hobby' },
  { value: '家電・スマホ・カメラ', iconKey: 'camera', className: 'camera' },
  { value: 'コスメ・美容', iconKey: 'beauty', className: 'beauty' },
  { value: 'インテリア・日用品', iconKey: 'interior', className: 'interior' },
  { value: 'スポーツ・アウトドア', iconKey: 'sports', className: 'sports' },
  { value: '食品・飲料', iconKey: 'food', className: 'food' },
  { value: 'その他', iconKey: 'other', className: 'other' },
] satisfies { value: string; iconKey: CategoryIconKey; className: string }[]
