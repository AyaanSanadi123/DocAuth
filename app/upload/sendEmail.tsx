'use server'

import { Resend } from 'resend'
import { DegreeEmail } from '@/components/emails/DegreeEmail'
import React from 'react' // Explicit import fixes JSX issues

const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendDegreeEmail(
  email: string, 
  studentName: string, 
  title: string, 
  docHash: string
) {
  // Generate the link
  const verifyUrl = `http://localhost:3000/verify/${docHash}`

  try {
    const { error } = await resend.emails.send({
      from: 'DocVerify <onboarding@resend.dev>',
      to: [email],
      subject: `Your Degree: ${title}`,
      react: (
        <DegreeEmail 
          studentName={studentName}
          documentTitle={title}
          verifyUrl={verifyUrl}
        />
      ),
    })

    if (error) {
      console.error("Resend Error:", error)
      return { success: false, error }
    }
    
    return { success: true }
    
  } catch (err) {
    console.error("Email Exception:", err)
    return { success: false, error: err }
  }
}