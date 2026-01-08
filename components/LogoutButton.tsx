'use client'

import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button' // Assuming Shadcn path

export default function LogoutButton() {
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <Button 
      variant="ghost" 
      onClick={handleLogout} 
      className="text-zinc-400 hover:text-white hover:bg-zinc-800"
    >
      Sign Out
    </Button>
  )
}