'use client'

import { useState } from 'react'
import Link from 'next/link'
import { signup } from '../login/actions'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'
import { CheckCircle2, Loader2 } from 'lucide-react'

export default function SignupPage() {
  const [isPending, setIsPending] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  const handleSubmit = async (formData: FormData) => {
    setIsPending(true)
    const result = await signup(formData)
    
    if (result?.error) {
      toast.error(result.error)
      setIsPending(false)
    } else {
      // Success! Show the "Check Email" state
      setIsSuccess(true)
      setIsPending(false)
    }
  }

  // --- STATE: REGISTRATION SUCCESS ---
  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-50 p-4">
        <Card className="w-[350px] bg-zinc-900 border-emerald-900/50">
          <CardContent className="pt-10 pb-8 flex flex-col items-center text-center space-y-4">
            <div className="rounded-full bg-emerald-500/10 p-4 ring-1 ring-emerald-500/50">
              <CheckCircle2 className="w-12 h-12 text-emerald-500" />
            </div>
            <h2 className="text-xl font-bold text-white">Check Your Email</h2>
            <p className="text-zinc-400 text-sm">
              We've sent a confirmation link to your inbox. Please verify your email to log in.
            </p>
            <Button asChild className="w-full mt-4 bg-zinc-800 hover:bg-zinc-700 text-white">
              <Link href="/login">Return to Login</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // --- STATE: SIGNUP FORM ---
  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-50 p-4">
      <Card className="w-[350px] bg-zinc-900 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-white">Create Account</CardTitle>
          <CardDescription className="text-zinc-400">
            Register to start issuing documents.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-zinc-300">Email</Label>
              <Input 
                id="email" 
                name="email" 
                type="email" 
                placeholder="admin@university.edu" 
                required
                className="bg-zinc-950 border-zinc-700 text-white placeholder:text-zinc-500 focus-visible:ring-zinc-600"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-zinc-300">Password</Label>
              <Input 
                id="password" 
                name="password" 
                type="password" 
                required
                minLength={6}
                className="bg-zinc-950 border-zinc-700 text-white focus-visible:ring-zinc-600"
              />
            </div>
            
            <Button 
              type="submit" 
              className="w-full bg-white text-black hover:bg-zinc-200"
              disabled={isPending}
            >
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isPending ? "Creating Account..." : "Sign Up"}
            </Button>

            <div className="text-center text-sm text-zinc-500 mt-4">
              Already have an account?{' '}
              <Link href="/login" className="text-white hover:underline">
                Login
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}