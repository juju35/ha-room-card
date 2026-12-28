// ── Overviews: the open room ─────────────────────────────────────────────────
// What both overviews share around their room tiles: a tap follows the room's `navigation_path` or unfolds its
// details in the `.panel` (filled by the subclass's `_fillPanel`, from `_roomGrid`), a click anywhere else folds it
// back and returns to the rooms needing a look. The subclass implements `_shownRooms()` (the tiles shown) and
// `_clearPanel()` (drops its detail cards); `_beforeFold()` (optional) runs first on an outside click.
import { rcOutside, rcUnzoom, watchOutside } from "./overviews.js";
import { rcNavigate } from "./helpers.js";

// The open room's details, kept in the grid under the row of its tile, start with a bar: its name, and the button that
// folds them (#215). Marked data-rc-own: a redraw of the tiles leaves them where they are.
export const RC_PANEL = `<div class="detail" data-rc-own hidden><div class="phead"><span></span><button type="button" class="fold"><ha-icon icon="mdi:chevron-up"></ha-icon></button></div><div class="panel" hidden></div></div>`;

export const rcRoomsPanel = (Base) =>
  class extends Base {
    constructor() {
      super();
      this._onOutside = (ev) => {
        if (!rcOutside(this, ev)) return;
        this._beforeFold?.();
        if (this._openArea) this._toggle(null);
        rcUnzoom(this);
      };
    }

    // A new config rebuilds the room details, which take part of it (language, exclude, thresholds…).
    setConfig(config) {
      this._panelArea = null;
      super.setConfig(config);
    }

    connectedCallback() {
      super.connectedCallback?.();
      this._outside ??= watchOutside(this, this._onOutside);
      this._outside.on();
    }

    disconnectedCallback() {
      super.disconnectedCallback?.();
      this._outside?.off();
      // Left (another dashboard view, a conditional card hidden): folded back as by a click elsewhere, so that the
      // card does not come back with a room open, zoomed or its popup open.
      this._beforeFold?.();
      if (this._openArea) this._toggle(null);
      rcUnzoom(this);
    }

    _tap(aid) {
      const x = this._shownRooms().find((r) => r.id === aid);
      if (x?.navigation_path) rcNavigate(this, x.navigation_path);
      else {
        const top = () => this.shadowRoot.querySelector(".room.sel")?.getBoundingClientRect?.().top;
        const tile = this._openArea && [...this.shadowRoot.querySelectorAll(".room")].find((el) => el.dataset.area === aid);
        const before = tile?.getBoundingClientRect().top;
        this._toggle(this._openArea === aid ? null : aid);
        if (!this._openArea) return;
        // Details folded higher up: Safari, which does not hold the page by itself, would carry the tile away.
        if (tile && !CSS.supports("overflow-anchor", "auto")) window.scrollBy(0, top() - before);
        this._reveal(aid);
      }
    }

    // The details of another room, folded above, may have carried the tile off the screen, or the tile may be at its
    // bottom: the page moves by what is missing, and not at all when the tile and the bar under it show.
    _reveal(aid) {
      if (typeof requestAnimationFrame !== "function") return;
      requestAnimationFrame(() => {
        if (this._openArea !== aid) return;
        this.shadowRoot.querySelector(".room.sel")?.scrollIntoView?.({ block: "nearest" });
        this.shadowRoot.querySelector(".phead")?.scrollIntoView?.({ block: "nearest" });
      });
    }

    // Under the row of the open room's tile, whatever the columns the width leaves; a floor's heading starts a new row.
    // Moved only when the row changes: the room cards inside would start over.
    _placeDetail() {
      const detail = this.shadowRoot.querySelector(".detail");
      const grid = detail?.parentNode;
      if (!grid?.children) return;
      const items = [...grid.children].filter((n) => n !== detail);
      const at = items.findIndex((n) => n.dataset.area === this._openArea);
      if (at < 0) return;
      const cols = grid.clientWidth ? getComputedStyle(grid).gridTemplateColumns.split(" ").length : 1;
      let first = at;
      while (first > 0 && items[first - 1].dataset.area) first--;
      let last = at;
      while (items[last + 1]?.dataset.area && (last + 1 - first) % cols) last++;
      if (items[last].nextSibling !== detail) items[last].after(detail);
    }

    // Called for every new width: the columns may have changed.
    _fitPill() {
      super._fitPill();
      if (this._openArea) this._placeDetail();
    }

    // Called by the subclass's `_fillPanel`.
    _panelHead() {
      const head = this.shadowRoot.querySelector(".phead");
      if (!head) return;
      this._placeDetail();
      this.shadowRoot.querySelector(".detail").hidden = false;
      const name = this._shownRooms().find((r) => r.id === this._openArea)?.name ?? "";
      const title = head.querySelector("span");
      if (title.textContent !== name) title.textContent = name;
      const button = head.querySelector(".fold");
      const label = this._t("fold_details");
      if (button.title !== label) {
        button.title = label;
        button.setAttribute("aria-label", label);
      }
      button.onclick = (ev) => {
        const area = this._openArea;
        this._toggle(null);
        // From the keyboard: back on the room's tile, the button being gone. The compact view may no longer show it.
        if (ev.detail === 0) [...this.shadowRoot.querySelectorAll(".room")].find((el) => el.dataset.area === area)?.focus({ preventScroll: true });
      };
    }

    // Opens a room's details (the render fills the panel), or folds them back.
    _toggle(aid) {
      this._openArea = aid;
      this._panelArea = null;
      this._sig = null;
      this._render();
      if (aid) return;
      const detail = this.shadowRoot.querySelector(".detail");
      if (detail) detail.hidden = true;
      const panel = this.shadowRoot.querySelector(".panel");
      panel.hidden = true;
      panel.innerHTML = "";
      this._clearPanel();
    }
  };
