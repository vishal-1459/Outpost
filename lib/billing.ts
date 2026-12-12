import { clerkClient } from "@clerk/nextjs/server";
import { prisma } from "./prisma";
import { FREE_MONTHLY_PROMPTS } from "./plan-limits";

const PROMPT_FEATURES = [
  { feature: "agent_prompts_1000", perMember: 1000 },
  { feature: "agent_prompts_500", perMember: 500 },
];

export const workspaceOwnerSelect = {
  clerkOrgId: true,
  creator: { select: { clerkId: true } },
} as const;

export function workspaceOwnerId(workspace: {
  clerkOrgId: string | null;
  creator: { clerkId: string };
}) {
  return workspace.clerkOrgId ?? workspace.creator.clerkId;
}

export async function getWorkspaceOwnerId(workspaceId: string) {
  const workspace = await prisma.workspace.findUnique({
    where: { id: workspaceId },
    select: workspaceOwnerSelect,
  });

  if (!workspace) return null;

  return workspaceOwnerId(workspace);
}


export async function  getEntitlements(ownerId:string){
    const clerk = await clerkClient() ; 
    const isOrg = ownerId.startsWith("org_") ; 
    const features = new Set<string>() ; 


    try {
        const subscription = isOrg ?await clerk.billing.getOrganizationBillingSubscription(ownerId): await clerk.billing.getUserBillingSubscription(ownerId) ; 

        for(const items of subscription.subscriptionItems){
            if(items.status === "active" || items.status === "past_due"){
                items.plan?.features.forEach((feature) => features.add(feature.slug));
            }

        }

        
    } catch  {
        
    }

    const paid = PROMPT_FEATURES.find(({feature}) => features.has(feature))
    let promptLimit = FREE_MONTHLY_PROMPTS ; 
    if (paid){
        const members = isOrg ?((await clerk.organizations.getOrganization({organizationId:ownerId, includeMembersCount:true}))
        .membersCount ?? 1)
        :1;

        promptLimit = paid.perMember*members; 
    }

    return {
        isPaid : !!paid , 
        promptLimit , 
        unlimitedWorkspaces : features.has("unlimited_workspaces") , 
        publicSharing : features.has("public_sharing") , 
        pdfExports: features.has("pdf_exports") , 
    }; 
}