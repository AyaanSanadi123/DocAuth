'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner' 

// UI Imports
import LogoutButton from '@/components/LogoutButton' // Ensure you have this component or remove this line
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Loader2, FileUp, CheckCircle2 } from 'lucide-react'

// Internal Logic
// Make sure you have this utility. If not, see the code block below this file.
import { computeFileHash } from '@/utils/hash'
import { uploadDocument } from './actions'

export default function UploadPage() {
  const router = useRouter()
  
  // State Management
  const [file, setFile] = useState<File | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [status, setStatus] = useState<string>('Ready') 

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
    }
  }

  const handleProcess = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!file) {
        toast.error("No file selected")
        return
    }

    setIsProcessing(true)
    const formData = new FormData(e.currentTarget)

    try {
      // --- STEP 1: Hashing (Client Side) ---
      setStatus('Hashing document...')
      let docHash = await computeFileHash(file)
      
      // Ensure the 0x prefix for the smart contract
      if (!docHash.startsWith('0x')) {
        docHash = `0x${docHash}`
      }
      console.log("Document Hash:", docHash)

      // Add the hash to the form data so the server can read it
      formData.append('docHash', docHash)

      // --- STEP 2: Server Action (Server Side) ---
      setStatus('Processing on Server...')
      const result = await uploadDocument(formData)

      // --- STEP 3: Handle Results ---
      if (result?.error) {
        // 🛑 SPECIFIC CHECK FOR DUPLICATE
        // This catches the exact error string from actions.ts
        if (result.error === "DUPLICATE_DOC") {
           toast.warning("Document Already Issued", {
             description: "This file has already been verified on the blockchain. You cannot issue it again.",
             duration: 5000, // Keep it visible longer
           })
        } 
        // 🛑 GENERIC ERROR
        else {
           toast.error("Upload Failed", {
             description: result.error
           })
        }
        return // Stop execution here
      }

      // --- SUCCESS ---
      setStatus('Success')
      toast.success("Document Issued Successfully", {
        description: "Email sent to student and recorded on blockchain."
      })
      
      // Optional: Reset form state
      setFile(null)
      e.currentTarget.reset()

    } catch (error: any) {
      console.error(error)
      toast.error("Unexpected Error", { description: error.message })
    } finally {
      setIsProcessing(false)
      setStatus('Ready')
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 p-8">
      <div className="max-w-4xl mx-auto flex justify-between items-center mb-12">
        <h1 className="text-2xl font-bold tracking-tight">DocVerify Admin</h1>
        {/* If you don't have this component yet, just comment it out */}
        <LogoutButton />
      </div>

      <div className="max-w-2xl mx-auto">
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-xl text-white">Issue New Document</CardTitle>
          </CardHeader>
          <CardContent>
            
            <form onSubmit={handleProcess} className="space-y-6">
              
              {/* File Input */}
              <div className="border-2 border-dashed border-zinc-700 rounded-lg p-8 text-center hover:bg-zinc-800/50 transition relative group">
                <input 
                  type="file" 
                  name="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  required
                />
                <div className="text-zinc-400 group-hover:text-zinc-200 transition-colors">
                  {file ? (
                     <div className="text-emerald-400 flex flex-col items-center justify-center gap-2">
                        <CheckCircle2 className="w-8 h-8" />
                        <span className="font-medium text-lg">{file.name}</span>
                        <span className="text-xs text-zinc-500">Click to change file</span>
                     </div>
                  ) : (
                    <>
                      <FileUp className="w-10 h-10 mx-auto mb-2 text-zinc-500" />
                      <p className="font-medium">Click or Drag PDF here</p>
                      <p className="text-xs text-zinc-500 mt-1">PDF files only</p>
                    </>
                  )}
                </div>
              </div>

              {/* Form Fields */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-zinc-300">Student Name</Label>
                  <Input name="studentName" placeholder="John Doe" className="bg-zinc-950 border-zinc-700 text-zinc-300" required />
                </div>
                
                <div className="space-y-2">
                  <Label className="text-zinc-300">Student Email</Label>
                  <Input 
                    name="email" 
                    type="email" 
                    placeholder="student@example.com" 
                    className="bg-zinc-950 border-zinc-700 text-zinc-300" 
                    required 
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-zinc-300">Document Type</Label>
                  <Input name="docType" placeholder="B.Tech Degree" className="bg-zinc-950 border-zinc-700 text-zinc-300" required />
                </div>
                <div className="col-span-2 space-y-2">
                  <Label className="text-zinc-300">Document Title</Label>
                  <Input name="title" placeholder="Bachelor of Technology in CS" className="bg-zinc-950 border-zinc-700 text-zinc-300" required />
                </div>
              </div>

              {/* Submit Button */}
              <Button 
                type="submit" 
                disabled={isProcessing}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-6"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {status}
                  </>
                ) : (
                  "Issue Document"
                )}
              </Button>

            </form>

          </CardContent>
        </Card>
      </div>
    </div>
  )
}