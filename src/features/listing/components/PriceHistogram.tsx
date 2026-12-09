import type { PriceHistogram as Histogram } from '../api/listing'

type Props = {
  histogram: Histogram | null
  loading: boolean
  error: string
}

const yen = (price: number) => `¥${price.toLocaleString()}`

const PriceHistogram = ({ histogram, loading, error }: Props) => {
  const maxCount = Math.max(0, ...(histogram?.buckets.map((bucket) => bucket.count) ?? []))

  return (
    <section className="price-histogram" aria-live="polite">
      <header>
        <div>
          <strong>同カテゴリの価格分布</strong>
          <span>登録済み全商品の価格を含む参考データ</span>
        </div>
        <span title="現在のカテゴリに登録された商品価格を集計しています">?</span>
      </header>
      {loading ? (
        <p>価格データを読み込んでいます…</p>
      ) : error ? (
        <p className="page-error" role="alert">{error}</p>
      ) : !histogram || histogram.sampleSize === 0 ? (
        <p>このカテゴリの参考データはまだありません。</p>
      ) : (
        <>
          <p>参考商品 {histogram.sampleSize}件 · {yen(histogram.minPrice)}〜{yen(histogram.maxPrice)}</p>
          <ul>
            {histogram.buckets.map((bucket) => (
              <li key={`${bucket.minPrice}-${bucket.maxPrice}`}>
                <span>{yen(bucket.minPrice)}〜{yen(bucket.maxPrice)}</span>
                <span className="price-histogram-track" aria-hidden="true">
                  <i style={{ width: `${maxCount ? (bucket.count / maxCount) * 100 : 0}%` }} />
                </span>
                <b>{bucket.count}件</b>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

export default PriceHistogram
