import { describe, expect, it } from 'vitest'
import { createDocumentSchema, createTemplateSchema, parseBody } from './validation'

describe('validation', () => {
  it('accepts a valid document payload', () => {
    const result = parseBody(createDocumentSchema, { title: 'My Doc', type: 'lesson-notes' })
    expect('data' in result).toBe(true)
  })

  it('rejects missing document title', () => {
    const result = parseBody(createDocumentSchema, { type: 'lesson-notes' })
    expect('error' in result).toBe(true)
  })

  it('accepts a valid template payload', () => {
    const result = parseBody(createTemplateSchema, { name: 'Template A' })
    expect('data' in result).toBe(true)
  })

  it('rejects empty template name', () => {
    const result = parseBody(createTemplateSchema, { name: '   ' })
    expect('error' in result).toBe(true)
  })
})
