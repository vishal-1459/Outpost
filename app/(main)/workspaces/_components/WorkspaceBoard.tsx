"use client"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { WorkspaceCard, WorkspaceCardData } from '@/components/WorkspaceCard'
import React, { useState } from 'react' 
import { DragDropContext , 
  Draggable , 
  Droppable , 
  type DropResult , 
} from "@hello-pangea/dnd"
import { WORKSPACE_STATUSES } from '@/lib/workspace-status';
import { WorkSpaceStatus } from '@/lib/generated/prisma/enums';
import { MoreHorizontal } from "lucide-react"
import { useFetch } from "@/hooks/use-fetch"
import { deleteWorkspace, moveWorkspace } from "@/actions/workspace"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  } from "@/components/ui/alert-dialog"
import { toast } from "sonner"


type BoardWorkspace = WorkspaceCardData & {position : number} ; 

function columnItems(workspaces: BoardWorkspace[] , status : WorkSpaceStatus){
  return workspaces.filter ((w) => w.status === status).sort((a,b) => a.position - b.position) ; 
}

  

function positionBetween(before?: BoardWorkspace , after?: BoardWorkspace)
    {
        if(before && after) return (before.position + after.position) / 2 ;
        if(before) return before.position + 1 ; 
        if(after) return after.position - 1 ; 
        return 0 ; 
    }

const WorkspaceBoard = ({workspaces } : {workspaces : BoardWorkspace[]}) => {
  const [items , setItems] = useState(workspaces) ;
  
  const [prevWorkspace , setPrevWorkspaces] = useState(workspaces) ; 

  if ( workspaces !== prevWorkspace) {
    setPrevWorkspaces(workspaces) ; 
    setItems(workspaces) ; 
  }

  const [selected , setSelected ]= useState < BoardWorkspace | null>(null) ; 

  const [deleteOpen , setDeleteOpen] = useState(false) ; 

  const {fn:deleteWorkspaceFn , loading:isDeleting} = 
       useFetch(deleteWorkspace)


  const handleDragEnd = async ({
     draggableId , 
     source , 
     destination , 

  }: DropResult ) => {

    if (!destination) return ; 
    if(
      destination.droppableId === source.droppableId && 
      destination.index === source.index 
    ) return ; 

    const status = destination.droppableId as WorkSpaceStatus ; 
    const target = columnItems(items,status).filter (
      (w) => w.id !== draggableId, 
    )

    const position = positionBetween(
      target[destination.index-1] , 
      target[destination.index] , 
    )
    const previous = items ; 
    setItems (
      items.map((w) => (w.id === draggableId ? {...w , status, position}:w))
    )
    try {
      await moveWorkspace(draggableId , status, position)
      
    } catch  {
      setItems(previous) ;
      toast.error("Could not move the workspace")
    }
  }


  const conformDelete = (workspaces: BoardWorkspace) =>{
    setSelected(workspaces) ; 
    setDeleteOpen(true) ; 
  } 


  const handleDelete = async(e:React.MouseEvent) => {
    e.preventDefault() ; 
    if(!selected) return ; 
    await deleteWorkspaceFn(selected.id) ; 
    setDeleteOpen(false) ; 
  }

  return (
   <DragDropContext onDragEnd={handleDragEnd}>


    <div className=' grid gap-4 md:grid-cols-2 xl:grid-cols-4'>
     {WORKSPACE_STATUSES.map((column) => {
      const columnWorkspaces = columnItems(items, column.status); 
      return <div 
       key={column.status}
       className='flex flex-col rounded-lg bg-white/3'
      >
        <div className='flex items.center gap-2 px-3 pt-3 pb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase'>

        {column.title}
        <span className='font-normal'>{columnWorkspaces.length}</span>

        </div>

        <Droppable droppableId= {column.status} >
          {
            ( provided , snapshot) => (
              <div 
               ref = {provided.innerRef} 
                {...provided.droppableProps}
                className= {` flex min-h-40 flex-col gap-1.5 rounded-b-lg p-2 transition-colors 
                  $ {
                  
                  snapshot.isDraggingOver ? "bg-primary/5" : ""
                  }`} 
              >
               {columnWorkspaces.map((workspaces , index) => ( 
                <Draggable
                key={workspaces.id}
                draggableId={workspaces.id}
                index={index}
                >
                  {(provided,snapshot) => (
                    <div ref= {provided.innerRef}
                     {...provided.draggableProps} 
                     {...provided.dragHandleProps} >
                      <WorkspaceCard 
                      workspace={workspaces}
                      highlighted = {snapshot.isDragging}
                      actions = {
                        <DropdownMenu>
                              <DropdownMenuTrigger asChild  >
                               <Button 
                               variant="ghost"
                               size="icon"
                               aria-label="Workspace options"
                               className="absolute , top-2 right-2 size-7 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100"
                               >

                                <MoreHorizontal className="size-4" />
                               </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent>
                                <DropdownMenuGroup>
                               
                                  <DropdownMenuItem>Edit</DropdownMenuItem>
                                
                               
                              
                                  <DropdownMenuItem
                                  variant="destructive"
                                  onSelect={() => {
                                    conformDelete(workspaces)
                                  }}
                                  
                                  >Delete</DropdownMenuItem>
                                 
                                </DropdownMenuGroup>
                              </DropdownMenuContent>
                            </DropdownMenu>
                     
                    }

                    
                      ></WorkspaceCard>
                    </div>
                  )}

                </Draggable>
               ))}
              </div>
            )
          }
 
        </Droppable>
         
         </div>
     })}
      
    </div>

              <AlertDialog open= {deleteOpen} onOpenChange={setDeleteOpen}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete &ldquo; {selected?.name}&rdquo;?</AlertDialogTitle>
                  <AlertDialogDescription>
                   This permanently deletes the workspace , including its doc and canvas . I cannot be undone. 
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction 
                  variant="destructive"
                  onClick={handleDelete}
                  disabled = {!!isDeleting}
                  
                  >{isDeleting ? "Deleting..." :"Delete"} </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
   </DragDropContext>
  )
}

export default WorkspaceBoard