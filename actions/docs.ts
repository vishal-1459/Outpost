"use server"

import { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { canAccessWorkspace } from "@/lib/workspace-acces"
import * as Y from "yjs"

export async function saveDocContent(
    workspaceId : string , 
    content : Prisma.InputJsonValue , 
    yjsState: string ,

){
    if(!(await canAccessWorkspace(workspaceId)))
        throw new Error("Workspace not found") ; 
    const incoming = Buffer.from(yjsState, "base64" ) ; 

    await prisma.$transaction(async (tx) => {

        const [row] = await  tx.$queryRaw<{yjsState : Uint8Array}[]> `
        SELECT "yjsState" From "Doc" WHERE "workspaceId" = ${workspaceId} FOR UPDATE `


        const merged = row?.yjsState ? Y.mergeUpdates([row.yjsState , incoming]) : incoming


        await tx.doc.update({
            where : {workspaceId} , 
            data : {yjsState:Uint8Array.from(merged), content} , 
        })

    })



    await prisma.doc.update({
        where:{workspaceId} , 
        data:{content} , 
    })
}