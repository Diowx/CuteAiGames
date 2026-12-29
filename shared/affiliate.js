// Cute Ai Story — Shared Affiliate Mini-Banner System
// เพิ่ม/แก้สินค้า Affiliate แค่ไฟล์นี้ไฟล์เดียว อัปเดตอัตโนมัติทั้งหน้าศูนย์รวมและทุกเกม!

window.CuteAffiliate = (function () {
  const CONFIG = {
    enabled: true,
    items: [
      {
        id: "cat-backpack-15kg",
        badge: "🛍️ พิกัดคนรักสัตว์",
        title: "กระเป๋าเป้สะพายหลังแมวขนาดใหญ่ (15 กก.)",
        subtitle: "2-in-1 ขยายพื้นที่ได้ พับเก็บง่าย พาน้องเที่ยวสบาย 🐱",
        teaser: "🔥 เช็กราคาโปรวันนี้",
        discount: "-29%",
        rating: "⭐ 4.9 • ขายแล้ว 7k+",
        image: "assets/shop/cat-backpack.jpg",
        url: "https://s.shopee.co.th/4LLhdQ1Oyh",
        cta: "ดูพิกัด Shopee ➜",
      },
      {
        id: "cute-animals-book",
        badge: "📚 Shopee Mall • หนังสือใจฟู",
        title: "หนังสือ จับคู่ สัตว์โลกน่ารักกับถิ่นที่อยู่",
        subtitle: "Little Heart 2 ภาษา ไทย-อังกฤษ สัตว์น่ารักกว่า 120 ชนิด 🐾",
        teaser: "🔥 เช็กราคาโปรวันนี้",
        discount: "-50%",
        rating: "⭐ 4.9 • ขายแล้ว 944+",
        image: "assets/shop/cute-animals-book.jpg",
        url: "https://s.shopee.co.th/7fcJw6mYLW",
        cta: "ดูพิกัด Shopee ➜",
      },
    ],
  };

  function renderCardHtml(item, assetPrefix) {
    const imgSrc = `${assetPrefix || ""}${item.image}`;
    const leftMeta = item.price
      ? `<div class="aff-price-wrap">
          <span class="aff-price">${item.price}</span>
          ${item.originalPrice ? `<span class="aff-orig">${item.originalPrice}</span>` : ""}
        </div>`
      : `<span class="aff-teaser">${item.teaser || "✨ กดดูรายละเอียด & โปรวันนี้"}</span>`;

    return `
      <a
        class="aff-card"
        href="${item.url}"
        target="_blank"
        rel="noopener noreferrer sponsored"
        data-aff-id="${item.id}"
        data-aff-title="${item.title}"
      >
        <div class="aff-thumb-wrap">
          <img class="aff-thumb" src="${imgSrc}" alt="${item.title}" loading="lazy" />
          ${item.discount ? `<span class="aff-discount">${item.discount}</span>` : ""}
        </div>
        <div class="aff-body">
          <div class="aff-top-row">
            <span class="aff-badge">${item.badge || "🛍️ พิกัดแนะนำ"}</span>
            ${item.rating ? `<span class="aff-rating">${item.rating}</span>` : ""}
          </div>
          <h3 class="aff-title">${item.title}</h3>
          ${item.subtitle ? `<p class="aff-sub">${item.subtitle}</p>` : ""}
          <div class="aff-bottom-row">
            ${leftMeta}
            <span class="aff-cta">${item.cta || "ดูใน Shopee ➜"}</span>
          </div>
        </div>
      </a>
    `;
  }

  function mount(containerId, options) {
    const el = document.getElementById(containerId);
    if (!el || !CONFIG.enabled || !CONFIG.items.length) return;

    const opts = options || {};
    const assetPrefix = opts.assetPrefix || "";
    const placement = opts.placement || "unknown";
    const heading = opts.heading || "🛍️ มุมพิกัดของน่ารักคัดมาแล้ว";

    let list = CONFIG.items.slice();
    if (Array.isArray(opts.itemIds) && opts.itemIds.length) {
      list = opts.itemIds
        .map((id) => CONFIG.items.find((it) => it.id === id))
        .filter(Boolean);
    }

    // Optional smart random rotation (avoids repeating the exact last shown item when 2+ items exist)
    if (opts.random && list.length > 1) {
      let lastId = null;
      try {
        lastId = sessionStorage.getItem("cuteai_last_aff_" + placement);
      } catch (_) {}
      // Fisher-Yates shuffle
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      if (lastId && list[0].id === lastId) {
        list.push(list.shift());
      }
      try {
        sessionStorage.setItem("cuteai_last_aff_" + placement, list[0].id);
      } catch (_) {}
    }

    if (opts.limit) {
      list = list.slice(0, opts.limit);
    }
    if (!list.length) return;
    el.innerHTML = `
      <div class="aff-section">
        <div class="aff-section-head">
          <span class="aff-section-title">${heading}</span>
          <span class="aff-disclosure">Affiliate 💛</span>
        </div>
        <div class="aff-list">
          ${list.map((item) => renderCardHtml(item, assetPrefix)).join("")}
        </div>
      </div>
    `;

    el.querySelectorAll(".aff-card").forEach((card) => {
      card.addEventListener("click", () => {
        if (window.cuteSound) window.cuteSound.playTap();
        if (typeof window.cuteTrack === "function") {
          window.cuteTrack("affiliate_click", {
            item_id: card.dataset.affId,
            item_name: card.dataset.affTitle,
            placement: placement,
            outbound_url: card.href,
          });
        }
      });
    });
  }

  return { CONFIG, mount };
})();
