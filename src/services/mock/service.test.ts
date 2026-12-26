import { beforeEach, describe, expect, it } from 'vitest'
import { formatMoney, fromUnits, toUnits } from '../../lib/money'
import { DEMO_LOGIN, resetDb } from './db'
import { mockControls, mockServices as api } from './service'

describe('money', () => {
  it('adds without floating point error', () => {
    expect(fromUnits(toUnits('0.1') + toUnits('0.2'))).toBe('0.3000')
  })
  it('formats without rounding', () => {
    expect(formatMoney('1234567.8999', 'BDT')).toBe('৳1,234,567.8999')
    expect(formatMoney('5', 'USD')).toBe('$5.00')
    expect(formatMoney('999999999999999.9999', 'USD')).toBe('$999,999,999,999,999.9999')
  })
})

describe('mock money movement', () => {
  beforeEach(async () => {
    resetDb()
    mockControls.delayMs = 0
    await api.auth.login(DEMO_LOGIN)
  })
  const bdt = async () => (await api.wallets.list()).find((w) => w.currency === 'BDT')!

  it('runs a repeated idempotency key only once', async () => {
    const wallet = await bdt()
    const input = { walletId: wallet.id, amount: '100' }
    const first = await api.money.topUp(input, 'key-1')
    const second = await api.money.topUp(input, 'key-1')
    expect(second.id).toBe(first.id)
    expect((await bdt()).balance).toBe('85550.0000')
  })

  it('does not move money twice when the response is lost', async () => {
    const wallet = await bdt()
    const input = { walletId: wallet.id, amount: '50' }
    mockControls.loseNextPayment = true
    await expect(api.money.withdraw(input, 'key-2')).rejects.toMatchObject({ code: 'NETWORK_ERROR' })
    await api.money.withdraw(input, 'key-2')
    expect((await bdt()).balance).toBe('85400.0000')
  })

  it('rejects over-limit requests without changing the balance', async () => {
    const wallet = await bdt()
    // Top-ups are used because the demo data has none dated today.
    const send = (amount: string, key: string) => api.money.topUp({ walletId: wallet.id, amount }, key)
    await expect(send('25000.0001', 'k3')).rejects.toMatchObject({ code: 'PER_TRANSACTION_LIMIT_EXCEEDED' })
    await send('25000', 'k4')
    await send('25000', 'k5')
    await expect(send('1', 'k6')).rejects.toMatchObject({ code: 'DAILY_LIMIT_EXCEEDED' })
    await expect(api.money.withdraw({ walletId: wallet.id, amount: '999999' }, 'k7')).rejects.toMatchObject({ code: 'INSUFFICIENT_FUNDS' })
    expect((await bdt()).balance).toBe('135450.0000')
  })
})
