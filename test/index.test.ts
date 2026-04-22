import { describe, it, expect } from 'vitest'

import { createBitfield } from '../src'

const Permissions = createBitfield({
  READ: 1n << 0n,
  WRITE: 1n << 1n,
  DELETE: 1n << 2n,
})

type Permissions = InstanceType<typeof Permissions>

describe('Bitfield', () => {
  it('should initialize empty by default', () => {
    const bf = new Permissions()

    expect(bf.bits).toBe(0n)
  })

  it('should initialize with flags', () => {
    const bf = new Permissions('READ', 'WRITE')

    expect(bf.has('READ')).toBe(true)
    expect(bf.has('WRITE')).toBe(true)
    expect(bf.has('DELETE')).toBe(false)
  })

  it('should add flags', () => {
    const bf = new Permissions()

    bf.add('READ')

    expect(bf.has('READ')).toBe(true)
  })

  it('should remove flags', () => {
    const bf = new Permissions('READ', 'WRITE')

    bf.remove('READ')

    expect(bf.has('READ')).toBe(false)
    expect(bf.has('WRITE')).toBe(true)
  })

  it('should toggle using add/remove combo', () => {
    const bf = new Permissions('READ')

    bf.add('WRITE').remove('READ')

    expect(bf.has('WRITE')).toBe(true)
    expect(bf.has('READ')).toBe(false)
  })

  it('should resolve bigint input', () => {
    const bf = new Permissions(1n)

    expect(bf.has('READ')).toBe(true)
  })

  it('should resolve array input', () => {
    const bf = new Permissions(['READ', 'WRITE'])

    expect(bf.has('READ')).toBe(true)
    expect(bf.has('WRITE')).toBe(true)
  })

  it('should resolve another Bitfield', () => {
    const base = new Permissions('READ')
    const bf = new Permissions(base)

    expect(bf.has('READ')).toBe(true)
  })

  it('should serialize correctly', () => {
    const bf = new Permissions('READ')

    expect(bf.serialize()).toEqual({
      READ: true,
      WRITE: false,
      DELETE: false,
    })
  })

  it('should convert to array', () => {
    const bf = new Permissions('READ', 'WRITE')

    expect(bf.toArray()).toEqual(['READ', 'WRITE'])
  })

  it('should be idempotent when adding same flag twice', () => {
    const bf = new Permissions('READ')

    bf.add('READ')

    expect(bf.toArray()).toEqual(['READ'])
  })

  it('should iterate flags', () => {
    const bf = new Permissions('READ', 'WRITE')

    const flags = [...bf]

    expect(flags).toEqual(['READ', 'WRITE'])
  })

  it('should return missing flags', () => {
    const bf = new Permissions('READ')

    const missing = bf.missing(['READ', 'WRITE', 'DELETE'])

    expect(missing).toEqual(['WRITE', 'DELETE'])
  })

  it('should support immutability when frozen', () => {
    const bf = Object.freeze(new Permissions('READ'))

    const updated = bf.add('WRITE')

    expect(updated).not.toBe(bf)
    expect(updated.has('WRITE')).toBe(true)
    expect(bf.has('WRITE')).toBe(false)
  })

  it('should compute ALL correctly', () => {
    const all = Permissions.ALL

    expect(all).toBe(
      Permissions.Flags.READ
      | Permissions.Flags.WRITE
      | Permissions.Flags.DELETE,
    )
  })

  it('should throw on invalid flag', () => {
    const bf = new Permissions()

    expect(() => {
      bf.add('INVALID' as any)
    }).toThrow()
  })

  it('should handle nested arrays in resolve', () => {
    const bf = new Permissions([['READ'], ['WRITE']])

    expect(bf.has('READ')).toBe(true)
    expect(bf.has('WRITE')).toBe(true)
  })

  it('should match resolve result with internal bits', () => {
    const inputs = [
      'READ',
      ['READ', 'WRITE'],
      [['READ'], ['WRITE', ['DELETE']]],
      1n,
      Permissions.Flags.WRITE,
      new Permissions('READ', 'WRITE'),
      [new Permissions('DELETE'), 'READ'],
    ]

    for(const input of inputs) {
      const bf = new Permissions(input as any)

      const resolved = Permissions.resolve(input as any)

      expect(bf.bits).toBe(resolved)
    }
  })

  it('should produce identical bits regardless of input shape', () => {
    const expected = new Permissions('READ', 'WRITE', 'DELETE').bits

    const variations = [
      ['READ', 'WRITE', 'DELETE'],
      [['READ'], ['WRITE'], ['DELETE']],
      [Permissions.Flags.READ, Permissions.Flags.WRITE, Permissions.Flags.DELETE],
      [new Permissions('READ'), new Permissions('WRITE'), 'DELETE'],
      [[[['READ']]], 'WRITE', [['DELETE']]],
    ]

    for(const variation of variations) {
      const bf = new Permissions(variation as any)

      expect(bf.bits).toBe(expected)
    }
  })
})