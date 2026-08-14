import { describe, expect, it } from 'vitest'

describe('test setup', () => {
  it('provides browser localStorage', () => {
    localStorage.setItem('smoke-test', 'available')

    expect(localStorage.getItem('smoke-test')).toBe('available')
  })
})
