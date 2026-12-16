"use server"
import { randomBytes } from "crypto";
import { FREE_WORKSPACE_LIMIT, LimitError } from "@/lib/plan-limits";
import { checkUser } from "./check-user";
import { auth } from "@clerk/nextjs/server";
import { scopeWhere } from "@/lib/workspace-scope";
import { prisma } from "@/lib/prisma";
import { getEntitlements, getWorkspaceOwnerId, workspaceOwnerSelect } from "@/lib/billing";
import { revalidatePath } from "next/cache";
import { canAccessWorkspace } from "@/lib/workspace-acces";
import { WorkSpaceStatus } from "@/lib/generated/prisma/enums";

 
function revalidateWorkspaceList () {
    revalidatePath("/dashboard") ; 
    revalidatePath("/workspaces") ; 
}
export async function createWorkspace(
    name: string , 
    description?:string , 
):Promise < {workspace:{id:string}} | {limit:LimitError}> {
    const  user = await checkUser() ; 
    if (!user) throw new Error("Not signed in") ; 

    const trimmedName = name.trim() ; 
    if (!trimmedName) throw new Error("Workspace is required ") ; 


    const {orgId} = await auth() ; 
    const scope = scopeWhere (orgId , user.id); 

    const {unlimitedWorkspaces } = await getEntitlements(orgId?? user.clerkId) ; 
    if (!unlimitedWorkspaces &&  (await prisma.workspace.count({where:scope})) >= FREE_WORKSPACE_LIMIT){
        return {limit:"workspaces"} ; 
    }

    const top = await prisma.workspace.findFirst({
        where:{status:"PLANNING" , ...scope} , 
        orderBy: {position:"asc"} , 
        select:{position:true} , 
    
    }); 

    const workspace = await prisma.workspace.create({
        data:{
            name:trimmedName , 
            description:description?.trim() || null , 
            creatorId: user.id , 
            clerkOrgId:orgId ?? null , 
            position:top?top.position -1 : 0 , 
            doc:{create:{}} , 
            canvas:{create: {}}, 
        }
    })

    revalidateWorkspaceList() ; 
    return {workspace:{id:workspace.id}} ; 
}

export async function deleteWorkspace(workspaceId:string){
    const {userId , orgId , orgRole} = await auth() ; 
    if (!userId || !(await canAccessWorkspace(workspaceId)))
        throw new Error ("Workspace not found")


    const workspace = await prisma.workspace.findUniqueOrThrow({
        where : {id:workspaceId} , 

        select : workspaceOwnerSelect , 
    })

    const isCreator = workspace.creator.clerkId === userId

    const isOrgAdmin = orgRole === "org:admin" && workspace.clerkOrgId === orgId ; 


    if (!isCreator && !isOrgAdmin){
        throw new Error (
            "Only the creator or an org admin can delete this workspace ", 
        )
    }

    await prisma.workspace.delete({where :  {id:workspaceId}})
    revalidateWorkspaceList() ; 

}

export async function moveWorkspace(

    workspaceId : string , 
    status : WorkSpaceStatus, 
    position: number , 
){

    if (!Object.values(WorkSpaceStatus).includes(status) || !Number.isFinite(position)){
        throw new Error("Invalid move"); 
    } 

    if (!(await canAccessWorkspace(workspaceId))){
        throw new Error("Work space not found ")


    }

    await prisma.workspace.update({
        where: { id: workspaceId },
        data: { status, position },
    })

   // revalidateWorkspaceList()

}


export async function updateWorkspace (workspaceId : string  , name: string){

    if(!(await canAccessWorkspace(workspaceId)))
        throw new Error("Workspace not found") ; 


    const trimmedName = name.trim() ; 
    if (!trimmedName) throw new Error ("workspace name is required ")

    const workspace = await prisma.workspace.update({
        where:{id:workspaceId} , 
        data:{name:trimmedName}
    })   
    
    revalidateWorkspaceList() ; 
    revalidatePath(`/workspace/${workspaceId}`) ; 
    return workspace ;  
}

export async function setWorkspaceSharing(
    workspaceId: string,
    enabled: boolean,
): Promise<{ shareToken: string | null } | { limit: LimitError }> {
    if (!(await canAccessWorkspace(workspaceId))) {
        throw new Error("Workspace not found");
    }

    if (enabled) {
        const ownerId = await getWorkspaceOwnerId(workspaceId);
        if (!ownerId) throw new Error("Workspace not found");

        const { publicSharing } = await getEntitlements(ownerId);
        if (!publicSharing) {
            return { limit: "sharing" };
        }
    }

    const shareToken = enabled ? randomBytes(24).toString("base64url") : null;

    await prisma.workspace.update({
        where: { id: workspaceId },
        data: { shareToken },
    });

    revalidatePath(`/workspace/${workspaceId}`);
    return { shareToken };
}
