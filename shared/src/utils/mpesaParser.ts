import { MPESA_PATTERNS } from '../constants';

export interface ParsedMpesaTransaction {
  transactionId: string;
  amount: number;
  sender?: string;
  recipient?: string;
  phone: string;
  date: string;
  time: string;
  type: 'received' | 'sent' | 'paybill';
  raw: string;
}

/**
 * Parse M-Pesa SMS messages to extract transaction details
 * Handles various M-Pesa message formats common in Kenya
 */
export function parseMpesaSMS(smsText: string): ParsedMpesaTransaction | null {
  const cleanText = smsText.trim();
  
  // Try to match received money pattern
  const receivedMatch = cleanText.match(MPESA_PATTERNS.RECEIVED);
  if (receivedMatch) {
    return {
      transactionId: receivedMatch[1],
      amount: parseFloat(receivedMatch[2].replace(/,/g, '')),
      sender: receivedMatch[3],
      phone: receivedMatch[4],
      date: receivedMatch[5],
      time: receivedMatch[6],
      type: 'received',
      raw: cleanText
    };
  }

  // Try to match sent money pattern
  const sentMatch = cleanText.match(MPESA_PATTERNS.SENT);
  if (sentMatch) {
    return {
      transactionId: sentMatch[1],
      amount: parseFloat(sentMatch[2].replace(/,/g, '')),
      recipient: sentMatch[3],
      phone: sentMatch[4],
      date: sentMatch[5],
      time: sentMatch[6],
      type: 'sent',
      raw: cleanText
    };
  }

  // Try to match paybill pattern
  const paybillMatch = cleanText.match(MPESA_PATTERNS.PAYBILL);
  if (paybillMatch) {
    return {
      transactionId: paybillMatch[1],
      amount: parseFloat(paybillMatch[2].replace(/,/g, '')),
      recipient: paybillMatch[3],
      phone: '',
      date: paybillMatch[4],
      time: paybillMatch[5],
      type: 'paybill',
      raw: cleanText
    };
  }

  return null;
}

/**
 * Validate if a text looks like an M-Pesa SMS
 */
export function isMpesaSMS(smsText: string): boolean {
  const indicators = [
    'confirmed',
    'ksh',
    'mpesa',
    'received',
    'sent to',
    'paid to',
    'transaction cost'
  ];
  
  const lowerText = smsText.toLowerCase();
  return indicators.some(indicator => lowerText.includes(indicator));
}

/**
 * Extract amount from various SMS formats as fallback
 */
export function extractAmountFromSMS(smsText: string): number | null {
  // Look for Ksh followed by amount
  const kshPattern = /ksh\s*([\d,]+\.?\d*)/i;
  const match = smsText.match(kshPattern);
  
  if (match) {
    return parseFloat(match[1].replace(/,/g, ''));
  }
  
  return null;
}

