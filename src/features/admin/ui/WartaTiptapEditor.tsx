"use client";

import {
  ArrowClockwise,
  ArrowCounterClockwise,
  ImageSquare,
  LinkSimple,
  ListBullets,
  ListNumbers,
  Quotes,
  TextB,
  TextHThree,
  TextHTwo,
  TextItalic,
  WarningCircle,
} from "@phosphor-icons/react";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { upload } from "@vercel/blob/client";
import { type ChangeEvent, useEffect, useId, useRef, useState } from "react";
import {
  buildBlobPathname,
  isAllowedImageMime,
  MAX_BLOB_UPLOAD_BYTES,
} from "@/features/admin/domain/blobConstants";
import { sanitizeHref } from "@/shared/lib/sanitizeWarta";

export interface WartaTiptapEditorProps {
  id?: string;
  label?: string;
  value: string;
  onChange: (payload: { html: string; json: Record<string, unknown> }) => void;
  error?: string;
  helperText?: string;
  disabled?: boolean;
}

export function WartaTiptapEditor({
  id,
  label = "Isi Artikel Warta",
  value,
  onChange,
  error,
  helperText,
  disabled = false,
}: WartaTiptapEditorProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const labelId = `${fieldId}-label`;
  const imageInputRef = useRef<HTMLInputElement>(null);
  const lastEmittedHtmlRef = useRef(value);

  const [activePanel, setActivePanel] = useState<"none" | "link" | "image">(
    "none",
  );
  const [linkUrl, setLinkUrl] = useState("");
  const [linkError, setLinkError] = useState<string | null>(null);
  const [imageAlt, setImageAlt] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    editable: !disabled,
    editorProps: {
      attributes: {
        id: fieldId,
        "aria-labelledby": labelId,
      },
    },
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: false,
        strike: false,
        code: false,
        codeBlock: false,
        underline: false,
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
        validate: (href) => Boolean(sanitizeHref(href)),
        HTMLAttributes: {
          rel: "noopener noreferrer",
        },
      }),
      Image.configure({
        inline: false,
        allowBase64: false,
        HTMLAttributes: {
          class: "my-4 max-w-full h-auto rounded-[8px] border border-border",
        },
      }),
    ],
    content: value || "<p></p>",
    onUpdate: ({ editor: currentEditor }) => {
      const html = currentEditor.getHTML();
      const json = currentEditor.getJSON() as Record<string, unknown>;
      lastEmittedHtmlRef.current = html;
      onChange({ html, json });
    },
  });

  useEffect(() => {
    if (!editor) {
      return;
    }
    editor.setEditable(!disabled);
  }, [editor, disabled]);

  useEffect(() => {
    if (!editor) {
      return;
    }
    if (value !== lastEmittedHtmlRef.current) {
      lastEmittedHtmlRef.current = value;
      editor.commands.setContent(value || "<p></p>", { emitUpdate: false });
    }
  }, [editor, value]);

  function openLinkPanel() {
    if (!editor) {
      return;
    }
    const existingHref = editor.getAttributes("link").href as
      | string
      | undefined;
    setLinkUrl(existingHref ?? "");
    setLinkError(null);
    setActivePanel((prev) => (prev === "link" ? "none" : "link"));
  }

  function applyLink() {
    if (!editor) {
      return;
    }
    const safeHref = sanitizeHref(linkUrl);
    if (!safeHref) {
      setLinkError(
        "URL tautan harus dimulai dengan https://, http://, atau path internal /...",
      );
      return;
    }

    const isExternal =
      safeHref.startsWith("http://") || safeHref.startsWith("https://");

    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({
        href: safeHref,
        ...(isExternal
          ? { target: "_blank", rel: "noopener noreferrer" }
          : { target: null, rel: null }),
      })
      .run();

    setLinkError(null);
    setActivePanel("none");
  }

  function removeLink() {
    if (!editor) {
      return;
    }
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    setLinkUrl("");
    setLinkError(null);
    setActivePanel("none");
  }

  async function handleInlineImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !editor) {
      return;
    }

    setImageError(null);

    if (file.size > MAX_BLOB_UPLOAD_BYTES) {
      setImageError("Ukuran gambar melebihi batas maksimal 8 MB.");
      return;
    }
    if (!isAllowedImageMime(file.type)) {
      setImageError("Format gambar harus JPG, PNG, WebP, atau AVIF.");
      return;
    }

    setUploadingImage(true);
    try {
      const pathname = buildBlobPathname(file.name, "image");
      const blob = await upload(pathname, file, {
        access: "public",
        handleUploadUrl: "/api/admin/upload",
        clientPayload: JSON.stringify({ kind: "image" }),
      });

      const resolvedAlt =
        imageAlt.trim() ||
        file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");

      editor
        .chain()
        .focus()
        .setImage({
          src: blob.url,
          alt: resolvedAlt,
        })
        .run();

      setImageAlt("");
      setActivePanel("none");
    } catch (uploadError) {
      setImageError(
        uploadError instanceof Error
          ? uploadError.message
          : "Gagal mengunggah gambar ke Vercel Blob.",
      );
    } finally {
      setUploadingImage(false);
    }
  }

  const toolbarBtn = (active: boolean) =>
    `inline-flex h-8 min-w-8 items-center justify-center rounded-[5px] px-2 text-xs font-medium transition-colors active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 ${
      active
        ? "bg-brand text-white"
        : "bg-surface text-ink-muted hover:bg-surface-subtle hover:text-ink border border-border"
    }`;

  return (
    <div className="space-y-2">
      <span id={labelId} className="block text-sm font-medium text-ink">
        {label}
      </span>

      <div className="overflow-hidden rounded-[8px] border border-border bg-surface">
        {/* Toolbar */}
        <div
          role="toolbar"
          aria-label="Pemformatan artikel warta"
          className="flex flex-wrap items-center gap-1.5 border-b border-border bg-surface-subtle p-2"
        >
          <button
            type="button"
            disabled={!editor || disabled}
            aria-label="Subjudul H2"
            title="Subjudul H2"
            aria-pressed={editor?.isActive("heading", { level: 2 }) ?? false}
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 2 }).run()
            }
            className={toolbarBtn(
              editor?.isActive("heading", { level: 2 }) ?? false,
            )}
          >
            <TextHTwo size={16} weight="regular" aria-hidden="true" />
          </button>

          <button
            type="button"
            disabled={!editor || disabled}
            aria-label="Subjudul H3"
            title="Subjudul H3"
            aria-pressed={editor?.isActive("heading", { level: 3 }) ?? false}
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 3 }).run()
            }
            className={toolbarBtn(
              editor?.isActive("heading", { level: 3 }) ?? false,
            )}
          >
            <TextHThree size={16} weight="regular" aria-hidden="true" />
          </button>

          <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-border" />

          <button
            type="button"
            disabled={!editor || disabled}
            aria-label="Tebal"
            title="Tebal"
            aria-pressed={editor?.isActive("bold") ?? false}
            onClick={() => editor?.chain().focus().toggleBold().run()}
            className={toolbarBtn(editor?.isActive("bold") ?? false)}
          >
            <TextB size={16} weight="regular" aria-hidden="true" />
          </button>

          <button
            type="button"
            disabled={!editor || disabled}
            aria-label="Miring"
            title="Miring"
            aria-pressed={editor?.isActive("italic") ?? false}
            onClick={() => editor?.chain().focus().toggleItalic().run()}
            className={toolbarBtn(editor?.isActive("italic") ?? false)}
          >
            <TextItalic size={16} weight="regular" aria-hidden="true" />
          </button>

          <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-border" />

          <button
            type="button"
            disabled={!editor || disabled}
            aria-label="Daftar poin"
            title="Daftar poin"
            aria-pressed={editor?.isActive("bulletList") ?? false}
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
            className={toolbarBtn(editor?.isActive("bulletList") ?? false)}
          >
            <ListBullets size={16} weight="regular" aria-hidden="true" />
          </button>

          <button
            type="button"
            disabled={!editor || disabled}
            aria-label="Daftar bernomor"
            title="Daftar bernomor"
            aria-pressed={editor?.isActive("orderedList") ?? false}
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
            className={toolbarBtn(editor?.isActive("orderedList") ?? false)}
          >
            <ListNumbers size={16} weight="regular" aria-hidden="true" />
          </button>

          <button
            type="button"
            disabled={!editor || disabled}
            aria-label="Kutipan"
            title="Kutipan"
            aria-pressed={editor?.isActive("blockquote") ?? false}
            onClick={() => editor?.chain().focus().toggleBlockquote().run()}
            className={toolbarBtn(editor?.isActive("blockquote") ?? false)}
          >
            <Quotes size={16} weight="regular" aria-hidden="true" />
          </button>

          <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-border" />

          <button
            type="button"
            disabled={!editor || disabled}
            aria-label="Sisipkan atau ubah tautan"
            title="Tautan"
            aria-pressed={
              activePanel === "link" || (editor?.isActive("link") ?? false)
            }
            onClick={openLinkPanel}
            className={toolbarBtn(
              activePanel === "link" || (editor?.isActive("link") ?? false),
            )}
          >
            <LinkSimple size={16} weight="regular" aria-hidden="true" />
          </button>

          <button
            type="button"
            disabled={!editor || disabled}
            aria-label="Sisipkan gambar dari Vercel Blob"
            title="Sisipkan gambar"
            aria-pressed={activePanel === "image"}
            onClick={() => {
              setImageError(null);
              setActivePanel((prev) => (prev === "image" ? "none" : "image"));
            }}
            className={toolbarBtn(activePanel === "image")}
          >
            <ImageSquare size={16} weight="regular" aria-hidden="true" />
          </button>

          <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-border" />

          <button
            type="button"
            disabled={!editor || disabled || !editor.can().undo()}
            aria-label="Urungkan"
            title="Urungkan"
            onClick={() => editor?.chain().focus().undo().run()}
            className={toolbarBtn(false)}
          >
            <ArrowCounterClockwise
              size={16}
              weight="regular"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            disabled={!editor || disabled || !editor.can().redo()}
            aria-label="Ulangi"
            title="Ulangi"
            onClick={() => editor?.chain().focus().redo().run()}
            className={toolbarBtn(false)}
          >
            <ArrowClockwise size={16} weight="regular" aria-hidden="true" />
          </button>
        </div>

        {/* Inline Link Panel */}
        {activePanel === "link" ? (
          <div className="border-b border-border bg-surface-subtle/60 p-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="flex flex-1 flex-col gap-1.5">
                <label
                  htmlFor={`${fieldId}-link-url`}
                  className="text-xs font-medium text-ink"
                >
                  Alamat Tautan (https://... atau /...)
                </label>
                <input
                  id={`${fieldId}-link-url`}
                  type="text"
                  value={linkUrl}
                  onChange={(event) => setLinkUrl(event.target.value)}
                  placeholder="https://almuflihin.sch.id atau /psb"
                  className="h-9 rounded-[6px] border border-border-strong bg-surface px-3 font-mono text-xs text-ink focus:border-brand focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={applyLink}
                  className="inline-flex h-9 items-center rounded-[6px] bg-brand px-3 text-xs font-medium text-white hover:bg-brand-hover active:scale-[0.98]"
                >
                  Terapkan
                </button>
                <button
                  type="button"
                  onClick={removeLink}
                  className="inline-flex h-9 items-center rounded-[6px] border border-border bg-surface px-3 text-xs font-medium text-ink-muted hover:text-ink active:scale-[0.98]"
                >
                  Hapus Tautan
                </button>
                <button
                  type="button"
                  onClick={() => setActivePanel("none")}
                  className="inline-flex h-9 items-center rounded-[6px] px-2.5 text-xs font-medium text-ink-muted hover:bg-surface active:scale-[0.98]"
                >
                  Batal
                </button>
              </div>
            </div>
            {linkError ? (
              <p role="alert" className="mt-2 text-xs text-status-error-fg">
                {linkError}
              </p>
            ) : null}
          </div>
        ) : null}

        {/* Inline Blob Image Panel */}
        {activePanel === "image" ? (
          <div className="border-b border-border bg-surface-subtle/60 p-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="flex flex-1 flex-col gap-1.5">
                <label
                  htmlFor={`${fieldId}-img-alt`}
                  className="text-xs font-medium text-ink"
                >
                  Teks Alternatif Gambar (Alt)
                </label>
                <input
                  id={`${fieldId}-img-alt`}
                  type="text"
                  value={imageAlt}
                  onChange={(event) => setImageAlt(event.target.value)}
                  placeholder="Keterangan singkat foto untuk aksesibilitas"
                  className="h-9 rounded-[6px] border border-border-strong bg-surface px-3 text-xs text-ink focus:border-brand focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  disabled={uploadingImage}
                  onChange={handleInlineImageUpload}
                  className="sr-only"
                />
                <button
                  type="button"
                  disabled={uploadingImage}
                  onClick={() => imageInputRef.current?.click()}
                  className="inline-flex h-9 items-center rounded-[6px] bg-brand px-3 text-xs font-medium text-white hover:bg-brand-hover active:scale-[0.98] disabled:opacity-50"
                >
                  {uploadingImage
                    ? "Mengunggah..."
                    : "Pilih & Unggah Foto (Maks. 8 MB)"}
                </button>
                <button
                  type="button"
                  onClick={() => setActivePanel("none")}
                  className="inline-flex h-9 items-center rounded-[6px] px-2.5 text-xs font-medium text-ink-muted hover:bg-surface active:scale-[0.98]"
                >
                  Batal
                </button>
              </div>
            </div>
            {imageError ? (
              <p role="alert" className="mt-2 text-xs text-status-error-fg">
                {imageError}
              </p>
            ) : null}
          </div>
        ) : null}

        {/* Editor Surface */}
        <div className="px-4 py-3 text-[15px] leading-relaxed text-ink [&_.ProseMirror]:min-h-[280px] [&_.ProseMirror]:outline-none [&_.ProseMirror_a]:text-brand [&_.ProseMirror_a]:underline [&_.ProseMirror_blockquote]:my-4 [&_.ProseMirror_blockquote]:border-l-2 [&_.ProseMirror_blockquote]:border-brand [&_.ProseMirror_blockquote]:bg-surface-subtle [&_.ProseMirror_blockquote]:px-4 [&_.ProseMirror_blockquote]:py-2.5 [&_.ProseMirror_blockquote]:italic [&_.ProseMirror_h2]:mt-6 [&_.ProseMirror_h2]:mb-2 [&_.ProseMirror_h2]:font-serif [&_.ProseMirror_h2]:text-2xl [&_.ProseMirror_h2]:font-medium [&_.ProseMirror_h2]:text-ink [&_.ProseMirror_h3]:mt-5 [&_.ProseMirror_h3]:mb-2 [&_.ProseMirror_h3]:font-serif [&_.ProseMirror_h3]:text-xl [&_.ProseMirror_h3]:font-medium [&_.ProseMirror_h3]:text-ink [&_.ProseMirror_ol]:my-3 [&_.ProseMirror_ol]:list-decimal [&_.ProseMirror_ol]:pl-6 [&_.ProseMirror_p]:my-2.5 [&_.ProseMirror_ul]:my-3 [&_.ProseMirror_ul]:list-disc [&_.ProseMirror_ul]:pl-6">
          <EditorContent editor={editor} />
        </div>
      </div>

      {helperText ? (
        <p className="text-xs leading-relaxed text-ink-subtle">{helperText}</p>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="flex items-center gap-1.5 text-xs text-status-error-fg"
        >
          <WarningCircle size={14} weight="regular" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
