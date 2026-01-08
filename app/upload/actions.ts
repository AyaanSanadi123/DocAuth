'use server'

import { createClient } from '@/utils/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { ethers } from 'ethers'
import ContractABI from '@/utils/DocumentVerifier.json'

// Import the helper we just made
import { sendDegreeEmail } from './sendEmail'

export async function uploadDocument(formData: FormData) {
  const file = formData.get('file') as File
  const studentName = formData.get('studentName') as string
  const email = formData.get('email') as string
  const docType = formData.get('docType') as string
  const title = formData.get('title') as string
  const docHash = formData.get('docHash') as string 

  if (!file || !docHash) return { error: "Missing file or hash" }

  try {
    // --- STEP 0: AUTH CHECK ---
    const supabaseAuth = await createClient()
    const { data: { user }, error: authError } = await supabaseAuth.auth.getUser()

    if (authError || !user) {
        return { error: "UNAUTHORIZED: You must be logged in to issue documents." }
    }

    console.log(`Starting upload for hash: ${docHash}`)

    // --- STEP 1: BLOCKCHAIN SECTION ---
    const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545")
    const privateKey = process.env.ADMIN_PRIVATE_KEY
    if (!privateKey) throw new Error("Server missing Admin Private Key")
    
    const wallet = new ethers.Wallet(privateKey, provider)
    const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS
    if (!contractAddress) throw new Error("Missing Contract Address")

    const contract = new ethers.Contract(contractAddress, ContractABI.abi, wallet)

    const existingTimestamp = await contract.documents(docHash)
    if (existingTimestamp > BigInt(0)) { 
        return { error: "DUPLICATE_DOC" } 
    }

    console.log("Sending transaction...")
    const tx = await contract.verifyDocument(docHash)
    const receipt = await tx.wait()
    const txHash = receipt.hash
    console.log(`Transaction Confirmed: ${txHash}`)


    // --- STEP 2: DATABASE SECTION ---
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
    
    if (!supabaseServiceKey) throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY")

    const supabaseAdmin = createAdminClient(supabaseUrl, supabaseServiceKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    })

    const filePath = `${Date.now()}_${file.name}`
    
    const { error: uploadError } = await supabaseAdmin.storage
      .from('documents')
      .upload(filePath, file, { contentType: file.type, upsert: false })

    if (uploadError) throw new Error(`Storage Error: ${uploadError.message}`)

    const { data: publicUrlData } = supabaseAdmin.storage
      .from('documents')
      .getPublicUrl(filePath)

    const { error: dbError } = await supabaseAdmin
      .from('documents')
      .insert({
        hash: docHash,
        file_url: publicUrlData.publicUrl,
        recipient_name: studentName, 
        recipient_email: email,
        doc_type: docType,
        title: title,
        issuer_id: user.id 
      })

    if (dbError) throw new Error(`DB Error: ${dbError.message}`)


    // --- STEP 3: SEND EMAIL (Via Helper) ---
    console.log("Sending Email to:", email)
    
    // We just call the function. No JSX here. Clean.
    await sendDegreeEmail(email, studentName, title, docHash)

    return { success: true, txHash: txHash }

  } catch (err: any) {
    console.error("Server Upload Failed:", err)
    return { error: err.message || "Unknown Server Error" }
  }
}