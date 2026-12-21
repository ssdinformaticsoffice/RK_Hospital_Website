import { api } from './api'

export async function submitEnquiry(data) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 15000)
  try {
    const response = await fetch(api + '/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: controller.signal,
    })
    if (response.status !== 201 || (await response.json())?.success !== true) {
      throw Object.assign(new Error('Unconfirmed submission'), { response })
    }
  } finally {
    clearTimeout(timer)
  }
}
