import { ethers } from 'ethers'

export async function computeFileHash(file: File): Promise<string> {
  // 1. Read the file as an ArrayBuffer
  const buffer = await file.arrayBuffer()
  
  // 2. Convert to a Uint8Array (bytes) which Ethers understands
  const bytes = new Uint8Array(buffer)
  
  // 3. Compute Keccak-256 hash
  // Result will be a hex string like "0x7f2..."
  const hash = ethers.keccak256(bytes)
  
  return hash
}