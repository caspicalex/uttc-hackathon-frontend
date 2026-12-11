import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  createProduct,
  generateDescription,
  getPriceHistogram,
  moderateProduct,
  uploadProductImages,
} from '../api/listing'
import type { PriceHistogram, ProductModerationResult } from '../api/listing'
import { isEthicalViolation } from '../utils/moderation'
import { getSession } from '../../../utils/session'
import { buildSellerNotesFromPreferences, getUserPreferences } from '../../profile/api/preferences'
import { buildLabeledWorkflowDetails, buildStructuredDescriptionTemplate } from '../data/descriptionWorkflow'

export type ListingDraft = {
  title: string
  category: string
  subcategory: string
  condition: string
  description: string
  price: string
}

const initialDraft: ListingDraft = {
  title: '',
  category: '',
  subcategory: '',
  condition: '目立った傷や汚れなし',
  description: '',
  price: '',
}

export const useSellForm = (session: ReturnType<typeof getSession>) => {
  const navigate = useNavigate()
  const [draft, setDraft] = useState(initialDraft)
  const [imageFiles, setImageFiles] = useState<File[]>([])
  const [imageUrls, setImageUrls] = useState<string[]>([])
  const [storedImagePaths, setStoredImagePaths] = useState<string[]>([])
  const [step, setStep] = useState(1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [aiBusy, setAiBusy] = useState(false)
  const [workflowValues, setWorkflowValues] = useState<Record<string, string>>({})
  const [sellerNotes, setSellerNotes] = useState<string[]>([])
  const [histogram, setHistogram] = useState<PriceHistogram | null>(null)
  const [histogramLoading, setHistogramLoading] = useState(false)
  const [histogramError, setHistogramError] = useState('')
  const [moderation, setModeration] = useState<ProductModerationResult | null>(null)
  const [filePreviews, setFilePreviews] = useState<string[]>([])

  useEffect(() => {
    const previews = imageFiles.map((file) => URL.createObjectURL(file))
    setFilePreviews(previews)
    return () => previews.forEach((preview) => URL.revokeObjectURL(preview))
  }, [imageFiles])

  useEffect(() => {
    if (!session?.token) return
    let active = true
    getUserPreferences(session.token)
      .then((prefs) => {
        if (active) setSellerNotes(buildSellerNotesFromPreferences(prefs))
      })
      .catch(() => {})
    return () => { active = false }
  }, [session?.token])

  useEffect(() => {
    if (!draft.category) {
      setHistogram(null)
      setHistogramError('')
      setHistogramLoading(false)
      return
    }
    let active = true
    setHistogramLoading(true)
    setHistogramError('')
    getPriceHistogram(draft.category, draft.subcategory).then((result) => {
      if (active) setHistogram(result)
    }).catch((reason: unknown) => {
      if (active) setHistogramError(reason instanceof Error ? reason.message : '価格データを読み込めませんでした')
    }).finally(() => {
      if (active) setHistogramLoading(false)
    })
    return () => { active = false }
  }, [draft.category, draft.subcategory])

  const updateDraft = (field: keyof ListingDraft, value: string) => {
    setDraft((current) => field === 'category'
      ? { ...current, category: value, subcategory: '' }
      : { ...current, [field]: value })
  }

  const updateWorkflowValue = (key: string, value: string) => {
    setWorkflowValues((current) => ({ ...current, [key]: value }))
  }

  const applyWorkflowTemplate = () => {
    if (!draft.title.trim() || !draft.category) {
      setError('先に商品名とカテゴリを入力してください')
      return
    }
    setError('')
    const text = buildStructuredDescriptionTemplate({
      title: draft.title,
      category: draft.category,
      subcategory: draft.subcategory,
      condition: draft.condition,
      values: workflowValues,
      sellerNotes,
    })
    updateDraft('description', text)
  }

  const generateProductDescription = async () => {
    if (!draft.title.trim() || !draft.category) {
      setError('先に商品名とカテゴリを入力してください')
      return
    }
    setAiBusy(true)
    setError('')
    try {
      if (!session) {
        navigate('/login', { state: { from: '/sell' } })
        return
      }
      const details = buildLabeledWorkflowDetails(draft.category, draft.subcategory, workflowValues)
      const result = await generateDescription({
        title: draft.title,
        category: draft.category,
        subcategory: draft.subcategory,
        condition: draft.condition,
        details,
        sellerNotes,
      }, session.token)
      try {
        const check = await moderateProduct({
          title: draft.title,
          description: result.description,
          images: imageFiles,
        }, session.token)
        if (!check.is_appropriate) {
          if (isEthicalViolation(check.violation_category, check.reason)) {
            updateDraft('description', '')
          } else {
            updateDraft('description', result.description)
          }
          setModeration(check)
          return
        }
      } catch {
        // 出品時の最終AIチェックで再度確認されるため、ここでは説明文の反映を優先する
      }
      updateDraft('description', result.description)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '説明文を作成できませんでした')
    } finally {
      setAiBusy(false)
    }
  }

  const publishProduct = async (skipModeration: boolean) => {
    if (!session) {
      navigate('/login', { state: { from: '/sell' } })
      return
    }
    setBusy(true)
    setError('')
    try {
      if (!skipModeration) {
        const result = await moderateProduct({
          title: draft.title,
          description: draft.description,
          images: imageFiles,
        }, session.token)
        if (!result.is_appropriate) {
          setModeration(result)
          return
        }
      }
      let uploadedPaths = storedImagePaths
      if (uploadedPaths.length !== imageFiles.length) {
        uploadedPaths = imageFiles.length
          ? (await uploadProductImages(imageFiles, session.token)).imagePaths
          : []
        if (uploadedPaths.length !== imageFiles.length) {
          throw new Error('アップロードした画像の数が一致しません。もう一度お試しください。')
        }
        setStoredImagePaths(uploadedPaths)
      }
      const item = await createProduct({
        title: draft.title,
        description: draft.description,
        category: draft.category,
        subcategory: draft.subcategory,
        condition: draft.condition,
        price: Number(draft.price),
        imageUrls: [...uploadedPaths, ...imageUrls],
      }, session.token)
      navigate(`/sell/complete/${item.id}`, {
        replace: true,
        state: { product: item },
      })
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '出品できませんでした')
    } finally {
      setBusy(false)
    }
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (step === 1) {
      setStep(2)
      return
    }
    void publishProduct(false)
  }

  const onFilesChange = (files: File[]) => {
    setImageFiles(files)
    setStoredImagePaths([])
  }

  return {
    draft, updateDraft,
    imageFiles, imageUrls,
    setImageUrls,
    onFilesChange,
    previewImages: [...filePreviews, ...imageUrls],
    step, setStep,
    busy,
    error,
    aiBusy,
    workflowValues,
    updateWorkflowValue,
    sellerNotes,
    applyWorkflowTemplate,
    histogram, histogramLoading, histogramError,
    moderation,
    submit,
    generateProductDescription,
    closeModeration: () => setModeration(null),
    reviewModeration: () => {
      setModeration(null)
      setStep(1)
    },
    forcePublish: () => { void publishProduct(true) },
  }
}

export type SellFormState = ReturnType<typeof useSellForm>
