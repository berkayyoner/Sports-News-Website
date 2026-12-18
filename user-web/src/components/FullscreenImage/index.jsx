import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import useT from "../../i18n/useT";
import CloseIcon from "../Icons/CloseIcon";
import { pointerToOriginPercent } from "../../utils/zoomOrigin";
import "./FullscreenImage.css";

// Zoom factor for the fullscreen picture. The transform-origin follows the pointer.
const ZOOM_SCALE = 2.5;
const CENTER = { x: 50, y: 50 };

// Sets the transform-origin directly on the picture, so mouse and touch moves
// do not re-render the viewer on every event.
function applyOrigin(image, point) {
  if (image) {
    image.style.transformOrigin = `${point.x}% ${point.y}%`;
  }
}

// The frame is never transformed, so its rect is the picture's own box and
// the origin percentages are measured against that box.
function pointFromClient(frame, clientX, clientY) {
  if (!frame) {
    return CENTER;
  }
  return pointerToOriginPercent(clientX, clientY, frame.getBoundingClientRect());
}

/**
 * Fullscreen viewer for one gallery picture, opened from the lightbox.
 *
 * Rendered through a portal above the lightbox. Only the round X button and
 * Esc close it; Esc is handled in the capture phase and stops propagation so
 * the lightbox underneath is not closed too.
 *
 * Click or tap on the picture toggles a 2.5x zoom whose transform-origin
 * follows the pointer. While zoomed, a one-finger drag on touch screens moves
 * the origin, so the picture pans. Closing the viewer discards the zoom.
 */
function FullscreenImage({ src, alt, onClose }) {
  const t = useT();
  const [isZoomed, setIsZoomed] = useState(false);
  const zoomedRef = useRef(false);
  const frameRef = useRef(null);
  const imageRef = useRef(null);
  const closeButtonRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (closeButtonRef.current) {
      closeButtonRef.current.focus();
    }
    return () => {
      document.body.style.overflow = previousOverflow;
      if (previousFocus && typeof previousFocus.focus === "function") {
        previousFocus.focus();
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (event.key === "Tab") {
        // Only the X button and the picture are focusable here, so Tab
        // cycles between them and never reaches the lightbox behind.
        event.preventDefault();
        const order = [closeButtonRef.current, imageRef.current];
        const current = order.indexOf(document.activeElement);
        const step = event.shiftKey ? -1 : 1;
        const next = order[(current + step + order.length) % order.length];
        if (next) {
          next.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, []);

  // A native listener with passive: false, so preventDefault can stop the
  // page from scrolling while the picture is zoomed and being dragged.
  useEffect(() => {
    const image = imageRef.current;
    if (!image) {
      return undefined;
    }
    const handleTouchMove = (event) => {
      if (!zoomedRef.current) {
        return;
      }
      const touch = event.touches[0];
      if (!touch) {
        return;
      }
      event.preventDefault();
      applyOrigin(imageRef.current, pointFromClient(frameRef.current, touch.clientX, touch.clientY));
    };
    image.addEventListener("touchmove", handleTouchMove, { passive: false });
    return () => image.removeEventListener("touchmove", handleTouchMove);
  }, []);

  const setZoom = (value) => {
    zoomedRef.current = value;
    setIsZoomed(value);
  };

  const toggleZoom = (point) => {
    if (zoomedRef.current) {
      setZoom(false);
      return;
    }
    // The origin is set before the zoom starts, so the zoom grows from the
    // point the user picked.
    applyOrigin(imageRef.current, point);
    setZoom(true);
  };

  const handleImageClick = (event) => {
    toggleZoom(pointFromClient(frameRef.current, event.clientX, event.clientY));
  };

  const handleImageMouseMove = (event) => {
    if (!zoomedRef.current) {
      return;
    }
    applyOrigin(imageRef.current, pointFromClient(frameRef.current, event.clientX, event.clientY));
  };

  const handleImageKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggleZoom(CENTER);
    }
  };

  const viewer = (
    <div className="fullscreen-image" role="dialog" aria-modal="true" aria-label={alt || undefined}>
      <button
        ref={closeButtonRef}
        type="button"
        className="fullscreen-image-close"
        onClick={() => onClose()}
        aria-label={t("gallery.fullscreenClose")}
      >
        <CloseIcon className="fullscreen-image-close-icon" />
      </button>
      <div className="fullscreen-image-stage">
        <div className="fullscreen-image-frame" ref={frameRef}>
          <img
            ref={imageRef}
            src={src}
            alt={alt || ""}
            className={`fullscreen-image-picture${isZoomed ? " is-zoomed" : ""}`}
            style={{ transform: `scale(${isZoomed ? ZOOM_SCALE : 1})` }}
            role="button"
            tabIndex={0}
            aria-pressed={isZoomed}
            aria-label={alt || t("gallery.fullscreenOpen")}
            title={t("gallery.zoomHint")}
            draggable={false}
            onClick={handleImageClick}
            onMouseMove={handleImageMouseMove}
            onKeyDown={handleImageKeyDown}
          />
        </div>
      </div>
    </div>
  );

  return createPortal(viewer, document.body);
}

export default FullscreenImage;
