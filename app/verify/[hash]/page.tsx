'use client'

// 1. Add 'use' to the imports
import { useEffect, useState, use } from 'react'
import { ethers } from 'ethers'
import { createClient } from '@/utils/supabase/client' 
import ContractABI from '@/utils/DocumentVerifier.json'

// UI Components
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CheckCircle2, XCircle, Download, Loader2 } from 'lucide-react'

// Types
interface VerificationState {
  status: 'loading' | 'valid' | 'invalid' | 'error'
  message?: string
  data?: any
  timestamp?: number
}

// 2. Update the Component Definition
// params is now a Promise that returns an object with a hash string
export default function VerifyPage({ params }: { params: Promise<{ hash: string }> }) {
  
  // 3. Unwrap the params using the React 'use' hook
  // This waits for the params to be ready before running the rest of the code
  const { hash } = use(params)

  const [verification, setVerification] = useState<VerificationState>({ status: 'loading' })

  useEffect(() => {
    // Only run if hash exists
    if (hash) {
        verifyDocument()
    }
  }, [hash])

  async function verifyDocument() {
    try {
      console.log("Verifying Hash:", hash)

      // 1. SETUP: Connect to the Blockchain (Read-Only)
      const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545')
      
      const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS
      if (!contractAddress) throw new Error("Contract address not found")

      const contract = new ethers.Contract(contractAddress, ContractABI.abi, provider)

      // 2. CHECK: Call the Smart Contract
      // calling documents(hash) returns the timestamp (uint256)
      const timestamp = await contract.documents(hash)
      
      // If timestamp is 0, the document does NOT exist on chain.
      if (Number(timestamp) === 0) {
        setVerification({ status: 'invalid' })
        return
      }

      // 3. FETCH: Get details from Supabase
      const supabase = createClient()
      const { data: dbData, error } = await supabase
        .from('documents')
        .select('*')
        .eq('hash', hash)
        .single()

      if (error || !dbData) {
        console.warn("Found on chain but not DB")
        setVerification({ 
          status: 'valid', 
          timestamp: Number(timestamp),
          message: "Document is verified on-chain, but metadata is unavailable."
        })
        return
      }

      // 4. SUCCESS: We have both
      setVerification({
        status: 'valid',
        timestamp: Number(timestamp),
        data: dbData
      })

    } catch (err) {
      console.error(err)
      setVerification({ status: 'error', message: "Failed to connect to network." })
    }
  }

  // --- RENDER HELPERS ---
  
  const formatDate = (unixTimestamp: number) => {
    return new Date(unixTimestamp * 1000).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // --- UI RENDER ---

  if (verification.status === 'loading') {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
      </div>
    )
  }

  const isValid = verification.status === 'valid'
  const doc = verification.data

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-zinc-900 border-zinc-800 relative overflow-hidden shadow-2xl">
        
        {/* Status Banner */}
        <div className={`h-2 w-full ${isValid ? 'bg-emerald-500' : 'bg-red-500'}`} />

        <CardContent className="pt-10 pb-8 flex flex-col items-center text-center space-y-6">
          
          {/* Icon */}
          {isValid ? (
            <div className="rounded-full bg-emerald-500/10 p-4 ring-1 ring-emerald-500/50">
              <CheckCircle2 className="w-16 h-16 text-emerald-500" />
            </div>
          ) : (
            <div className="rounded-full bg-red-500/10 p-4 ring-1 ring-red-500/50">
              <XCircle className="w-16 h-16 text-red-500" />
            </div>
          )}

          {/* Main Headline */}
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-white">
              {isValid ? "Authentic Document" : "Verification Failed"}
            </h2>
            <p className="text-zinc-400 text-sm max-w-[260px] mx-auto">
              {isValid 
                ? "This document has been cryptographically verified on the Ethereum blockchain."
                : "This document hash was not found in the official registry."}
            </p>
          </div>

          {/* Document Details (Only if Valid) */}
          {isValid && doc && (
            <div className="w-full bg-zinc-950/50 rounded-xl p-5 space-y-4 text-left border border-zinc-800">
              
              <div className="grid grid-cols-2 gap-4 border-b border-zinc-800 pb-4">
                <div>
                  <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">Student</p>
                  <p className="text-zinc-200 font-medium truncate">{doc.recipient_name}</p>
                </div>
                <div>
                  <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">Type</p>
                  <p className="text-zinc-200 font-medium truncate">{doc.doc_type}</p>
                </div>
              </div>

              <div>
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">Issued Date</p>
                <p className="text-zinc-200 font-medium">
                    {formatDate(verification.timestamp!)}
                </p>
              </div>

              <div>
                 <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">Blockchain ID (Hash)</p>
                 <p className="text-xs text-zinc-500 font-mono break-all mt-1">{hash}</p>
              </div>
            </div>
          )}

          {/* Actions */}
          {isValid && doc?.file_url && (
            <div className="w-full space-y-3">
              <Button 
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-6 text-lg shadow-lg shadow-emerald-900/20"
                onClick={() => window.open(doc.file_url, '_blank')}
              >
                <Download className="mr-2 h-5 w-5" /> Download Original PDF
              </Button>
              
              <p className="text-xs text-zinc-600 mt-4">
                Verified on Local Network (Hardhat)
              </p>
            </div>
          )}

          {!isValid && (
             <Button 
             variant="outline" 
             className="w-full border-zinc-700 text-zinc-300 hover:bg-zinc-800"
             onClick={() => window.location.reload()}
           >
             Try Again
           </Button>
          )}

        </CardContent>
      </Card>
    </div>
  )
}