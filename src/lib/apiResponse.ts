import { NextResponse } from 'next/server'

export function apiError(message: string, status = 400, code?: string) {
  return NextResponse.json({ error: message, ...(code ? { code } : {}) }, { status })
}

export function apiNotFound(message = 'Not found') {
  return apiError(message, 404, 'NOT_FOUND')
}

export function apiBadRequest(message: string, code = 'BAD_REQUEST') {
  return apiError(message, 400, code)
}

export function apiServerError(message = 'Internal server error') {
  return apiError(message, 500, 'INTERNAL_ERROR')
}
