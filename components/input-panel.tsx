import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowRight,
  Clipboard,
  Upload,
  X,
  LoaderCircle,
} from "lucide-react";
import type { Job } from "@/lib/chess/types";

export function InputPanel({
  mode,
  run,
  reset,
  busy,
  compact,
  error,
  fail,
}: {
  mode: Job["mode"];
  run: (job: Job) => void;
  reset: () => void;
  busy: boolean;
  compact: boolean;
  error: string;
  fail: (error: string) => void;
}) {
  const [input, setInput] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const chooser = useRef<HTMLInputElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const decode = mode === "decode";
  const label = decode ? "Decode" : "Encode";
  const count = new TextEncoder().encode(input).length;

  function changeFiles(list: File[]) {
    reset();
    setFiles(list);
  }
  function addFiles(list: FileList | null) {
    if (!list?.length) return;
    if (input) {
      fail("Clear the pasted notation before adding files.");
      return;
    }
    changeFiles([...files, ...Array.from(list)]);
  }
  function swap(i: number, j: number) {
    const list = files.slice();
    [list[i], list[j]] = [list[j], list[i]];
    changeFiles(list);
  }
  async function submit() {
    if (!decode) return run({ mode: "encode", input });
    setLoading(true);
    try {
      const sources = files.length
        ? await Promise.all(files.map((file) => file.text()))
        : [input];
      run({ mode: "decode", input: sources });
    } catch {
      fail("Could not read the PGN file. Try another copy.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      className={compact ? "compact" : ""}
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <div
        className={`editor ${dragging ? "dragging" : ""}`}
        onDragOver={(e) => {
          if (decode) {
            e.preventDefault();
            setDragging(true);
          }
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node))
            setDragging(false);
        }}
        onDrop={(e) => {
          if (decode) {
            e.preventDefault();
            setDragging(false);
            addFiles(e.dataTransfer.files);
          }
        }}
      >
        {files.length ? (
          <ol className="file-list">
            {files.map((file, i) => (
              <li key={i} className="flex items-center">
                {files.length > 1 && (
                  <span className="meta font-mono mr-2">{i + 1}.</span>
                )}
                <span className="truncate mr-auto">{file.name}</span>
                {files.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label={`Move file ${i + 1} up`}
                      className="icon"
                      disabled={!i}
                      onClick={() => swap(i, i - 1)}
                    >
                      <ArrowUp size={15} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Move file ${i + 1} down`}
                      className="icon"
                      disabled={i === files.length - 1}
                      onClick={() => swap(i, i + 1)}
                    >
                      <ArrowDown size={15} />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  aria-label={`Remove file ${i + 1}`}
                  className="icon"
                  onClick={() => changeFiles(files.filter((_, j) => j !== i))}
                >
                  <X size={16} />
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <textarea
            ref={area}
            spellCheck={false}
            autoCapitalize="off"
            aria-label={decode ? "PGN" : "Message"}
            value={input}
            className={decode ? "font-mono text-sm" : ""}
            placeholder={
              decode ? "Paste PGN or drop files here…" : "Enter text to encode…"
            }
            onChange={(e) => {
              reset();
              setInput(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey))
                e.currentTarget.form?.requestSubmit();
            }}
          />
        )}
        <div className="editor-bottom flex items-center justify-between">
          {decode ? (
            <>
              <input
                hidden
                type="file"
                multiple
                accept=".pgn,.txt,application/x-chess-pgn"
                ref={chooser}
                onChange={(e) => {
                  addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                className="inline-action"
                onClick={() => chooser.current?.click()}
              >
                <Upload size={15} />
                {files.length ? "Add PGN" : "Upload PGN"}
              </button>
            </>
          ) : (
            <span className="meta">
              {count} {count === 1 ? "byte" : "bytes"}
            </span>
          )}
          {input || files.length ? (
            <button
              type="button"
              className="inline-action"
              onClick={() => {
                setInput("");
                changeFiles([]);
                area.current?.focus();
              }}
            >
              <X size={15} />
              Clear
            </button>
          ) : (
            <button
              type="button"
              className="inline-action"
              onClick={async () => {
                try {
                  const value = await navigator.clipboard.readText();
                  reset();
                  setInput(value);
                } catch {
                  fail("Paste directly into the field with ⌘V or Ctrl+V.");
                  area.current?.focus();
                }
              }}
            >
              <Clipboard size={15} />
              Paste
            </button>
          )}
        </div>
      </div>
      <button
        className="primary"
        disabled={loading || (!busy && !files.length && !input)}
        type={busy ? "button" : "submit"}
        onClick={(e) => {
          if (busy) {
            e.preventDefault();
            reset();
          }
        }}
      >
        {busy || loading ? (
          <>
            <LoaderCircle className="animate-spin" size={17} />
            {busy ? "Cancel" : "Reading files…"}
          </>
        ) : (
          <>
            {label}
            <ArrowRight size={17} />
          </>
        )}
      </button>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
