import { Bitfield } from './Bitfield'

export * from './Bitfield'

export interface BitfieldOptions<Flags extends string> {
    flags: Flags[] | Record<Flags, bigint>
    defaultBits?: bigint
}

export function createBitfield<Flags extends string>(data: BitfieldOptions<Flags> | BitfieldOptions<Flags>['flags']): typeof Bitfield<Flags> & { Flags: Record<Flags, bigint> } {
    const flags = (Array.isArray(data) ? Object.fromEntries(data.map((flag, index) => [flag, 1n << BigInt(index)])) : data) as Record<Flags, bigint>
    const defaultBits = 'defaultBits' in data ? data.defaultBits : 0n

    class CustomBitfield extends Bitfield<Flags> {
        static Flags = flags
        static defaultBits = defaultBits ?? 0n
    }

    return CustomBitfield
}