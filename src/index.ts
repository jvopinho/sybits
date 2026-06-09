import { Bit, Bitfield } from './Bitfield'

export * from './Bitfield'

export interface BitfieldOptions<Flags extends string> {
  flags: Flags[] | Record<Flags, bigint>
  defaultBits?: bigint
}

export interface BitfieldConstructor<Flags extends string> {
  new (...bits: Bit<Flags>[]): Bitfield<Flags>

  readonly Flags: Record<Flags, bigint>

  readonly defaultBits: bigint

  readonly ALL: bigint

  resolve(...bits: Bit<Flags>[]): bigint
}

export function createBitfield<Flags extends string>(
  data: BitfieldOptions<Flags> | BitfieldOptions<Flags>['flags'],
  defaultBits?: bigint,
): BitfieldConstructor<Flags> {
  const flags = (Array.isArray(data) ? Object.fromEntries(data.map((flag, index) => [flag, 1n << BigInt(index)])) : data) as Record<Flags, bigint>

  class CustomBitfield extends Bitfield<Flags> {
    static Flags = flags

    static defaultBits = defaultBits ?? 0n
  }

  return CustomBitfield
}