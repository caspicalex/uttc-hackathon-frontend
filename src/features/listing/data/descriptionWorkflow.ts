export type WorkflowField = {
  key: string
  label: string
  placeholder: string
  group: 'basic' | 'condition' | 'measurements' | 'extra'
  unit?: string
}

export type CategoryWorkflow = {
  title: string
  hint: string
  format?: 'default' | 'book'
  defaultExtraNote?: string
  fields: WorkflowField[]
}

const apparelTopFields: WorkflowField[] = [
  { key: 'brand', label: 'ブランド', placeholder: '例：UNIQLO', group: 'basic' },
  { key: 'color', label: 'カラー', placeholder: '例：ブラック', group: 'basic' },
  { key: 'size', label: 'サイズ', placeholder: '例：メンズ Lサイズ', group: 'basic' },
  { key: 'material', label: '素材', placeholder: '例：表地 ナイロン100%、中わた ダウン90%', group: 'basic' },
  { key: 'conditionDetail', label: '着用回数・状態の詳細', placeholder: '例：昨年購入し、5回ほど着用しました。目立った傷や汚れはありませんが、中古品であることをご理解の上、ご購入ください。', group: 'condition' },
  { key: 'shoulderWidth', label: '肩幅', placeholder: '例：45', group: 'measurements', unit: 'cm' },
  { key: 'bodyWidth', label: '身幅', placeholder: '例：54', group: 'measurements', unit: 'cm' },
  { key: 'bodyLength', label: '着丈', placeholder: '例：68', group: 'measurements', unit: 'cm' },
  { key: 'sleeveLength', label: '袖丈', placeholder: '例：62', group: 'measurements', unit: 'cm' },
  { key: 'extraNote', label: '梱包・発送などの補足', placeholder: '例：折りたたんで防水対策のうえ発送します。', group: 'extra' },
]

const apparelBottomFields: WorkflowField[] = [
  { key: 'brand', label: 'ブランド', placeholder: '例：Levi\'s', group: 'basic' },
  { key: 'color', label: 'カラー', placeholder: '例：インディゴブルー', group: 'basic' },
  { key: 'size', label: 'サイズ', placeholder: '例：W30 / Mサイズ', group: 'basic' },
  { key: 'material', label: '素材', placeholder: '例：綿98%、ポリウレタン2%', group: 'basic' },
  { key: 'conditionDetail', label: '着用回数・状態の詳細', placeholder: '例：数回着用のみ。裾のスレや色落ちもほとんどありません。', group: 'condition' },
  { key: 'waist', label: 'ウエスト', placeholder: '例：78', group: 'measurements', unit: 'cm' },
  { key: 'rise', label: '股上', placeholder: '例：28', group: 'measurements', unit: 'cm' },
  { key: 'inseam', label: '股下', placeholder: '例：74', group: 'measurements', unit: 'cm' },
  { key: 'totalLength', label: '総丈', placeholder: '例：101', group: 'measurements', unit: 'cm' },
  { key: 'extraNote', label: '梱包・発送などの補足', placeholder: '例：防水対策をしてコンパクトに梱包します。', group: 'extra' },
]

const fashionAccessoryFields: WorkflowField[] = [
  { key: 'brand', label: 'ブランド', placeholder: '例：PORTER', group: 'basic' },
  { key: 'color', label: 'カラー', placeholder: '例：ブラック', group: 'basic' },
  { key: 'size', label: 'サイズ', placeholder: '例：26.5cm / フリーサイズ', group: 'basic' },
  { key: 'material', label: '素材', placeholder: '例：本革 / ナイロン', group: 'basic' },
  { key: 'conditionDetail', label: '使用回数・状態の詳細', placeholder: '例：数回使用しました。角スレや目立つ傷はありません。', group: 'condition' },
  { key: 'dimensions', label: '実寸（縦×横×マチ等）', placeholder: '例：縦20cm × 横30cm × マチ10cm', group: 'measurements' },
  { key: 'extraNote', label: '梱包・発送などの補足', placeholder: '例：緩衝材で保護して発送します。', group: 'extra' },
]

export const getCategoryWorkflow = (category: string, subcategory: string): CategoryWorkflow => {
  if (category === 'ファッション' || subcategory === 'ウェア・シューズ') {
    if (subcategory === 'ボトムス') {
      return {
        title: 'ファッション（ボトムス）出品ワークフロー',
        hint: '基本情報 → 状態 → 平置き実寸 → 補足の順に記入すると、見やすい説明文が完成します。',
        fields: apparelBottomFields,
      }
    }
    if (subcategory === '靴・バッグ' || subcategory === 'アクセサリー・小物') {
      return {
        title: 'ファッション（靴・バッグ・小物）出品ワークフロー',
        hint: 'ブランド・カラー・サイズ・使用感や寸法を順に記入してください。',
        fields: fashionAccessoryFields,
      }
    }
    return {
      title: 'ファッション（衣類）出品ワークフロー',
      hint: 'ブランド・カラー・サイズ・素材 → 着用回数・状態 → 平置き実寸の順に記入すると、購入されやすい説明文を作成できます。',
      fields: apparelTopFields,
    }
  }

  switch (category) {
    case '本・音楽・ゲーム': {
      const isBook = subcategory === '' || subcategory === '本・参考書' || subcategory === '漫画'
      if (isBook) {
        return {
          title: '本・参考書・漫画 出品ワークフロー',
          hint: '書名・著者・定価 → 状態（書き込み・ヤケ・帯の有無） → 梱包方針の順に記入します。',
          format: 'book',
          defaultExtraNote: '防水対策をして、丁寧に梱包します。',
          fields: [
            { key: 'author', label: '著者', placeholder: '例：東野 圭吾', group: 'basic' },
            { key: 'listPrice', label: '定価（円）', placeholder: '例：1,650', group: 'basic' },
            { key: 'accessories', label: '帯・付属品', placeholder: '例：帯付き、カバーあり', group: 'basic' },
            { key: 'conditionDetail', label: '状態の詳細（書き込み・折れ・日焼け・帯など）', placeholder: '例：一読したのみで、本棚で保管していました。表紙に細かいスレがありますが、中身に書き込みや折れ、日焼けはなく綺麗な状態です。帯付きです。', group: 'condition' },
            { key: 'extraNote', label: '梱包・発送などの補足', placeholder: '例：防水対策をして、丁寧に梱包します。', group: 'extra' },
          ],
        }
      }
      return {
        title: '音楽・ゲーム 出品ワークフロー',
        hint: '対応機種/アーティスト・特典・動作確認の結果を順に記入します。',
        fields: [
          { key: 'creator', label: '対応機種・アーティスト', placeholder: '例：Nintendo Switch / PS5', group: 'basic' },
          { key: 'accessories', label: '特典・付属品（ケース・説明書等）', placeholder: '例：ケース・説明書あり、初回特典コード未使用', group: 'basic' },
          { key: 'conditionDetail', label: '動作確認・ディスク/ケースの状態', placeholder: '例：動作確認済み。ケース・ディスクともに目立つ傷はありません。', group: 'condition' },
          { key: 'extraNote', label: '梱包・発送などの補足', placeholder: '例：緩衝材（プチプチ）＋防水対策をして発送します。', group: 'extra' },
        ],
      }
    }
    case 'おもちゃ・ホビー':
      return {
        title: 'おもちゃ・ホビー 出品ワークフロー',
        hint: 'メーカー・シリーズ・開封状態や付属品を順に記入するとコレクターにも伝わりやすくなります。',
        fields: [
          { key: 'brand', label: 'メーカー・シリーズ', placeholder: '例：BANDAI / グッドスマイルカンパニー', group: 'basic' },
          { key: 'size', label: 'スケール・仕様', placeholder: '例：1/7スケール / 全長約20cm', group: 'basic' },
          { key: 'accessories', label: '外箱・パーツ・付属品', placeholder: '例：外箱・台座・交換パーツすべて揃っています', group: 'basic' },
          { key: 'conditionDetail', label: '開封有無・保管状態の詳細', placeholder: '例：開封後、直射日光の当たらないガラスケースで飾っていました。目立つ傷や汚れはありません。', group: 'condition' },
          { key: 'extraNote', label: '梱包・発送などの補足', placeholder: '例：緩衝材で丁寧に保護し、ダンボールで発送します。', group: 'extra' },
        ],
      }
    case '家電・スマホ・カメラ':
      return {
        title: '家電・スマホ・カメラ 出品ワークフロー',
        hint: 'メーカー・型番・付属品 → 動作確認・バッテリー/初期化状態の順に記入します。',
        fields: [
          { key: 'brand', label: 'メーカー・ブランド', placeholder: '例：SONY / Apple', group: 'basic' },
          { key: 'model', label: '型番・モデル名', placeholder: '例：WH-1000XM5', group: 'basic' },
          { key: 'color', label: 'カラー', placeholder: '例：ブラック', group: 'basic' },
          { key: 'accessories', label: '付属品', placeholder: '例：外箱、充電ケーブル、説明書', group: 'basic' },
          { key: 'conditionDetail', label: '購入時期・動作確認・状態の詳細', placeholder: '例：半年前に購入。動作確認済み・初期化済みで問題なく使用できます。', group: 'condition' },
          { key: 'extraNote', label: '梱包・発送などの補足', placeholder: '例：アルコール除菌のうえ、緩衝材で厳重に梱包して発送します。', group: 'extra' },
        ],
      }
    case 'コスメ・美容':
      return {
        title: 'コスメ・美容 出品ワークフロー',
        hint: 'ブランド・色番/内容量 → 購入時期・残量・衛生面の順に記入します。',
        fields: [
          { key: 'brand', label: 'ブランド', placeholder: '例：SHISEIDO / Dior', group: 'basic' },
          { key: 'color', label: '色番・香り・タイプ', placeholder: '例：01 ローズベージュ', group: 'basic' },
          { key: 'size', label: '内容量', placeholder: '例：50ml', group: 'basic' },
          { key: 'conditionDetail', label: '購入時期・残量・使用回数', placeholder: '例：今月購入、2回使用のみで残量9割以上です。チップは未使用です。', group: 'condition' },
          { key: 'extraNote', label: '梱包・発送などの補足', placeholder: '例：表面を拭き取り、防水＋緩衝材で丁寧に梱包します。', group: 'extra' },
        ],
      }
    case 'インテリア・日用品':
      return {
        title: 'インテリア・日用品 出品ワークフロー',
        hint: 'ブランド・カラー・素材 → 使用期間・状態 → サイズ（幅×奥行×高さ）の順に記入します。',
        fields: [
          { key: 'brand', label: 'ブランド・メーカー', placeholder: '例：無印良品 / IKEA', group: 'basic' },
          { key: 'color', label: 'カラー', placeholder: '例：ナチュラルホワイト', group: 'basic' },
          { key: 'material', label: '素材', placeholder: '例：パイン無垢材 / 陶器', group: 'basic' },
          { key: 'conditionDetail', label: '使用期間・状態の詳細', placeholder: '例：1年ほど室内で使用しました。目立つ傷やガタつきはありません。', group: 'condition' },
          { key: 'dimensions', label: 'サイズ（幅×奥行×高さ）', placeholder: '例：幅60cm × 奥行30cm × 高さ85cm', group: 'measurements' },
          { key: 'extraNote', label: '梱包・発送などの補足', placeholder: '例：破損防止のため緩衝材でしっかり梱包して発送します。', group: 'extra' },
        ],
      }
    case 'スポーツ・アウトドア':
      return {
        title: 'スポーツ・アウトドア 出品ワークフロー',
        hint: 'ブランド・サイズ/規格 → 使用回数・動作/劣化チェック → 付属品の順に記入します。',
        fields: [
          { key: 'brand', label: 'ブランド・メーカー', placeholder: '例：Snow Peak / mont-bell', group: 'basic' },
          { key: 'color', label: 'カラー', placeholder: '例：オリーブ / ブラック', group: 'basic' },
          { key: 'size', label: 'サイズ・重量・規格', placeholder: '例：使用時 50×50×80cm / 約1.2kg', group: 'basic' },
          { key: 'accessories', label: '収納袋・付属品', placeholder: '例：専用収納袋、ペグ、説明書あり', group: 'basic' },
          { key: 'conditionDetail', label: '使用回数・状態の詳細', placeholder: '例：キャンプで3回使用しました。使用後は乾燥させて保管しており、破れやベタつきはありません。', group: 'condition' },
          { key: 'extraNote', label: '梱包・発送などの補足', placeholder: '例：簡易清掃のうえ防水対策をして発送します。', group: 'extra' },
        ],
      }
    case '食品・飲料':
      return {
        title: '食品・飲料 出品ワークフロー',
        hint: 'メーカー・内容量・賞味期限 → 未開封・保管環境の順に記入します。',
        fields: [
          { key: 'brand', label: 'メーカー・ブランド', placeholder: '例：〇〇製菓', group: 'basic' },
          { key: 'size', label: '内容量・個数', placeholder: '例：500g × 2袋', group: 'basic' },
          { key: 'expiry', label: '賞味期限', placeholder: '例：2027年6月30日', group: 'basic' },
          { key: 'conditionDetail', label: '状態・保管環境', placeholder: '例：新品未開封、直射日光を避け冷暗所で保管しています。', group: 'condition' },
          { key: 'extraNote', label: '梱包・発送などの補足', placeholder: '例：防水対策をして丁寧に梱包します。', group: 'extra' },
        ],
      }
    default:
      return {
        title: 'その他カテゴリ 出品ワークフロー',
        hint: 'わかる項目だけ順に記入してください。未入力の項目は自動で省略されます。',
        fields: [
          { key: 'brand', label: 'ブランド・メーカー', placeholder: '例：ブランド名', group: 'basic' },
          { key: 'color', label: 'カラー', placeholder: '例：ブラック', group: 'basic' },
          { key: 'size', label: 'サイズ・仕様', placeholder: '例：サイズや規格', group: 'basic' },
          { key: 'accessories', label: '付属品', placeholder: '例：箱、説明書など', group: 'basic' },
          { key: 'conditionDetail', label: '使用回数・状態の詳細', placeholder: '例：購入時期や使用感、気になる点があれば記入してください。', group: 'condition' },
          { key: 'extraNote', label: '梱包・発送などの補足', placeholder: '例：防水対策をして丁寧に梱包します。', group: 'extra' },
        ],
      }
  }
}

export const buildStructuredDescriptionTemplate = (params: {
  title: string
  category: string
  subcategory: string
  condition: string
  values: Record<string, string>
  sellerNotes: string[]
}): string => {
  const workflow = getCategoryWorkflow(params.category, params.subcategory)
  const sections: string[] = []

  if (workflow.format === 'book') {
    const headerLines: string[] = []
    if (params.title.trim()) headerLines.push(`「${params.title.trim()}」`)
    const author = (params.values.author ?? '').trim()
    if (author) headerLines.push(`著者：${author}`)
    const listPrice = (params.values.listPrice ?? '').trim()
    if (listPrice) {
      const normalized = listPrice.replace(/^￥|^¥/, '').replace(/円$/, '')
      headerLines.push(`定価：￥${normalized}`)
    }
    const accessories = (params.values.accessories ?? '').trim()
    if (accessories) headerLines.push(`付属品：${accessories}`)
    if (headerLines.length > 0) sections.push(headerLines.join('\n'))
  } else {
    const headerLines: string[] = []
    if (params.title.trim()) headerLines.push(`【商品名】${params.title.trim()}`)
    for (const field of workflow.fields.filter((f) => f.group === 'basic')) {
      const val = (params.values[field.key] ?? '').trim()
      if (val) headerLines.push(`【${field.label}】${val}`)
    }
    if (headerLines.length > 0) sections.push(headerLines.join('\n'))
  }

  const conditionDetail = (params.values.conditionDetail ?? '').trim()
  const conditionLines = ['【状態】']
  if (conditionDetail) {
    conditionLines.push(conditionDetail)
  } else if (params.condition) {
    conditionLines.push(`${params.condition}です。中古品・自宅保管品であることをご理解の上、ご購入ください。`)
  }
  sections.push(conditionLines.join('\n'))

  const measurementFields = workflow.fields.filter((f) => f.group === 'measurements')
  const measurementLines: string[] = []
  for (const field of measurementFields) {
    const val = (params.values[field.key] ?? '').trim()
    if (!val) continue
    if (field.unit) {
      const hasUnit = val.endsWith(field.unit)
      measurementLines.push(`・${field.label}：約${val}${hasUnit ? '' : field.unit}`)
    } else {
      measurementLines.push(`・${field.label}：${val}`)
    }
  }
  if (measurementLines.length > 0) {
    const heading = params.category === 'ファッション' ? '【実寸】（平置き）' : '【サイズ・実寸】'
    sections.push(`${heading}\n${measurementLines.join('\n')}\n※素人採寸のため、多少の誤差はご了承ください。`)
  }

  const otherNotes: string[] = []
  const extraNote = (params.values.extraNote ?? '').trim()
  if (extraNote) {
    otherNotes.push(extraNote)
  } else if (workflow.defaultExtraNote) {
    otherNotes.push(workflow.defaultExtraNote)
  }
  for (const note of params.sellerNotes) {
    if (!otherNotes.includes(note)) otherNotes.push(note)
  }
  if (otherNotes.length > 0) {
    sections.push(`【その他】\n${otherNotes.map((note) => `・${note}`).join('\n')}`)
  }

  return sections.join('\n\n')
}

export const buildLabeledWorkflowDetails = (
  category: string,
  subcategory: string,
  values: Record<string, string>,
): Record<string, string> => {
  const workflow = getCategoryWorkflow(category, subcategory)
  const details: Record<string, string> = {}
  for (const field of workflow.fields) {
    const val = (values[field.key] ?? '').trim()
    if (!val) continue
    const formatted = field.unit && !val.endsWith(field.unit) ? `約${val}${field.unit}` : val
    details[field.label] = formatted
  }
  return details
}
