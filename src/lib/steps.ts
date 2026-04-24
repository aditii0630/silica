// ─── Types ────────────────────────────────────────────────────────────────────

export type LayerId = 'code' | 'gates' | 'transistors'

// ─── RISC-V Pipeline Operations ───────────────────────────────────────────────
// Stages (indices 0-4): FETCH · DECODE · EXECUTE · MEMORY · WRITEBACK

export interface RVOp {
  id: string
  asm: string
  hex: string
  itype: string
  steps: Array<{ description: string; detail: string }>
  regs: Array<{ name: string; value: string; written?: boolean }>
  writebackStep: number
  mem?: { addr: string; value: string; rw: 'R' | 'W'; step: number }
  pcBefore: string
  pcAfter: string
}

export const rvOps: RVOp[] = [
  // ── ADD ─────────────────────────────────────────────────────────────────────
  {
    id: 'add',
    asm: 'ADD x3, x1, x2',
    hex: '0x002081B3',
    itype: 'R-type',
    steps: [
      {
        description: 'PC → Instruction Memory',
        detail: 'PC=0x00 addresses instruction memory. The 32-bit word 0x002081B3 is fetched onto the instruction bus. In parallel, the adder computes PC+4=0x04 for the next sequential instruction.'
      },
      {
        description: 'Instruction decoded → Control Unit + Register File',
        detail: 'Opcode=0110011 identifies R-type. Control signals generated: RegWrite=1, ALUSrc=0 (use register, not immediate), MemRead=0, MemWrite=0, ALUOp=10. Register file reads rs1=x1=5 and rs2=x2=3 simultaneously.'
      },
      {
        description: 'ALU computes: 5 + 3 = 8',
        detail: 'ALU control decodes funct7=0000000 + funct3=000 → ADD. ALU inputs: A=5 (from x1), B=3 (from x2). Output: Result=8, Zero=0. Both the result and the Zero flag are latched into the EX/MEM pipeline register.'
      },
      {
        description: 'No memory access — R-type passes through',
        detail: 'MemRead=0, MemWrite=0 — data memory is idle. The ALU result (8) is forwarded unchanged through the MEM stage via the MEM/WB pipeline register. This stage exists in the pipeline for load/store instructions.'
      },
      {
        description: 'Result → Register File: x3 ← 8',
        detail: 'RegWrite=1 enables the register file write port. The MUX selects ALU result (not memory data). Result=8 is written to rd=x3. PC advances to 0x04. The register file now holds x3=0x00000008.'
      }
    ],
    regs: [
      { name: 'x1', value: '0x05' },
      { name: 'x2', value: '0x03' },
      { name: 'x3', value: '0x08', written: true }
    ],
    writebackStep: 4,
    pcBefore: '0x00000000',
    pcAfter: '0x00000004'
  },

  // ── SUB ─────────────────────────────────────────────────────────────────────
  {
    id: 'sub',
    asm: 'SUB x3, x1, x2',
    hex: '0x402081B3',
    itype: 'R-type',
    steps: [
      {
        description: 'PC → Instruction Memory',
        detail: 'PC=0x00 fetches 0x402081B3. The high bit of funct7 (bit 30 of the instruction = funct7[5]=1) is what distinguishes SUB from ADD — the opcode and funct3 are identical. PC+4=0x04 computed in parallel.'
      },
      {
        description: 'Decoded: SUB — funct7[5]=1 signals subtraction',
        detail: 'Opcode=0110011 (R-type), funct3=000, funct7=0100000. The distinguishing bit funct7[5]=1 tells the ALU control to select subtraction. Control: RegWrite=1, ALUSrc=0. Register file reads rs1=x1=5 and rs2=x2=3.'
      },
      {
        description: 'ALU computes: 5 − 3 = 2',
        detail: 'funct7=0100000 + funct3=000 → SUB. The ALU performs A−B using two\'s complement arithmetic: 5+(NOT 3+1)=5+(−3)=2. Result=2, Zero=0. The carry-out is discarded for integer subtraction.'
      },
      {
        description: 'No memory access — R-type passes through',
        detail: 'MemRead=0, MemWrite=0. ALU result=2 is latched through the MEM/WB pipeline register unchanged. Data memory is idle for all R-type instructions.'
      },
      {
        description: 'Result → Register File: x3 ← 2',
        detail: 'RegWrite=1. Subtraction result=2 is written to rd=x3. PC advances to 0x04. The register file now holds x3=0x00000002.'
      }
    ],
    regs: [
      { name: 'x1', value: '0x05' },
      { name: 'x2', value: '0x03' },
      { name: 'x3', value: '0x02', written: true }
    ],
    writebackStep: 4,
    pcBefore: '0x00000000',
    pcAfter: '0x00000004'
  },

  // ── SLT ─────────────────────────────────────────────────────────────────────
  {
    id: 'slt',
    asm: 'SLT x3, x1, x2',
    hex: '0x0020A1B3',
    itype: 'R-type',
    steps: [
      {
        description: 'PC → Instruction Memory',
        detail: 'PC=0x00 fetches 0x0020A1B3. The funct3=010 field (bits 14-12) distinguishes SLT from ADD (funct3=000) and SUB (funct3=000). SLT performs a signed integer comparison. PC+4=0x04 computed in parallel.'
      },
      {
        description: 'Decoded: SLT — funct3=010 (Set Less Than)',
        detail: 'Opcode=0110011 (R-type), funct3=010 (SLT), funct7=0000000. Control: RegWrite=1, ALUSrc=0, ALUOp=10. Register file reads rs1=x1=3 and rs2=x2=5. SLT performs a signed comparison of two registers.'
      },
      {
        description: 'ALU compares: 3 < 5 → result = 1',
        detail: 'The ALU subtracts B from A: 3−5=−2. Since the result is negative (sign bit=1), x1 < x2 is TRUE. ALU outputs 1. If x1 ≥ x2, the result would be 0. This one-bit boolean result enables conditional branches when combined with BEQ/BNE.'
      },
      {
        description: 'No memory access — R-type passes through',
        detail: 'MemRead=0, MemWrite=0. Comparison result=1 passes through the MEM stage unchanged.'
      },
      {
        description: 'Result → Register File: x3 ← 1',
        detail: 'RegWrite=1. SLT result=1 written to rd=x3. This boolean value is commonly used before a BEQ: SLT sets a flag register, then BEQ x3, x1_nonzero, label branches if the comparison was true. PC advances to 0x04.'
      }
    ],
    regs: [
      { name: 'x1', value: '0x03' },
      { name: 'x2', value: '0x05' },
      { name: 'x3', value: '0x01', written: true }
    ],
    writebackStep: 4,
    pcBefore: '0x00000000',
    pcAfter: '0x00000004'
  },

  // ── ADDI ────────────────────────────────────────────────────────────────────
  {
    id: 'addi',
    asm: 'ADDI x3, x1, 10',
    hex: '0x00A08193',
    itype: 'I-type',
    steps: [
      {
        description: 'PC → Instruction Memory',
        detail: 'PC=0x00 fetches 0x00A08193. I-type encodes the constant directly in bits [31:20] (12-bit signed immediate = 10 = 0x00A). This eliminates a second register read — the constant travels with the instruction itself.'
      },
      {
        description: 'Decoded: ADDI — ALUSrc=1 (immediate path)',
        detail: 'Opcode=0010011 (I-type ALU), funct3=000 (ADD). Control: RegWrite=1, ALUSrc=1 (route immediate to ALU B input, not a register). imm=0x00A=10 is sign-extended to 32 bits. Register file reads only rs1=x1=5.'
      },
      {
        description: 'ALU computes: 5 + 10 = 15',
        detail: 'ALUSrc=1 mux routes the sign-extended immediate (10) to ALU input B instead of a register value. ALU computes A+B = 5+10 = 15. This is the defining difference from ADD: one operand is a compile-time constant encoded in the instruction word.'
      },
      {
        description: 'No memory access — I-type ALU passes through',
        detail: 'MemRead=0, MemWrite=0. Result=15 is latched through the MEM/WB pipeline register. ADDI (and the I-type ALU family: SLTI, ANDI, ORI, XORI) never touch data memory.'
      },
      {
        description: 'Result → Register File: x3 ← 15',
        detail: 'RegWrite=1. Result=15 (0x0000000F) written to rd=x3. ADDI is one of the most-used RISC-V instructions: it handles pointer arithmetic (ADDI sp, sp, -16), loop counters, and loading small constants (ADDI x5, x0, 42). PC advances to 0x04.'
      }
    ],
    regs: [
      { name: 'x1', value: '0x05' },
      { name: 'x3', value: '0x0F', written: true }
    ],
    writebackStep: 4,
    pcBefore: '0x00000000',
    pcAfter: '0x00000004'
  },

  // ── LW ──────────────────────────────────────────────────────────────────────
  {
    id: 'lw',
    asm: 'LW x3, 4(x1)',
    hex: '0x0040A183',
    itype: 'I-type / LOAD',
    steps: [
      {
        description: 'PC → Instruction Memory',
        detail: 'PC=0x00 fetches 0x0040A183. Like ADDI, LW is I-type: the 12-bit offset (4 = 0x004) is embedded in bits [31:20]. LW reads a full 32-bit word from data memory at the address formed by adding a base register and the offset.'
      },
      {
        description: 'Decoded: LW — base=x1, offset=4, dest=x3',
        detail: 'Opcode=0000011 (LOAD), funct3=010 (32-bit word). Control: RegWrite=1, ALUSrc=1, MemRead=1, MemWrite=0, MemToReg=1. Register file reads rs1=x1=0x100 (the base address). imm=4 is sign-extended.'
      },
      {
        description: 'ALU computes effective address: 0x100 + 4 = 0x104',
        detail: 'ALUSrc=1: ALU adds the base register (x1=0x100) and the sign-extended offset (4) to produce the effective address (EA) = 0x00000104. Unlike R-type, no arithmetic result is stored — the ALU output here is a memory address.'
      },
      {
        description: 'Data Memory READ at 0x00000104',
        detail: 'MemRead=1: the data memory is addressed at EA=0x104. The 32-bit word at that location (value = 0x07) is read onto the memory data output bus. This is the only pipeline stage where LW accesses data memory — all other stages are identical to arithmetic instructions.'
      },
      {
        description: 'Memory data → Register File: x3 ← 0x07',
        detail: 'MemToReg=1: the MUX selects the memory read data (0x07) over the ALU result. RegWrite=1 writes 0x07 to rd=x3. This is how data moves from RAM into the CPU\'s register file. PC advances to 0x04.'
      }
    ],
    regs: [
      { name: 'x1', value: '0x100' },
      { name: 'x3', value: '0x07', written: true }
    ],
    writebackStep: 4,
    mem: { addr: '0x00000104', value: '0x07', rw: 'R', step: 3 },
    pcBefore: '0x00000000',
    pcAfter: '0x00000004'
  },

  // ── SW ──────────────────────────────────────────────────────────────────────
  {
    id: 'sw',
    asm: 'SW x2, 4(x1)',
    hex: '0x0020A223',
    itype: 'S-type',
    steps: [
      {
        description: 'PC → Instruction Memory',
        detail: 'PC=0x00 fetches 0x0020A223. S-type splits the 12-bit offset across two fields: imm[11:5] in bits [31:25] and imm[4:0] in bits [11:7]. This frees up bits [24:20] for rs2 — the register whose value is being stored.'
      },
      {
        description: 'Decoded: SW — base=x1, src=x2, offset=4',
        detail: 'Opcode=0100011 (STORE), funct3=010 (word). Control: RegWrite=0, ALUSrc=1, MemRead=0, MemWrite=1. Register file reads both rs1=x1=0x100 (base address) and rs2=x2=5 (value to store). The offset (4) is reassembled from the two split fields.'
      },
      {
        description: 'ALU computes effective address: 0x100 + 4 = 0x104',
        detail: 'ALUSrc=1: ALU adds the base register (x1=0x100) and offset (4) = EA=0x00000104. Note: rs2 (x2=5) is simultaneously forwarded through the pipeline register — it is the data to write, not an ALU operand.'
      },
      {
        description: 'Data Memory WRITE: mem[0x00000104] ← 5',
        detail: 'MemWrite=1: data memory write port is enabled at EA=0x104. The value from rs2=x2=5 is driven onto the write data bus and committed to memory. This is the only stage where SW touches data memory.'
      },
      {
        description: 'No register writeback — SW stores to memory only',
        detail: 'RegWrite=0: SW modifies no register. S-type instructions have no rd field — their entire effect is the memory write. PC advances to 0x04. The stored value (5) now persists at address 0x104 until overwritten.'
      }
    ],
    regs: [
      { name: 'x1', value: '0x100' },
      { name: 'x2', value: '0x05' }
    ],
    writebackStep: 4,
    mem: { addr: '0x00000104', value: '0x05', rw: 'W', step: 3 },
    pcBefore: '0x00000000',
    pcAfter: '0x00000004'
  },

  // ── BEQ ─────────────────────────────────────────────────────────────────────
  {
    id: 'beq',
    asm: 'BEQ x1, x2, +8',
    hex: '0x00208463',
    itype: 'B-type',
    steps: [
      {
        description: 'PC → Instruction Memory',
        detail: 'PC=0x00 fetches 0x00208463. B-type scrambles the 12-bit signed offset across four sub-fields [12|10:5|4:1|11] to align the critical bits for fast decoding. Simultaneously, both PC+4=0x04 (sequential) and the branch target PC+8=0x08 are computed.'
      },
      {
        description: 'Decoded: BEQ — compare x1 vs x2, offset=+8',
        detail: 'Opcode=1100011 (BRANCH), funct3=000 (BEQ = branch if equal). Control: RegWrite=0, ALUSrc=0, Branch=1. Register file reads rs1=x1=5 and rs2=x2=3. Branch target = PC + sign_ext(imm) = 0x00+8 = 0x08 is also computed in this stage.'
      },
      {
        description: 'ALU subtracts: 5 − 3 = 2, Zero = 0',
        detail: 'The ALU subtracts rs2 from rs1 to test equality: 5−3=2 ≠ 0, so Zero flag = 0. BEQ branches only when Zero=1 (operands are equal). Since Zero=0, the branch condition is FALSE — the branch will NOT be taken.'
      },
      {
        description: 'Branch NOT taken — PCSrc = Branch AND Zero = 0',
        detail: 'PCSrc = Branch AND Zero = 1 AND 0 = 0. The PC mux selects PC+4=0x04 (sequential path). If x1 had equalled x2, Zero=1 → PCSrc=1 → PC would jump to 0x08. No data memory access occurs for any branch instruction.'
      },
      {
        description: 'No register write — PC ← 0x04 (sequential)',
        detail: 'RegWrite=0: BEQ writes no register. The only architectural effect is the PC value. PC=0x04 (not taken). Had the branch been taken: PC=0x08. B-type instructions exist purely for control flow — they change the sequence of instructions executed.'
      }
    ],
    regs: [
      { name: 'x1', value: '0x05' },
      { name: 'x2', value: '0x03' }
    ],
    writebackStep: 4,
    pcBefore: '0x00000000',
    pcAfter: '0x00000004'
  },

  // ── JAL ─────────────────────────────────────────────────────────────────────
  {
    id: 'jal',
    asm: 'JAL x1, +8',
    hex: '0x008000EF',
    itype: 'J-type',
    steps: [
      {
        description: 'PC → Instruction Memory',
        detail: 'PC=0x00 fetches 0x008000EF. J-type packs a 20-bit signed offset across bits [31|30:21|20|19:12] — the same scrambled layout as B-type, extended for longer jumps (±1 MiB range). Target = PC+offset = 0x00+8 = 0x08. PC+4=0x04 is captured as the return address.'
      },
      {
        description: 'Decoded: JAL rd=x1, offset=+8 (unconditional jump)',
        detail: 'Opcode=1101111 (JAL). Control: RegWrite=1, Jump=1. The 20-bit immediate (offset=+8) is sign-extended and added to PC=0x00 → jump target=0x08. No register is read for the jump address — it is always PC-relative. Link value = PC+4 = 0x04 is prepared for writeback.'
      },
      {
        description: 'Jump target computed: PC + 8 = 0x08',
        detail: 'The branch adder unconditionally computes: target = PC + sign_ext(imm) = 0x00+8 = 0x08. Unlike BEQ, no ALU comparison is needed — JAL always jumps. The link address (PC+4=0x04) is simultaneously forwarded to the writeback stage.'
      },
      {
        description: 'No memory access — jump target forwarded to PC',
        detail: 'JAL does not access data memory. MemRead=0, MemWrite=0. The jump target (0x08) is routed to the PC multiplexer (PCSrc=1), and the link address (0x04) is forwarded to the MEM/WB register for writing to rd.'
      },
      {
        description: 'PC ← 0x08 and x1 ← 0x04 (return address saved)',
        detail: 'RegWrite=1: the link address PC+4=0x04 is written to rd=x1. PC unconditionally jumps to 0x08. JAL is the standard RISC-V call instruction: x1 (ra) holds the return address so the callee can return with JALR x0, x1, 0.'
      }
    ],
    regs: [
      { name: 'x1', value: '0x04', written: true }
    ],
    writebackStep: 4,
    pcBefore: '0x00000000',
    pcAfter: '0x00000008'
  }
]

// ─── Gate Steps (Half Adder: 1+1) ────────────────────────────────────────────

export interface GateStep {
  id: number
  label: string
  description: string
  detail: string
  a: boolean
  b: boolean
  xorOut: boolean
  andOut: boolean
  sum: boolean
  carry: boolean
}

export const gateSteps: GateStep[] = [
  {
    id: 0, label: 'INPUTS', description: 'A=1, B=1 applied',
    detail: 'Input bits A=1 and B=1 are driven onto the wires. Both inputs feed into both the XOR gate and AND gate simultaneously.',
    a: true, b: true, xorOut: false, andOut: false, sum: false, carry: false
  },
  {
    id: 1, label: 'XOR GATE', description: 'XOR propagates: 1⊕1=0',
    detail: 'The XOR gate evaluates: A XOR B = 1 XOR 1 = 0. XOR outputs 1 only when inputs differ — since both are 1, output is 0. This becomes the Sum bit.',
    a: true, b: true, xorOut: true, andOut: false, sum: false, carry: false
  },
  {
    id: 2, label: 'AND GATE', description: 'AND propagates: 1·1=1',
    detail: 'The AND gate evaluates: A AND B = 1 AND 1 = 1. AND outputs 1 only when BOTH inputs are 1 — which they are. This becomes the Carry bit.',
    a: true, b: true, xorOut: true, andOut: true, sum: false, carry: false
  },
  {
    id: 3, label: 'OUTPUT', description: 'Sum=0, Carry=1 → 1+1=10₂',
    detail: 'Final result: Sum=0, Carry=1. In binary: 1+1=10₂ which is decimal 2. The half adder correctly adds two single bits with a carry output.',
    a: true, b: true, xorOut: true, andOut: true, sum: true, carry: true
  }
]

// ─── Transistor Steps (NMOS inverter / CMOS gate) ────────────────────────────

export interface TransistorStep {
  id: number
  label: string
  description: string
  detail: string
  gateVoltage: 'high' | 'low'
  nchannelOn: boolean
  pchannelOn: boolean
  outputHigh: boolean
}

export const transistorSteps: TransistorStep[] = [
  {
    id: 0, label: 'VDD/GND', description: 'Power rails established',
    detail: 'VDD=3.3V and GND=0V power rails are connected. The PMOS transistor (top, P-channel) connects to VDD. The NMOS transistor (bottom, N-channel) connects to GND.',
    gateVoltage: 'low', nchannelOn: false, pchannelOn: true, outputHigh: true
  },
  {
    id: 1, label: 'INPUT HIGH', description: 'Gate voltage = VDD (logic 1)',
    detail: 'Input rises to VDD=3.3V. The gate voltage is applied to both transistors. NMOS threshold ~0.7V is exceeded → NMOS turns ON. PMOS threshold needs Vgs < -0.7V → with gate at VDD, PMOS turns OFF.',
    gateVoltage: 'high', nchannelOn: true, pchannelOn: false, outputHigh: false
  },
  {
    id: 2, label: 'NMOS ON', description: 'Pull-down path: output → GND',
    detail: 'NMOS is ON: a conducting channel of electrons forms between Drain and Source in the N-type silicon. Current flows from output node down to GND, pulling the output voltage to 0V.',
    gateVoltage: 'high', nchannelOn: true, pchannelOn: false, outputHigh: false
  },
  {
    id: 3, label: 'OUTPUT LOW', description: 'Vout = 0V → logic 0',
    detail: 'Output node is now connected to GND through the NMOS channel. Vout ≈ 0V. The CMOS inverter has inverted the input: Input=1 → Output=0. Zero static current flows — CMOS saves power.',
    gateVoltage: 'high', nchannelOn: true, pchannelOn: false, outputHigh: false
  }
]
