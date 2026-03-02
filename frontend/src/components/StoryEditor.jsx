import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import Highlight from "@tiptap/extension-highlight";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import { useEffect, useCallback, useRef, useState } from "react";
import api from "../utils/api";
import {
  FaBold,
  FaItalic,
  FaUnderline,
  FaStrikethrough,
  FaHeading,
  FaListUl,
  FaListOl,
  FaQuoteRight,
  FaAlignLeft,
  FaAlignCenter,
  FaAlignRight,
  FaAlignJustify,
  FaUndo,
  FaRedo,
  FaCode,
  FaHighlighter,
  FaLink,
  FaUnlink,
  FaImage,
  FaMinus,
  FaEraser,
  FaParagraph,
  FaSubscript,
  FaSuperscript,
  FaUpload,
  FaSpinner,
} from "react-icons/fa";
import { LuHeading1, LuHeading2, LuHeading3 } from "react-icons/lu";
import "./StoryEditor.css";

const MenuBar = ({ editor }) => {
  const [showImageMenu, setShowImageMenu] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const imageMenuRef = useRef(null);
  const imageInputRef = useRef(null);

  if (!editor) return null;

  const addLink = useCallback(() => {
    const previousUrl = editor.getAttributes("link").href;
    const url = window.prompt("Enter URL:", previousUrl || "https://");
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }, [editor]);

  const addImageByUrl = useCallback(() => {
    const url = window.prompt("Enter image URL:");
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
    setShowImageMenu(false);
  }, [editor]);

  const addImageByUpload = useCallback(
    async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      if (!file.type.startsWith("image/")) {
        alert("Please select an image file");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert("Image size should be less than 5MB");
        return;
      }

      try {
        setImageUploading(true);
        const formData = new FormData();
        formData.append("image", file);

        const response = await api.post("/upload/image", formData);

        editor.chain().focus().setImage({ src: response.data.url }).run();
      } catch (error) {
        console.error("Upload error:", error);
        alert(error.response?.data?.message || "Failed to upload image");
      } finally {
        setImageUploading(false);
        setShowImageMenu(false);
        if (imageInputRef.current) imageInputRef.current.value = "";
      }
    },
    [editor],
  );

  return (
    <div className="editor-toolbar">
      {/* History */}
      <div className="toolbar-group">
        <button
          type="button"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          className="toolbar-btn"
          title="Undo (Ctrl+Z)"
        >
          <FaUndo />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          className="toolbar-btn"
          title="Redo (Ctrl+Y)"
        >
          <FaRedo />
        </button>
      </div>

      <div className="toolbar-divider" />

      {/* Text Style */}
      <div className="toolbar-group">
        <button
          type="button"
          onClick={() => editor.chain().focus().setParagraph().run()}
          className={`toolbar-btn ${editor.isActive("paragraph") ? "active" : ""}`}
          title="Paragraph"
        >
          <FaParagraph />
        </button>
        <button
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 1 }).run()
          }
          className={`toolbar-btn ${editor.isActive("heading", { level: 1 }) ? "active" : ""}`}
          title="Heading 1"
        >
          <LuHeading1 />
        </button>
        <button
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          className={`toolbar-btn ${editor.isActive("heading", { level: 2 }) ? "active" : ""}`}
          title="Heading 2"
        >
          <LuHeading2 />
        </button>
        <button
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
          className={`toolbar-btn ${editor.isActive("heading", { level: 3 }) ? "active" : ""}`}
          title="Heading 3"
        >
          <LuHeading3 />
        </button>
      </div>

      <div className="toolbar-divider" />

      {/* Text Formatting */}
      <div className="toolbar-group">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`toolbar-btn ${editor.isActive("bold") ? "active" : ""}`}
          title="Bold (Ctrl+B)"
        >
          <FaBold />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`toolbar-btn ${editor.isActive("italic") ? "active" : ""}`}
          title="Italic (Ctrl+I)"
        >
          <FaItalic />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={`toolbar-btn ${editor.isActive("underline") ? "active" : ""}`}
          title="Underline (Ctrl+U)"
        >
          <FaUnderline />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          className={`toolbar-btn ${editor.isActive("strike") ? "active" : ""}`}
          title="Strikethrough"
        >
          <FaStrikethrough />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHighlight().run()}
          className={`toolbar-btn ${editor.isActive("highlight") ? "active" : ""}`}
          title="Highlight"
        >
          <FaHighlighter />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleCode().run()}
          className={`toolbar-btn ${editor.isActive("code") ? "active" : ""}`}
          title="Inline Code"
        >
          <FaCode />
        </button>
      </div>

      <div className="toolbar-divider" />

      {/* Text Color */}
      <div className="toolbar-group">
        <label className="toolbar-color" title="Text Color">
          <span
            className="color-indicator"
            style={{
              background: editor.getAttributes("textStyle").color || "#1a1a1a",
            }}
          />
          <input
            type="color"
            onChange={(e) =>
              editor.chain().focus().setColor(e.target.value).run()
            }
            value={editor.getAttributes("textStyle").color || "#1a1a1a"}
          />
          A
        </label>
        <button
          type="button"
          onClick={() => editor.chain().focus().unsetColor().run()}
          className="toolbar-btn"
          title="Reset Color"
        >
          <FaEraser />
        </button>
      </div>

      <div className="toolbar-divider" />

      {/* Alignment */}
      <div className="toolbar-group">
        <button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign("left").run()}
          className={`toolbar-btn ${editor.isActive({ textAlign: "left" }) ? "active" : ""}`}
          title="Align Left"
        >
          <FaAlignLeft />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign("center").run()}
          className={`toolbar-btn ${editor.isActive({ textAlign: "center" }) ? "active" : ""}`}
          title="Align Center"
        >
          <FaAlignCenter />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign("right").run()}
          className={`toolbar-btn ${editor.isActive({ textAlign: "right" }) ? "active" : ""}`}
          title="Align Right"
        >
          <FaAlignRight />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign("justify").run()}
          className={`toolbar-btn ${editor.isActive({ textAlign: "justify" }) ? "active" : ""}`}
          title="Justify"
        >
          <FaAlignJustify />
        </button>
      </div>

      <div className="toolbar-divider" />

      {/* Lists & Blocks */}
      <div className="toolbar-group">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`toolbar-btn ${editor.isActive("bulletList") ? "active" : ""}`}
          title="Bullet List"
        >
          <FaListUl />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`toolbar-btn ${editor.isActive("orderedList") ? "active" : ""}`}
          title="Ordered List"
        >
          <FaListOl />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={`toolbar-btn ${editor.isActive("blockquote") ? "active" : ""}`}
          title="Block Quote"
        >
          <FaQuoteRight />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          className={`toolbar-btn ${editor.isActive("codeBlock") ? "active" : ""}`}
          title="Code Block"
        >
          {"</>"}
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          className="toolbar-btn"
          title="Horizontal Rule"
        >
          <FaMinus />
        </button>
      </div>

      <div className="toolbar-divider" />

      {/* Links & Media */}
      <div className="toolbar-group">
        <button
          type="button"
          onClick={addLink}
          className={`toolbar-btn ${editor.isActive("link") ? "active" : ""}`}
          title="Add Link"
        >
          <FaLink />
        </button>
        {editor.isActive("link") && (
          <button
            type="button"
            onClick={() => editor.chain().focus().unsetLink().run()}
            className="toolbar-btn"
            title="Remove Link"
          >
            <FaUnlink />
          </button>
        )}
        <div className="toolbar-image-wrapper" ref={imageMenuRef}>
          <button
            type="button"
            onClick={() => setShowImageMenu(!showImageMenu)}
            className={`toolbar-btn ${imageUploading ? "uploading" : ""}`}
            title="Insert Image"
            disabled={imageUploading}
          >
            {imageUploading ? <FaSpinner className="spin" /> : <FaImage />}
          </button>
          {showImageMenu && (
            <div className="toolbar-image-dropdown">
              <label className="toolbar-dropdown-item">
                <FaUpload />
                <span>Upload Image</span>
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  onChange={addImageByUpload}
                  style={{ display: "none" }}
                />
              </label>
              <button
                type="button"
                className="toolbar-dropdown-item"
                onClick={addImageByUrl}
              >
                <FaLink />
                <span>Paste URL</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Word Count */}
      <div className="toolbar-stats">
        <span className="word-count">
          {editor.storage.characterCount?.words?.() ??
            editor
              .getText()
              .split(/\s+/)
              .filter((w) => w.length > 0).length}{" "}
          words
        </span>
        <span className="char-count-toolbar">
          {editor.getText().length} chars
        </span>
      </div>
    </div>
  );
};

const StoryEditor = ({ content, onChange, placeholder }) => {
  const isInternalChange = useRef(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Placeholder.configure({
        placeholder: placeholder || "Start writing your story...",
      }),
      Highlight.configure({
        multicolor: false,
      }),
      TextStyle,
      Color,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "editor-link",
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: "editor-image",
        },
      }),
    ],
    content: content || "",
    onUpdate: ({ editor }) => {
      isInternalChange.current = true;
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: "story-editor-content",
        spellcheck: "true",
      },
    },
  });

  // Sync content from parent (e.g., when loading existing story)
  useEffect(() => {
    if (editor && content !== undefined && !isInternalChange.current) {
      const currentContent = editor.getHTML();
      if (content !== currentContent) {
        editor.commands.setContent(content || "", false);
      }
    }
    isInternalChange.current = false;
  }, [content, editor]);

  return (
    <div className="story-editor-wrapper">
      <MenuBar editor={editor} />
      <div className="editor-body">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
};

export default StoryEditor;
