import crypto from 'node:crypto'
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { publicIds } = (await request.json()) as { publicIds?: string[] }
  const ids = (publicIds ?? []).filter(Boolean)

  if (ids.length === 0) {
    return NextResponse.json({ ok: true })
  }

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.CLOUDINARY_API_KEY
  const apiSecret = process.env.CLOUDINARY_API_SECRET

  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json(
      { error: 'Cloudinary server credentials are missing' },
      { status: 500 }
    )
  }

  await Promise.all(
    ids.map(async (publicId) => {
      const timestamp = Math.floor(Date.now() / 1000)
      const signatureBase = `public_id=${publicId}&timestamp=${timestamp}${apiSecret}`
      const signature = crypto
        .createHash('sha1')
        .update(signatureBase)
        .digest('hex')

      const body = new URLSearchParams({
        public_id: publicId,
        api_key: apiKey,
        timestamp: String(timestamp),
        signature,
      })

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`,
        { method: 'POST', body }
      )

      if (!res.ok) {
        const text = await res.text()
        throw new Error(`Cloudinary destroy failed (${publicId}): ${text}`)
      }
    })
  )

  return NextResponse.json({ ok: true })
}