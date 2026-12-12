import  Link from 'next/link'
import React from 'react'
import Image from 'next/image';
import { Button } from './ui/button';
import { OrganizationSwitcher, Show, SignInButton, SignUpButton, useAuth, UserButton } from '@clerk/nextjs';
import { usePathname } from 'next/navigation';
import PlanButton from './PlanButton';

const SiteHeader = () => {

  const pathname = usePathname() ; 
   const {isSignedIn} = useAuth() ; 
   const IsLandingPage = pathname === "/"; 

   


  return <header className=' fixed inset-x-0 top-0  z-20 flex h-18 item-center justify-between bordere-b border-white/6 bg-background/70 px-6 backdrop-blur-md md:px-10'>
   
   <Link href={ isSignedIn && !IsLandingPage ? "/dashboard" : "/"} className='flex-items-center' > 
   <Image
    src= "/brand/logo-navbar-dark.png" 
    alt="Outpost"
    width={314}
    height={160}
    className="h-9 w-auto"
    priority
   />

   
   </Link>
   {IsLandingPage && (
    <nav className='hidden items-center gap-8 text-sm text-muted-foreground md:flex'>
      <Link href= "#product"
      className="transition-colors hover:text-foreground">
        Product 
      </Link>
      <Link href= "#how-it-works"
      className="transition-colors hover:text-foreground">
        How it works
      </Link>
      <Link href= "#pricing"
      className="transition-colors hover:text-foreground">
        Pricing
      </Link>

    </nav>
   )

   }

   <div className='flex items-center gap-3'>
    <Show when="signed-out">
    <SignInButton mode='modal'>
   <Button variant="ghost" size="sm">
     Sign-in
   </Button>
   </SignInButton>

    <SignUpButton mode='modal'>
        <Button size="sm">Get started</Button>
    </SignUpButton>
   </Show>
   <Show when="signed-in">
    <OrganizationSwitcher 
      afterCreateOrganizationUrl= "/dashboard"
      afterSelectOrganizationUrl="/dashboard"
      />
    {IsLandingPage ? (
      <Button asChild size = "sm">
        <Link href="/dashboard">
        Dashbord</Link>
      </Button>
     ): (
      <PlanButton/>
     )}
   </Show>

   <UserButton/>
   </div>
  </header>
       
}

export default SiteHeader