"use client" ; 

import { PricingTable, useAuth } from '@clerk/nextjs';
import React, { createContext, ReactNode, useContext, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"



type UpgradeReason = {title : string ; description ?: string} ; 

const DEFAULT_REASON: UpgradeReason ={
    title: "Upgrade to a paid plan",
    description:"Get more agent prompts , unlimited workspace , share links and pdf exports "
}

const UpgradeDialogeContext = createContext<(reason?: UpgradeReason) => void> (() =>{} ); 


export const UpgradeDialogeProvider = ({children} : {children : ReactNode}) => 
    
    
    
    {


        const [reason , setreason] = useState<UpgradeReason|null>(null); 
        const {orgId} = useAuth(); 
        const close = () => setreason(null) ; 
  return (
    <UpgradeDialogeContext.Provider
    value={(next) => setreason(next ?? DEFAULT_REASON)}>
        {children}
        <Dialog
          open={reason !== null}
          onOpenChange={(open) => {
            if (!open) close();
          }}
        >
                
                    <DialogContent className='max-h-[90dvh] overflow-y-auto sm:max-w-5xl'>
                        <DialogHeader className='items-center text-center'>
                        <DialogTitle className='text-2xl'>{reason?.title}</DialogTitle>
                     {reason?.description&& (
                          <DialogDescription>
                                {reason.description}
                         </DialogDescription>
                             )}
                </DialogHeader>
                <PricingTable for={orgId?"organization":"user"} />
            </DialogContent>
        </Dialog>
    </UpgradeDialogeContext.Provider>
  )
}

export function useUpgradeDialog(){
    return useContext(UpgradeDialogeContext)
}