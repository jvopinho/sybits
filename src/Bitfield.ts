type UnicBit<Flags extends string = string> = bigint | Flags | Flags[] | Bitfield<Flags>

export type Bit<Flags extends string = string> = UnicBit<Flags> | Array<UnicBit<Flags>>

type FlagsRecord<Flags extends string = string> = { [key in Flags]: bigint }

export class Bitfield<Flags extends string = string> {
  public static Flags: FlagsRecord = {}

  public static defaultBits: bigint = 0n

  public bits: bigint

  public readonly Flags = {} as { [key in Flags]: bigint }

  public resolve: (...bit: Bit<Flags>[]) => bigint = Bitfield['resolve']

  public Object: typeof Bitfield = Bitfield<Flags>

  public constructor(...bits: Bit<Flags>[]) {
    const object = (this.constructor as typeof Bitfield)
    const resolve: (...bit: Bit<Flags>[]) => bigint = object._resolve.bind(this.constructor)

    this.bits = resolve(bits.length ? bits as Bit<Flags> : object.defaultBits)

    Object.defineProperty(this, 'resolve', {
      value: resolve,
      enumerable: false,
      writable: false,
    })

    Object.defineProperty(this, 'Object', {
      value: object,
      enumerable: false,
      writable: false,
    })

    Object.defineProperty(this, 'Flags', {
      value: object.Flags,
      enumerable: false,
      writable: false,
    })
  }

  has(bit: Bit<Flags>) {
    bit = this.resolve(bit)
    return (this.bits & bit) === bit
  }

  missing(bits: Bit<Flags>): Array<Flags> {
    return new this.Object(bits).remove(this).toArray() as Array<Flags>
  }

  add(...bits: Array<Bit<Flags>>) {
    let total = this.Object.defaultBits

    for(const bit of bits) {
      total |= this.resolve(bit)
    }

    if(Object.isFrozen(this)) return new this.Object(this.bits | total)
    this.bits |= total
    return this
  }

  remove(...bits: Array<Bit<Flags>>) {
    let total = Bitfield.defaultBits

    for(const bit of bits) {
      total |= this.resolve(bit)
    }
    if(Object.isFrozen(this)) return new this.Object(this.bits & ~total)
    this.bits &= ~total
    return this
  }

  serialize() {
    const serialized = {} as Record<Flags, boolean>

    for(const [flag, bit] of Object.entries(this.Object.Flags) as Array<[Flags, bigint]>) {
      serialized[flag] = this.has(bit)
    }

    return serialized
  }

  toArray(): Array<Flags> {
    return Object.keys(this.Object.Flags).filter(bit => this.has(bit as any)) as Array<Flags>
  }

  toJSON() {
    return Number(this.bits)
  }

  *[Symbol.iterator]() {
    yield* this.toArray()
  }

  public static get ALL() {
    return Object.values(this.Flags).reduce((all, p) => all | p, 0n)
  }

  static resolve<Flags extends string = string>(..._bit: Bit<Flags>[]): bigint {
    return this._resolve<Flags>(_bit.flat(Infinity) as Bit<Flags>)
  }

  private static _resolve<Flags extends string = string>(bit: Bit<Flags>): bigint {
    const { Flags } = this
		
    if(typeof bit === 'bigint') return bit
    if(bit instanceof Bitfield) return bit.bits
    if(Array.isArray(bit)) return bit.map(p => this._resolve(p as Bit<Flags>)).reduce((prev, p) => prev | p, 0n)
    if(typeof bit === 'string' && typeof Flags[bit] !== 'undefined') return Flags[bit]
    throw new Error('BitField Invalid: ' + bit)
  }
}