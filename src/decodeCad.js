export const fileName = '22389-decode.f3d'
export const fileSize = 148775644
export const downloadPath = `/downloads/${fileName}`

// Each static asset stays below the 25 MiB Workers limit.
export const parts = Array.from({ length: 6 }, (_, i) => `${downloadPath}.part${i + 1}`)
export const downloadHeaders = {
  'Content-Type': 'application/octet-stream',
  'Content-Disposition': `attachment; filename="${fileName}"`,
  'Content-Length': String(fileSize),
}
