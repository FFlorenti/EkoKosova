import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { ReportImage } from '../../types/report'
import { Icon } from '../ui/Icon'

interface PhotoViewerProps {
  images: ReportImage[]
  startIndex: number
  title: string
  onClose: (index: number) => void
}

export function PhotoViewer({ images, startIndex, title, onClose }: PhotoViewerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(startIndex)
  const count = images.length
  const image = images[index]

  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  function show(next: number) {
    setIndex((next + count) % count)
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (count < 2) return
    if (event.key === 'ArrowLeft') show(index - 1)
    if (event.key === 'ArrowRight') show(index + 1)
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={() => onClose(index)}
      onKeyDown={handleKeyDown}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close()
      }}
      aria-label={`Fotot e raportit: ${title}`}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-black/95 p-0 text-white"
    >
      <div
        className="flex h-full items-center justify-center p-4 sm:p-12"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close()
        }}
      >
        {image && (
          <img
            src={image.url}
            alt={`Foto ${index + 1} nga ${count} e raportit: ${title}`}
            className="max-h-full max-w-full rounded-lg object-contain"
          />
        )}
      </div>

      <button
        type="button"
        onClick={() => dialogRef.current?.close()}
        className="absolute top-4 right-4 rounded-full bg-white/10 p-2.5 hover:bg-white/20"
        aria-label="Mbyll fotot"
      >
        <Icon name="x" className="size-6" />
      </button>

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={() => show(index - 1)}
            className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full bg-white/10 p-3 hover:bg-white/20 sm:left-6"
            aria-label="Foto e mëparshme"
          >
            <Icon name="chevronLeft" className="size-6" />
          </button>
          <button
            type="button"
            onClick={() => show(index + 1)}
            className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-white/10 p-3 hover:bg-white/20 sm:right-6"
            aria-label="Foto tjetër"
          >
            <Icon name="chevronRight" className="size-6" />
          </button>
          <p
            className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-3 py-1 text-sm tabular-nums"
            aria-live="polite"
          >
            {index + 1} / {count}
          </p>
        </>
      )}
    </dialog>
  )
}
