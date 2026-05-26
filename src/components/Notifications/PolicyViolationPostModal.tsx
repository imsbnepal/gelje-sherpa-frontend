// import React, { useState, useEffect } from "react";
// import { createPortal } from "react-dom";
// import { useQuery } from "@tanstack/react-query";
// import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
// import { Badge } from "@/components/ui/badge";
// import {
//   AlertTriangle,
//   ShieldAlert,
//   Heart,
//   MessageCircle,
//   Calendar,
//   Mail,
//   Loader2,
//   ImageIcon,
//   X,
//   ChevronDown,
//   ChevronUp,
//   Play,
// } from "lucide-react";

// // ── Text helpers ──────────────────────────────────────────────────────────────
// const CHAR_LIMIT = 220;
// const isLong = (text: string) => text.length > CHAR_LIMIT;

// // ── Filter word highlighter ───────────────────────────────────────────────────
// function HighlightedText({
//   text,
//   filterWords,
//   expanded,
// }: {
//   text: string;
//   filterWords: string[];
//   expanded: boolean;
// }) {
//   const displayText =
//     expanded || !isLong(text) ? text : text.slice(0, CHAR_LIMIT) + "…";

//   if (filterWords.length === 0) return <>{displayText}</>;

//   const escaped = filterWords.map((w) =>
//     w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
//   );
//   const regex = new RegExp(`(${escaped.join("|")})`, "gi");
//   const parts = displayText.split(regex);

//   return (
//     <>
//       {parts.map((part, i) =>
//         regex.test(part) ? (
//           <mark
//             key={i}
//             className="bg-red-200 text-red-800 rounded px-0.5 font-semibold"
//           >
//             {part}
//           </mark>
//         ) : (
//           <span key={i}>{part}</span>
//         )
//       )}
//     </>
//   );
// }

// // ── Custom Modal wrapper (no outside-click close) ─────────────────────────────
// interface CustomModalProps {
//   open: boolean;
//   onClose: () => void;
//   children: React.ReactNode;
//   maxWidth?: string;
//   dark?: boolean;
// }

// function CustomModal({
//   open,
//   onClose,
//   children,
//   maxWidth = "max-w-lg",
//   dark = false,
// }: CustomModalProps) {
//   // Lock body scroll while open
//   useEffect(() => {
//     if (open) {
//       document.body.style.overflow = "hidden";
//     } else {
//       document.body.style.overflow = "";
//     }
//     return () => {
//       document.body.style.overflow = "";
//     };
//   }, [open]);

//   if (!open) return null;

//   return createPortal(
//     <div
//       className="fixed inset-0 z-[9999] flex items-center justify-center"
//       aria-modal="true"
//       role="dialog"
//     >
//       {/* Backdrop — clicking it does NOTHING */}
//       <div className={`absolute inset-0 ${dark ? "bg-black/90" : "bg-black/50"}`} />

//       {/* Panel */}
//       <div
//         className={`relative z-10 w-full ${maxWidth} mx-4 ${dark ? "bg-black" : "bg-white"
//           } rounded-lg shadow-2xl ${dark ? "" : "max-h-[90vh] overflow-y-auto"
//           } animate-in fade-in zoom-in-95 duration-200`}
//         onClick={(e) => e.stopPropagation()}
//       >
//         {children}
//       </div>
//     </div>,
//     document.body
//   );
// }

// // ── Media viewer ──────────────────────────────────────────────────────────────
// function MediaViewer({
//   src,
//   type,
//   onClose,
// }: {
//   src: string;
//   type: "IMAGE" | "VIDEO";
//   onClose: () => void;
// }) {
//   return (
//     <CustomModal open onClose={onClose} maxWidth="max-w-3xl" dark>
//       <button
//         onClick={onClose}
//         className="absolute top-3 right-3 z-50 p-1.5 bg-black/60 hover:bg-black/80 text-white rounded-full transition"
//         aria-label="Close media viewer"
//       >
//         <X className="h-5 w-5" />
//       </button>
//       <div className="p-2">
//         {type === "IMAGE" ? (
//           <img
//             src={src}
//             alt="Full size"
//             className="w-full max-h-[80vh] object-contain rounded"
//           />
//         ) : (
//           <video
//             src={src}
//             controls
//             autoPlay
//             className="w-full max-h-[80vh] rounded"
//           />
//         )}
//       </div>
//     </CustomModal>
//   );
// }

// // ── Main modal ────────────────────────────────────────────────────────────────
// interface PolicyViolationPostModalProps {
//   postId: string | null;
//   open: boolean;
//   onClose: () => void;
// }

// export const PolicyViolationPostModal: React.FC<
//   PolicyViolationPostModalProps
// > = ({ postId, open, onClose }) => {
//   const [textExpanded, setTextExpanded] = useState(false);
//   const [viewingMedia, setViewingMedia] = useState<{
//     src: string;
//     type: "IMAGE" | "VIDEO";
//   } | null>(null);

//   // Reset text expand when modal re-opens for a new post
//   useEffect(() => {
//     if (open) setTextExpanded(false);
//   }, [open, postId]);

//   const { data: post, isLoading, error } = useQuery({
//     queryKey: ["post", postId],
//     queryFn: () => getPostById(postId!),
//     enabled: open && !!postId,
//     staleTime: 30 * 1000,
//   });

//   const { data: filterWordRes } = useQuery({
//     queryKey: ["filterWords-highlight"],
//     queryFn: () => getFilterWords(null),
//     enabled: open,
//     staleTime: 60 * 1000,
//   });
//   const filterWords = (filterWordRes?.data ?? []).map((fw) => fw.filterWords);

//   const getInitials = (name: string) =>
//     name
//       .split(" ")
//       .map((w) => w[0])
//       .join("")
//       .toUpperCase()
//       .slice(0, 2);

//   const formatDate = (ts: number | string) =>
//     new Date(typeof ts === "number" ? ts : Number(ts)).toLocaleString("en-US", {
//       year: "numeric",
//       month: "short",
//       day: "numeric",
//       hour: "2-digit",
//       minute: "2-digit",
//     });

//   return (
//     <>
//       <CustomModal open={open} onClose={onClose}>
//         {/* Header */}
//         <div className="flex items-center justify-between p-5 border-b">
//           <div className="flex items-center gap-2 text-destructive font-semibold text-base">
//             <ShieldAlert className="h-5 w-5" />
//             Policy Violation — Flagged Post
//           </div>
//           <button
//             onClick={onClose}
//             className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition"
//             aria-label="Close"
//           >
//             <X className="h-5 w-5" />
//           </button>
//         </div>

//         <div className="p-5 space-y-4">
//           {/* Warning Banner */}
//           <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
//             <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
//             <div>
//               <p className="text-sm font-semibold text-red-700">
//                 Restricted content detected
//               </p>
//               <p className="text-xs text-red-600 mt-0.5">
//                 This post contains one or more filtered words and was flagged for
//                 review. Highlighted words are in the filter list.
//               </p>
//             </div>
//           </div>

//           {/* Loading / Error / Content */}
//           {isLoading ? (
//             <div className="flex flex-col items-center justify-center py-10 gap-2 text-muted-foreground">
//               <Loader2 className="h-6 w-6 animate-spin text-primary" />
//               <p className="text-sm">Loading post...</p>
//             </div>
//           ) : error ? (
//             <div className="flex flex-col items-center justify-center py-10 gap-2 text-destructive">
//               <AlertTriangle className="h-8 w-8" />
//               <p className="text-sm font-medium">Failed to load post</p>
//             </div>
//           ) : post ? (
//             <>
//               {/* Owner */}
//               <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
//                 <Avatar className="h-11 w-11">
//                   <AvatarImage
//                     src={post.owner.picture?.url || "/placeholder.svg"}
//                     alt={post.owner.name}
//                     onError={(e) => {
//                       e.currentTarget.src = "/placeholder.svg";
//                     }}
//                   />
//                   <AvatarFallback className="bg-primary/10 text-primary font-semibold">
//                     {getInitials(post.owner.name)}
//                   </AvatarFallback>
//                 </Avatar>
//                 <div className="flex-1 min-w-0">
//                   <div className="flex items-center gap-2 flex-wrap">
//                     <span className="font-semibold text-sm">{post.owner.name}</span>
//                     {post.owner.verified && (
//                       <Badge variant="secondary" className="text-xs px-1.5 py-0">
//                         Verified
//                       </Badge>
//                     )}
//                     <Badge
//                       variant={
//                         post.owner.status === "ACTIVE" ? "default" : "destructive"
//                       }
//                       className="text-xs px-1.5 py-0"
//                     >
//                       {post.owner.status}
//                     </Badge>
//                   </div>
//                   <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
//                     <Mail className="h-3 w-3" />
//                     <span>{post.owner.email}</span>
//                   </div>
//                 </div>
//                 <Badge variant="outline" className="text-xs shrink-0">
//                   {post.owner.role}
//                 </Badge>
//               </div>

//               {/* Post Text */}
//               <div className="p-4 bg-white border rounded-lg">
//                 <p className="text-sm leading-relaxed text-gray-800 whitespace-pre-wrap">
//                   <HighlightedText
//                     text={post.text}
//                     filterWords={filterWords}
//                     expanded={textExpanded}
//                   />
//                 </p>
//                 {isLong(post.text) && (
//                   <button
//                     onClick={() => setTextExpanded((v) => !v)}
//                     className="mt-2 flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
//                   >
//                     {textExpanded ? (
//                       <>
//                         <ChevronUp className="h-3.5 w-3.5" />
//                         See less
//                       </>
//                     ) : (
//                       <>
//                         <ChevronDown className="h-3.5 w-3.5" />
//                         See more
//                       </>
//                     )}
//                   </button>
//                 )}
//               </div>

//               {/* Media grid */}
//               {post.medias && post.medias.length > 0 ? (
//                 <div
//                   className={`grid gap-2 ${post.medias.length === 1 ? "grid-cols-1" : "grid-cols-2"
//                     }`}
//                 >
//                   {post.medias.map((media) => (
//                     <div
//                       key={media.id}
//                       className="relative cursor-pointer group rounded-lg overflow-hidden"
//                       onClick={() =>
//                         setViewingMedia({ src: media.url, type: media.type })
//                       }
//                     >
//                       <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center z-10">
//                         <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 rounded-full p-2">
//                           {media.type === "VIDEO" ? (
//                             <Play className="h-5 w-5 text-white" />
//                           ) : (
//                             <ImageIcon className="h-5 w-5 text-white" />
//                           )}
//                         </div>
//                       </div>
//                       {media.type === "IMAGE" ? (
//                         <img
//                           src={media.url}
//                           alt="Post media"
//                           className="w-full object-cover max-h-48 rounded-lg"
//                         />
//                       ) : (
//                         <video
//                           src={media.url}
//                           className="w-full max-h-48 rounded-lg object-cover"
//                           muted
//                         />
//                       )}
//                     </div>
//                   ))}
//                 </div>
//               ) : (
//                 <div className="flex items-center gap-2 text-xs text-muted-foreground">
//                   <ImageIcon className="h-3.5 w-3.5" />
//                   <span>No media attached</span>
//                 </div>
//               )}

//               {/* Stats */}
//               <div className="flex items-center gap-4 pt-1 border-t text-sm text-muted-foreground">
//                 <div className="flex items-center gap-1">
//                   <Heart className="h-4 w-4 text-rose-400" />
//                   <span>{post.likes} likes</span>
//                 </div>
//                 <div className="flex items-center gap-1">
//                   <MessageCircle className="h-4 w-4 text-blue-400" />
//                   <span>{post.comments} comments</span>
//                 </div>
//                 <div className="flex items-center gap-1 ml-auto">
//                   <Calendar className="h-3.5 w-3.5" />
//                   <span className="text-xs">{formatDate(post.createdAt)}</span>
//                 </div>
//               </div>

//               {/* Post ID */}
//               <div className="text-xs text-muted-foreground bg-gray-50 px-3 py-1.5 rounded font-mono">
//                 Post ID: {post.id}
//               </div>
//             </>
//           ) : null}
//         </div>
//       </CustomModal>

//       {/* Media viewer */}
//       {viewingMedia && (
//         <MediaViewer
//           src={viewingMedia.src}
//           type={viewingMedia.type}
//           onClose={() => setViewingMedia(null)}
//         />
//       )}
//     </>
//   );
// };
