"use client";

import { useLenis } from "lenis/react";
import { Play, X } from "lucide-react";
import { useRef } from "react";
import { Icon } from "./icons";

/**
 * "Watch Demo": a button beside a project's links that opens its demo video in
 * a native modal <dialog> (focus moves to the close button and is trapped;
 * Escape or the close button closes it, and focus returns to the button). The
 * video starts on open, with its own controls and sound, and pauses on close.
 * Nothing downloads until it is opened (`preload="none"`). Captions are part
 * of the video itself.
 */
export function DemoPlayer({ src, poster, title }: { src: string; poster: string; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const lenis = useLenis();

  const open = () => {
    dialog.current?.showModal();
    lenis?.stop();
    video.current?.play().catch(() => {});
  };
  const onClose = () => {
    video.current?.pause();
    lenis?.start();
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        className="btn-chip inline-flex min-h-11 items-center gap-2 border border-line-strong py-2 pr-6 pl-4 font-semibold"
      >
        <Icon icon={Play} />
        Watch Demo
        <span className="sr-only"> of {title}</span>
      </button>

      <dialog
        ref={dialog}
        aria-label={`${title} demo video`}
        className="video-dialog"
        onClose={onClose}
        // A click on the backdrop (the dialog itself, outside the frame) closes it.
        onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
      >
        <div className="hud-notch hud-notch-edge border border-line-strong bg-canvas p-3 sm:p-4">
          <div className="mb-3 flex items-center justify-between gap-4">
            <p className="hud-label text-sm text-ink-muted">{title} Demo</p>
            <button
              type="button"
              autoFocus
              onClick={() => dialog.current?.close()}
              aria-label="Close video"
              className="link-quiet grid size-11 place-items-center"
            >
              <Icon icon={X} />
            </button>
          </div>
          <video
            ref={video}
            controls
            playsInline
            preload="none"
            poster={poster}
            className="aspect-video w-full bg-surface"
            data-demo-video
          >
            <source src={src} type="video/mp4" />
          </video>
        </div>
      </dialog>
    </>
  );
}
