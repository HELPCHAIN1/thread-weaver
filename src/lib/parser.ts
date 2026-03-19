import type { EntityType, Chain } from '@/types';

interface ParseResult {
  entityType: EntityType;
  chain: Chain;
  identifier: string;
  isValid: boolean;
  hint: string;
}

const EVM_ADDRESS_RE = /^0x[a-fA-F0-9]{40}$/;
const SOLANA_ADDRESS_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const X_HANDLE_RE = /^@?[a-zA-Z0-9_]{1,15}$/;

export function parseInput(raw: string): ParseResult {
  const input = raw.trim();
  if (!input) return { entityType: 'token', chain: 'unknown', identifier: '', isValid: false, hint: 'Enter a contract address, wallet, protocol name, or X handle' };

  // EVM address
  if (EVM_ADDRESS_RE.test(input)) {
    return { entityType: 'token', chain: 'ethereum', identifier: input, isValid: true, hint: 'Detected: EVM address (could be token or wallet)' };
  }

  // Solana address
  if (SOLANA_ADDRESS_RE.test(input) && !input.startsWith('0x') && input.length >= 32) {
    return { entityType: 'token', chain: 'solana', identifier: input, isValid: true, hint: 'Detected: Solana address' };
  }

  // X handle
  if (X_HANDLE_RE.test(input) && input.includes('@')) {
    return { entityType: 'xHandle', chain: 'unknown', identifier: input.replace('@', ''), isValid: true, hint: `Detected: X handle @${input.replace('@', '')}` };
  }

  // Protocol/project name
  if (input.length >= 2 && input.length <= 60) {
    return { entityType: 'protocol', chain: 'unknown', identifier: input.toLowerCase(), isValid: true, hint: `Detected: Protocol/project name "${input}"` };
  }

  return { entityType: 'token', chain: 'unknown', identifier: input, isValid: false, hint: 'Could not determine input type. Try a contract address, protocol name, or @handle.' };
}

export function getInputExamples(): { label: string; value: string; type: string }[] {
  return [
    { label: 'Uniswap (Protocol)', value: 'uniswap', type: 'protocol' },
    { label: 'Aave (Protocol)', value: 'aave', type: 'protocol' },
    { label: 'EVM Contract', value: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984', type: 'token' },
    { label: 'Solana Token', value: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', type: 'token' },
    { label: 'X Handle', value: '@VitalikButerin', type: 'xHandle' },
  ];
}
