// Centralized API call to n8n webhook
const WEBHOOK_URL = import.meta.env.VITE_N8N_WEBHOOK_URL
const WEBHOOK_PATH = import.meta.env.VITE_WEBHOOK_PATH || 'webhook'

export async function sendToWebhook(message) {
  // Use environment variable if provided, otherwise use proxy path
  const url = WEBHOOK_URL || `/api/${WEBHOOK_PATH}`

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ message })
    })

    if (!res.ok) {
      const text = await res.text().catch(() => '')
      
      // Check if it's a webhook registration error
      if (res.status === 500 && text.includes('not registered')) {
        throw new Error('Webhook endpoint not found. Please check your n8n webhook configuration.')
      }
      
      // Check if it's a 404 (webhook doesn't exist)
      if (res.status === 404) {
        throw new Error('Webhook endpoint not found. Please verify the webhook URL in your configuration.')
      }
      
      throw new Error(`Webhook error ${res.status}: ${text.substring(0, 100) || res.statusText}`)
    }

    // Expected JSON: { reply: "..." }
    const data = await res.json()
    if (!data || typeof data.reply !== 'string') {
      throw new Error('Invalid response from webhook. Expected { reply: string }')
    }
    return data.reply
  } catch (error) {
    // Provide helpful error messages
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      throw new Error('Unable to connect to the server. Please check your connection and try again.')
    }
    throw error
  }
}