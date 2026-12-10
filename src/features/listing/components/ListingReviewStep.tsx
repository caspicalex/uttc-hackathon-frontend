import type { SellFormState } from '../hooks/useSellForm'

type Props = {
  form: SellFormState
}

const ListingReviewStep = ({ form }: Props) => (
  <section className="listing-review" aria-label="出品内容の確認">
    <div className="listing-review-images">
      {form.previewImages.length
        ? form.previewImages.map((src, index) => <img src={src} alt={`商品画像 ${index + 1}`} key={`${src}-${index}`} />)
        : <span aria-hidden="true">画像なし</span>}
    </div>
    <div className="listing-review-copy">
      <span className="section-kicker">LISTING PREVIEW</span>
      <h2>{form.draft.title}</h2>
      <p>{form.draft.category}{form.draft.subcategory ? ` / ${form.draft.subcategory}` : ''} · {form.draft.condition}</p>
      <strong>¥{Number(form.draft.price).toLocaleString()}</strong>
      <p className="listing-review-description">{form.draft.description}</p>
    </div>
    <button className="secondary-button listing-edit-button" type="button" onClick={() => form.setStep(1)}>内容を編集する</button>
  </section>
)

export default ListingReviewStep
