const css = String.raw;
const sheet = new CSSStyleSheet();

sheet.replaceSync(css`
  @layer components {
    @scope (copy-clipboard) {
      :scope {
        position: relative;
      }

      textarea,
      input[type="text"] {
        anchor-name: --textarea;
      }

      button {
        display: block grid;
        inset-block-end: calc(anchor(end) + var(--length-xs));
        inset-inline-end: calc(anchor(end) + var(--length-xs));
        min-inline-size: 7em;
        place-items: center;
        position: absolute;
        position-anchor: --textarea;
        transition: opacity var(--duration) var(--timing-function);

        @media (hover: hover) {
          opacity: 0;

          :scope:is(:hover, :focus-within) &,
          &:has(span:not(:first-of-type, [aria-hidden="true"])) {
            opacity: 1;
          }
        }
      }

      span {
        align-items: center;
        display: block flex;
        gap: 0.25em;
        grid-area: 1 / 1;
        transition: opacity var(--duration) var(--timing-function);

        &[aria-hidden="true"] {
          opacity: 0;
        }

        &[aria-hidden="false"] {
          opacity: 1;
        }

        &:last-of-type[aria-hidden="true"] {
          position: absolute;
        }
      }

      p {
        block-size: 1px;
        clip-path: inset(50%);
        inline-size: 1px;
        overflow: hidden;
        position: absolute;
        white-space: nowrap;
      }

      svg {
        block-size: 1lh;
        inline-size: 1lh;
      }
    }
  }
`);

document.adoptedStyleSheets.push(sheet);

const FEEDBACK_DURATION = 2000;

class CopyClipboard extends HTMLElement {
  static observedAttributes = ["text"];

  #button;
  #textarea;
  #copySpan;
  #copiedSpan;
  #failedSpan;
  #status;
  #lastMessage;
  #feedbackTimeout;

  connectedCallback() {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => this.#init(), {
        once: true,
      });
    } else {
      this.#init();
    }
  }

  disconnectedCallback() {
    clearTimeout(this.#feedbackTimeout);
  }

  attributeChangedCallback() {
    if (this.#button) this.#reset();
  }

  #init() {
    if (!navigator.clipboard?.writeText) return;

    this.#textarea = this.querySelector("textarea, input[type='text']");
    if (!this.#textarea) return;

    this.#button = document.createElement("button");
    this.#button.type = "button";
    this.#button.innerHTML = `<span aria-hidden="false"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.16667 12.5H3.33333C2.89131 12.5 2.46738 12.3244 2.15482 12.0118C1.84226 11.6993 1.66667 11.2754 1.66667 10.8333V3.33332C1.66667 2.8913 1.84226 2.46737 2.15482 2.15481C2.46738 1.84225 2.89131 1.66666 3.33333 1.66666H10.8333C11.2754 1.66666 11.6993 1.84225 12.0118 2.15481C12.3244 2.46737 12.5 2.8913 12.5 3.33332V4.16666M9.16667 7.49999H16.6667C17.5871 7.49999 18.3333 8.24618 18.3333 9.16666V16.6667C18.3333 17.5871 17.5871 18.3333 16.6667 18.3333H9.16667C8.24619 18.3333 7.5 17.5871 7.5 16.6667V9.16666C7.5 8.24618 8.24619 7.49999 9.16667 7.49999Z"/></svg>Copy</span><span aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>Copied</span><span aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>Copy failed</span>`;

    [this.#copySpan, this.#copiedSpan, this.#failedSpan] = this.#button.querySelectorAll("span");

    this.#status = document.createElement("p");
    this.#status.role = "status";

    this.#textarea.after(this.#button, this.#status);
    this.#button.addEventListener("click", () => this.#copy());
  }

  async #copy() {
    const text = this.getAttribute("text") ?? this.#textarea.value;
    let span = this.#copiedSpan;

    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      if (!(error instanceof DOMException)) throw error;
      span = this.#failedSpan;
    }

    this.#report(span);
  }

  #report(span) {
    clearTimeout(this.#feedbackTimeout);
    this.#show(this.#copySpan);
    // Force reflow so the opacity transition restarts on repeat clicks.
    void this.#button.offsetWidth;
    this.#show(span);
    this.#announce(span.textContent);
    this.#feedbackTimeout = setTimeout(() => this.#reset(), FEEDBACK_DURATION);
  }

  #reset() {
    clearTimeout(this.#feedbackTimeout);
    this.#show(this.#copySpan);
    this.#status.textContent = "";
  }

  #show(shown) {
    for (const span of [this.#copySpan, this.#copiedSpan, this.#failedSpan]) {
      span.ariaHidden = String(span !== shown);
    }
  }

  #announce(message) {
    this.#lastMessage = message === this.#lastMessage ? `${message}\u00A0` : message;
    this.#status.textContent = this.#lastMessage;
  }
}

customElements.define("copy-clipboard", CopyClipboard);
