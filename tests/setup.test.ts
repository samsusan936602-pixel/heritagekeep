import { describe, expect, it } from 'vitest'

describe('test setup', () => {
  it('provides a matchMedia stub', () => {
    const mediaQuery = window.matchMedia('(min-width: 768px)')

    expect(mediaQuery.media).toBe('(min-width: 768px)')
    expect(mediaQuery.matches).toBe(false)
    expect(mediaQuery.addEventListener).toBeTypeOf('function')
  })

  it('loads jest-dom matchers', () => {
    const element = document.createElement('button')
    document.body.append(element)

    expect(element).toBeInTheDocument()
  })

  it('writes to browser localStorage', () => {
    localStorage.setItem('smoke-test', 'available')

    expect(localStorage.getItem('smoke-test')).toBe('available')
  })

  it('clears localStorage after each test', () => {
    expect(localStorage.getItem('smoke-test')).toBeNull()
  })
})
