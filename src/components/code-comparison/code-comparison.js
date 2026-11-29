const css = String.raw;
const sheet = new CSSStyleSheet();

sheet.replaceSync(css`
  @layer components {
    @scope (code-comparison) {
      :scope {
        display: block grid;
        gap: 0;
        grid-template-rows: auto 1fr;
        position: relative;

        > div {
          grid-area: 2 / 1;
          inline-size: 0;
          margin-inline-start: var(--code-comparison-position, 70%);
          z-index: 2;
        }

        > button {
          align-items: center;
          cursor: col-resize;
          display: block flex;
          grid-area: 2 / 1;
          justify-content: center;
          margin-inline-start: calc(var(--code-comparison-position, 70%) - var(--length-l) / 2);
          place-self: center start;
          touch-action: none;
          z-index: 3;
        }
      }

      [slot="start"],
      [slot="end"] {
        display: block grid;
        grid-area: 1 / 1 / span 2;
        grid-template-rows: subgrid;
      }

      [slot="end"] {
        pointer-events: none;

        figcaption,
        pre {
          pointer-events: auto;
        }

        figcaption {
          justify-self: end;
        }

        pre {
          clip-path: inset(-100vb -100vi -100vb var(--code-comparison-position, 70%));
        }
      }
    }
  }
`);

document.adoptedStyleSheets.push(sheet);

const DRAG_EVENTS = ["pointermove", "pointerup", "pointercancel"];

class CodeComparison extends HTMLElement {
  #captions;
  #handle;
  #position = 70;

  connectedCallback() {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => this.#init(), {
        once: true,
      });
    } else {
      this.#init();
    }
  }

  handleEvent(event) {
    switch (event.type) {
      case "pointerdown":
        this.#onPointerDown(event);
        break;
      case "pointermove":
        this.#onPointerMove(event);
        break;
      case "pointerup":
      case "pointercancel":
        this.#onPointerUp();
        break;
      case "keydown":
        this.#onKeyDown(event);
        break;
    }
  }

  #init() {
    const start = this.querySelector('[slot="start"]');
    const end = this.querySelector('[slot="end"]');
    if (!start || !end) return;

    this.#captions = [start, end].map((slot) => slot.querySelector("figcaption")?.innerText.trim());

    const divider = document.createElement("div");

    this.#handle = document.createElement("button");
    this.#handle.type = "button";
    this.#handle.role = "separator";
    this.#handle.ariaLabel = "Comparison slider";
    this.#handle.ariaOrientation = "vertical";
    this.#handle.ariaValueMin = "0";
    this.#handle.ariaValueMax = "100";
    this.#handle.innerHTML =
      '<svg viewBox="0 0 10 14" fill="currentColor" aria-hidden="true"><circle cx="3" cy="3" r="1.25"/><circle cx="7" cy="3" r="1.25"/><circle cx="3" cy="7" r="1.25"/><circle cx="7" cy="7" r="1.25"/><circle cx="3" cy="11" r="1.25"/><circle cx="7" cy="11" r="1.25"/></svg>';

    end.before(divider, this.#handle);

    this.#handle.addEventListener("pointerdown", this);
    this.#handle.addEventListener("keydown", this);
    this.#setPosition(this.#position);
  }

  #onPointerDown(event) {
    event.preventDefault();
    this.#handle.setPointerCapture(event.pointerId);
    for (const type of DRAG_EVENTS) this.#handle.addEventListener(type, this);
  }

  #onPointerMove(event) {
    const { left, width } = this.getBoundingClientRect();
    this.#setPosition(Math.round(((event.clientX - left) / width) * 100));
  }

  #onPointerUp() {
    for (const type of DRAG_EVENTS) this.#handle.removeEventListener(type, this);
  }

  #onKeyDown(event) {
    const step = event.shiftKey ? 10 : 1;
    let target = this.#position;

    switch (event.key) {
      case "ArrowLeft":
        target -= step;
        break;
      case "ArrowRight":
        target += step;
        break;
      case "Home":
        target = 0;
        break;
      case "End":
        target = 100;
        break;
      default:
        return;
    }

    event.preventDefault();
    this.#setPosition(target);
  }

  #setPosition(percent) {
    this.#position = Math.max(0, Math.min(100, percent));
    this.style.setProperty("--code-comparison-position", `${this.#position}%`);
    this.#handle.ariaValueNow = String(this.#position);

    const [startCaption, endCaption] = this.#captions;
    if (startCaption && endCaption) {
      this.#handle.ariaValueText = `${startCaption} ${this.#position}%. ${endCaption} ${100 - this.#position}%.`;
    }
  }
}

customElements.define("code-comparison", CodeComparison);
