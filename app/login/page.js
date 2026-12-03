'use client'

import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [message, setMessage] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    const cleaned = email.trim().toLowerCase()
    const domain = cleaned.split('@')[1]

    if (!domain) {
      setStatus('error')
      setMessage('Please enter a full email address.')
      return
    }

    setStatus('sending')
    setMessage('')

    // 1. Friendly pre-check against the whitelist
    const { data: allowed, error: lookupError } = await supabase
      .from('allowed_domains')
      .select('domain')
      .eq('domain', domain)
      .maybeSingle()

    if (lookupError) {
      setStatus('error')
      setMessage('Lookup failed: ' + lookupError.message)
      return
    }

    if (!allowed) {
      setStatus('error')
      setMessage(
        `@${domain} isn't on Quidpro yet. For now it's open to Manchester university emails only.`
      )
      return
    }

    // 2. Send the magic link
    const { error } = await supabase.auth.signInWithOtp({
      email: cleaned,
      options: { emailRedirectTo: window.location.origin },
    })

    if (error) {
      setStatus('error')
      setMessage(error.message)
      return
    }

    setStatus('sent')
  }

  return (
    <main style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>Quidpro</h1>
        <p style={styles.tagline}>Swap and borrow. No cash.</p>

        {status === 'sent' ? (
          <div style={styles.success}>
            <strong>Check your inbox.</strong>
            <p style={{ margin: '8px 0 0' }}>
              We sent a sign-in link to {email.trim().toLowerCase()}. Open it on this device.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <label htmlFor="email" style={styles.label}>
              University email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@student.manchester.ac.uk"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input}
            />
            <button type="submit" disabled={status === 'sending'} style={styles.button}>
              {status === 'sending' ? 'Sending…' : 'Send me a sign-in link'}
            </button>
            {status === 'error' && <p style={styles.error}>{message}</p>}
          </form>
        )}
      </div>
    </main>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '16px',
    background: '#f5f5f4',
  },
  card: {
    width: '100%',
    maxWidth: '380px',
    background: '#ffffff',
    color: '#1c1917',
    borderRadius: '12px',
    padding: '28px 24px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
  },
  title: { margin: 0, fontSize: '28px' },
  tagline: { margin: '4px 0 24px', color: '#57534e' },
  label: { display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: 600 },
  input: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '12px',
    fontSize: '16px',
    border: '1px solid #d6d3d1',
    borderRadius: '8px',
    marginBottom: '14px',
    color: '#1c1917',
    background: '#ffffff',
  },
  button: {
    width: '100%',
    padding: '12px',
    fontSize: '16px',
    fontWeight: 600,
    color: '#ffffff',
    background: '#0f766e',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  error: { color: '#b91c1c', fontSize: '14px', marginTop: '12px' },
  success: {
    background: '#ecfdf5',
    border: '1px solid #a7f3d0',
    borderRadius: '8px',
    padding: '14px',
  },
}