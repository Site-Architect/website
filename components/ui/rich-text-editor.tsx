// "use client";

// import * as React from "react";
// import { useEditor, EditorContent } from "@tiptap/react";
// import StarterKit from "@tiptap/starter-kit";
// import Link from "@tiptap/extension-link";
// import Placeholder from "@tiptap/extension-placeholder";
// import {
//   Bold,
//   Italic,
//   Heading1,
//   Heading2,
//   Heading3,
//   List,
//   ListOrdered,
//   Link as LinkIcon,
//   RemoveFormatting,
// } from "lucide-react";

// import { Button } from "@/components/ui/button";
// import { cn } from "@/lib/utils";
// import { LinkDialog } from "@/components/ui/rich-text-editor/link-dialog";

// export interface RichTextEditorProps {
//   value: string;
//   onChange: (html: string) => void;
//   placeholder?: string;
//   className?: string;
//   disabled?: boolean;
// }

// export function RichTextEditor({
//   value,
//   onChange,
//   placeholder = "Start typing...",
//   className,
//   disabled = false,
// }: RichTextEditorProps) {
//   const [linkDialogOpen, setLinkDialogOpen] = React.useState(false);
//   const [linkInitialUrl, setLinkInitialUrl] = React.useState("");
//   const linkSelectionRef = React.useRef<{ from: number; to: number } | null>(
//     null
//   );

//   const editor = useEditor({
//     extensions: [
//       StarterKit.configure({
//         heading: {
//           levels: [1, 2, 3],
//         },
//       }),
//       Link.configure({
//         openOnClick: false,
//         HTMLAttributes: {
//           class: "text-primary underline",
//         },
//       }),
//       Placeholder.configure({
//         placeholder,
//       }),
//     ],
//     content: value,
//     immediatelyRender: false,
//     editable: !disabled,
//     onUpdate: ({ editor }) => {
//       onChange(editor.getHTML());
//     },
//     editorProps: {
//       attributes: {
//         class:
//           "min-h-32 p-3 prose prose-sm dark:prose-invert max-w-none focus:outline-none [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6",
//       },
//     },
//   });

//   React.useEffect(() => {
//     if (editor && value !== editor.getHTML()) {
//       editor.commands.setContent(value, { emitUpdate: false });
//     }
//   }, [value, editor]);

//   React.useEffect(() => {
//     if (editor) {
//       editor.setEditable(!disabled);
//     }
//   }, [editor, disabled]);

//   const setLink = React.useCallback(
//     (url: string) => {
//       if (!editor) return;
//       const sel = linkSelectionRef.current;
//       if (sel) {
//         editor.chain().focus().setTextSelection(sel).setLink({ href: url }).run();
//         linkSelectionRef.current = null;
//       } else {
//         editor.chain().focus().setLink({ href: url }).run();
//       }
//       setLinkDialogOpen(false);
//     },
//     [editor]
//   );

//   const openLinkDialog = React.useCallback(() => {
//     if (!editor) return;
//     const { from, to } = editor.state.selection;
//     linkSelectionRef.current = { from, to };
//     const attrs = editor.getAttributes("link");
//     setLinkInitialUrl(attrs?.href ?? "");
//     setLinkDialogOpen(true);
//   }, [editor]);

//   const unsetLink = React.useCallback(() => {
//     editor?.chain().focus().unsetLink().run();
//   }, [editor]);

//   if (!editor) {
//     return null;
//   }

//   return (
//     <div
//       className={cn(
//         "rounded-md border border-input bg-transparent shadow-xs transition-[color,box-shadow]",
//         "focus-within:border-ring focus-within:ring-ring/50 focus-within:ring-[3px]",
//         disabled && "cursor-not-allowed opacity-50",
//         className
//       )}
//     >
//       <div className="flex flex-wrap items-center gap-1 border-b border-input bg-muted/30 px-2 py-1.5">
//         <Button
//           type="button"
//           variant="ghost"
//           size="sm"
//           className="h-8 w-8 p-0"
//           onClick={() => editor.chain().focus().toggleBold().run()}
//           disabled={disabled}
//           aria-pressed={editor.isActive("bold")}
//         >
//           <Bold className="size-4" />
//           <span className="sr-only">Vet</span>
//         </Button>
//         <Button
//           type="button"
//           variant="ghost"
//           size="sm"
//           className="h-8 w-8 p-0"
//           onClick={() => editor.chain().focus().toggleItalic().run()}
//           disabled={disabled}
//           aria-pressed={editor.isActive("italic")}
//         >
//           <Italic className="size-4" />
//           <span className="sr-only">Cursief</span>
//         </Button>
//         <span className="mx-1 h-4 w-px bg-border" aria-hidden />
//         <Button
//           type="button"
//           variant="ghost"
//           size="sm"
//           className="h-8 w-8 p-0"
//           onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
//           disabled={disabled}
//           aria-pressed={editor.isActive("heading", { level: 1 })}
//         >
//           <Heading1 className="size-4" />
//           <span className="sr-only">Kop 1</span>
//         </Button>
//         <Button
//           type="button"
//           variant="ghost"
//           size="sm"
//           className="h-8 w-8 p-0"
//           onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
//           disabled={disabled}
//           aria-pressed={editor.isActive("heading", { level: 2 })}
//         >
//           <Heading2 className="size-4" />
//           <span className="sr-only">Kop 2</span>
//         </Button>
//         <Button
//           type="button"
//           variant="ghost"
//           size="sm"
//           className="h-8 w-8 p-0"
//           onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
//           disabled={disabled}
//           aria-pressed={editor.isActive("heading", { level: 3 })}
//         >
//           <Heading3 className="size-4" />
//           <span className="sr-only">Kop 3</span>
//         </Button>
//         <span className="mx-1 h-4 w-px bg-border" aria-hidden />
//         <Button
//           type="button"
//           variant="ghost"
//           size="sm"
//           className="h-8 w-8 p-0"
//           onClick={() => editor.chain().focus().toggleBulletList().run()}
//           disabled={disabled}
//           aria-pressed={editor.isActive("bulletList")}
//         >
//           <List className="size-4" />
//           <span className="sr-only">Opsomming</span>
//         </Button>
//         <Button
//           type="button"
//           variant="ghost"
//           size="sm"
//           className="h-8 w-8 p-0"
//           onClick={() => editor.chain().focus().toggleOrderedList().run()}
//           disabled={disabled}
//           aria-pressed={editor.isActive("orderedList")}
//         >
//           <ListOrdered className="size-4" />
//           <span className="sr-only">Genummerde lijst</span>
//         </Button>
//         <span className="mx-1 h-4 w-px bg-border" aria-hidden />
//         <Button
//           type="button"
//           variant="ghost"
//           size="sm"
//           className="h-8 w-8 p-0"
//           onClick={openLinkDialog}
//           disabled={disabled}
//           aria-pressed={editor.isActive("link")}
//         >
//           <LinkIcon className="size-4" />
//           <span className="sr-only">Link</span>
//         </Button>
//         <Button
//           type="button"
//           variant="ghost"
//           size="sm"
//           className="h-8 w-8 p-0"
//           onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()}
//           disabled={disabled}
//         >
//           <RemoveFormatting className="size-4" />
//           <span className="sr-only">Opmaak wissen</span>
//         </Button>
//       </div>
//       <EditorContent editor={editor} />
//       <LinkDialog
//         open={linkDialogOpen}
//         onOpenChange={setLinkDialogOpen}
//         onSubmit={setLink}
//         initialUrl={linkInitialUrl}
//       />
//     </div>
//   );
// }

export default function RichTextEditor() {
  return (
    <div>
      <h1>Rich Text Editor</h1>
    </div>
  );
}