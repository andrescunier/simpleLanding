// The legacy n8n webhook acknowledges a workflow, not final message delivery.
// Fail closed on HTML fallbacks, malformed responses and explicit errors.
export async function isContactAccepted(response) {
  if (!response.ok) return false
  if (response.status === 204) return true
  if (!response.headers.get('content-type')?.includes('application/json')) return false
  const body = await response.json()
  if (!body || typeof body !== 'object' || Array.isArray(body)) return false
  if (body.error || body.success === false || body.accepted === false || Number(body.statusCode) >= 400) return false
  if (['error', 'failed', 'rejected'].includes(body.status)) return false
  return body.accepted === true || body.success === true ||
    ['accepted', 'queued', 'success'].includes(body.status) || body.message === 'Workflow was started'
}