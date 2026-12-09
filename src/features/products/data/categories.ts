import type { CategoryIconKey } from '../../../components/CategoryIcons'

export const productCategories = [
  'ファッション',
  '本・音楽・ゲーム',
  'おもちゃ・ホビー',
  '家電・スマホ・カメラ',
  'コスメ・美容',
  'インテリア・日用品',
  'スポーツ・アウトドア',
  '食品・飲料',
  'その他',
]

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
