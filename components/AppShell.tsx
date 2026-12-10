"use client"
import SiteHeader from './SiteHeader'
import { usePathname } from 'next/navigation'
import React from 'react'

 const AppShell = ({children}: {children: React.ReactNode}) => {
    const pathname = usePathname() ; 
    const isFullScreenRoute = pathname?.startsWith("/workspace/")|| pathname?.startsWith("/shared/")
 
    if (isFullScreenRoute){
        return <>{children}</>
    }
 
 
    return (
  
   <>  
   <SiteHeader/>
   <div className='flex flex-1   flex-col pt-18' >  {children}</div>   </>
  )
}

export default AppShell