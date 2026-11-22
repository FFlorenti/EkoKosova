import { ValidationError } from '../../domain/common/errors'
import { MAX_IMAGES } from '../../domain/raportimi/PollutionReport'
import type { UploadedImage } from './SubmitReportCommand'

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export function validateImages(images: UploadedImage[]) {
  if (images.length > MAX_IMAGES) {
    throw new ValidationError(`Mund të ngarkoni deri në ${MAX_IMAGES} fotografi.`)
  }

  for (const image of images) {
    if (!ALLOWED_TYPES.includes(image.mimeType) || !hasImageSignature(image.buffer)) {
      throw new ValidationError(`„${image.originalName}” nuk është fotografi JPG, PNG ose WebP.`)
    }
    if (image.size > MAX_IMAGE_SIZE) {
      throw new ValidationError(`„${image.originalName}” është më e madhe se 5 MB.`)
    }
  }
}

function hasImageSignature(buffer: Buffer) {
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
  const isPng = buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  const isWebp = buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP'

  return isJpeg || isPng || isWebp
}
