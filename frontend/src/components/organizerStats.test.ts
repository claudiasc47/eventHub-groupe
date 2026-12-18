import { describe, expect, it } from 'vitest'
import type { Event } from '../api/types'
import { storyEvent } from '../storybook/fixtures'
import { eventStats, readSelectedEvent, soldSeats, summarize } from './organizerStats'

const event = (overrides: Partial<Event>) => storyEvent(overrides)

describe('organizerStats', () => {
  it('compte les billets vendus à partir des places restantes', () => {
    expect(soldSeats(event({ capacity: 60, remainingSeats: 24 }))).toBe(36)
    expect(soldSeats(event({ capacity: 60, remainingSeats: 60 }))).toBe(0)
  })

  it('borne les billets vendus entre zéro et la capacité', () => {
    expect(soldSeats(event({ capacity: 10, remainingSeats: 15 }))).toBe(0)
    expect(soldSeats(event({ capacity: 10, remainingSeats: -3 }))).toBe(10)
  })

  it('additionne les événements qui ont pu vendre, sans les brouillons', () => {
    const summary = summarize([
      event({ status: 'PUBLISHED', capacity: 60, remainingSeats: 24 }),
      event({ status: 'SUSPENDED', capacity: 40, remainingSeats: 30 }),
      event({ status: 'DRAFT', capacity: 100, remainingSeats: 100 }),
    ])

    expect(summary).toEqual({
      sold: 46,
      capacity: 100,
      remaining: 54,
      fillRate: 0.46,
      published: 1,
      drafts: 1,
      suspended: 1,
    })
  })

  it('donne un taux nul sans capacité à remplir', () => {
    expect(summarize([]).fillRate).toBe(0)
    expect(summarize([event({ status: 'DRAFT' })]).fillRate).toBe(0)
  })

  it('trie les lignes par date de début', () => {
    const late = event({ name: 'Tard', startDate: '2030-05-01T18:00:00.000Z' })
    const early = event({ name: 'Tôt', startDate: '2030-04-01T18:00:00.000Z' })

    expect(eventStats([late, early]).map((row) => row.event.name)).toEqual(['Tôt', 'Tard'])
    expect(eventStats([early])[0]).toMatchObject({ sold: 36, fillRate: 0.6 })
  })

  it('ne garde l’événement de l’adresse que s’il appartient à l’organisateur', () => {
    const mine = event({})
    const read = (id: string) => readSelectedEvent(new URLSearchParams({ event: id }), [mine])

    expect(read(mine.id)).toBe(mine.id)
    expect(read('inconnu')).toBe('')
    expect(readSelectedEvent(new URLSearchParams(), [mine])).toBe('')
  })
})
