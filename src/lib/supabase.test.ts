import { describe, expect, it } from 'vitest'
import { supabase } from './supabase'

describe('supabase client', () => {
  it('initializes a single client instance from environment variables', () => {
    expect(supabase).toBeDefined()
    expect(typeof supabase.from).toBe('function')
    expect(supabase.auth).toBeDefined()
  })
})
