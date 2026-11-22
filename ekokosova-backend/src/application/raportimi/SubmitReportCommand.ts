export interface UploadedImage {
  originalName: string
  mimeType: string
  size: number
  buffer: Buffer
}

export interface SubmitReportCommand {
  readonly userId: string
  readonly title: string
  readonly description: string
  readonly type: string
  readonly municipality: string
  readonly address: string
  readonly latitude: number | null
  readonly longitude: number | null
  readonly images: UploadedImage[]
}
