import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { REPORT_RULES } from '../../constants/reporting'
import { formatFileSize } from '../../utils/format'
import { Alert } from '../ui/Alert'
import { Icon } from '../ui/Icon'

interface ImagePickerProps {
  images: File[]
  onChange: (images: File[]) => void
}

export function ImagePicker({ images, onChange }: ImagePickerProps) {
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''

    const accepted: File[] = []
    const problems: string[] = []

    for (const file of files) {
      if (!REPORT_RULES.imageTypes.includes(file.type)) {
        problems.push(`„${file.name}” nuk është JPG, PNG ose WebP.`)
      } else if (file.size > REPORT_RULES.maxImageSize) {
        problems.push(`„${file.name}” është ${formatFileSize(file.size)}, maksimumi është 5 MB.`)
      } else if (images.length + accepted.length >= REPORT_RULES.maxImages) {
        problems.push(`Mund të shtoni deri në ${REPORT_RULES.maxImages} fotografi.`)
        break
      } else {
        accepted.push(file)
      }
    }

    onChange([...images, ...accepted])
    setError(problems.join(' '))
  }

  function removeImage(index: number) {
    onChange(images.filter((_, i) => i !== index))
  }

  return (
    <fieldset>
      <legend className="text-base font-semibold text-ink">Fotografitë si dëshmi</legend>
      <p className="mt-1 text-sm text-muted">
        Deri në {REPORT_RULES.maxImages} foto, JPG, PNG ose WebP, secila deri në 5 MB.
      </p>

      <input
        ref={inputRef}
        id="report-images"
        type="file"
        accept={REPORT_RULES.imageTypes.join(',')}
        multiple
        onChange={handleFiles}
        className="sr-only"
      />

      <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
        {images.map((file, index) => (
          <ImagePreview
            key={`${file.name}-${file.lastModified}-${index}`}
            file={file}
            onRemove={() => removeImage(index)}
          />
        ))}

        {images.length < REPORT_RULES.maxImages && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-brand-200 text-xs font-medium text-brand-700 hover:border-brand-400 hover:bg-brand-50"
          >
            <Icon name="upload" className="size-5" />
            Shto foto
          </button>
        )}
      </div>

      <p className="field-hint">
        {images.length}/{REPORT_RULES.maxImages} fotografi
      </p>

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}

      {images.length === 0 && (
        <div className="mt-3">
          <Alert type="warning">
            Raportet me fotografi verifikohen më shpejt. Mund ta dërgoni raportin edhe pa foto.
          </Alert>
        </div>
      )}
    </fieldset>
  )
}

function ImagePreview({ file, onRemove }: { file: File; onRemove: () => void }) {
  const imageRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const url = URL.createObjectURL(file)
    if (imageRef.current) imageRef.current.src = url
    return () => URL.revokeObjectURL(url)
  }, [file])

  return (
    <div className="relative aspect-square overflow-hidden rounded-xl bg-brand-50">
      <img ref={imageRef} alt={file.name} className="size-full object-cover" />
      <button
        type="button"
        onClick={onRemove}
        className="absolute top-1.5 right-1.5 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
        aria-label={`Hiq foton ${file.name}`}
      >
        <Icon name="x" className="size-3.5" />
      </button>
    </div>
  )
}
