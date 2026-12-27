const PRODUCTS = [
  {
    id: 'camiseta-atta-oversized',
    name: 'Camisa ATTA Heavy Oversized Off-White',
    category: 'roupas',
    categoryLabel: 'Moda Masculina • Algodão 240g',
    price: 119.90,
    oldPrice: null,
    badge: 'DESTAQUE',
    badgeType: 'default',
    image: 'assets/camiseta-offwhite.jpg',
    swatches: ['#f1efe9'],
    optionsLabel: 'Tamanho',
    options: ['P', 'M', 'G', 'GG'],
    isCap: false,
    description:
      'Camisa masculina de malha pesada 100% algodão (240g/m²), gola ribana estruturada e caimento oversized moderno com micro-logo ATTA bordado no peito.',
    specs: [
      'Malha Heavyweight 240g/m² — zero transparência',
      'Gola grossa 2,5 cm que não esgarça',
      'Modelagem masculina minimalista (P, M, G, GG)',
      'Produto de teste — loja ATTA'
    ]
  },
  {
    id: 'bone-atta-preto',
    name: 'Boné ATTA Essential Preto',
    category: 'bones',
    categoryLabel: 'Acessório Masculino • Tamanho Único',
    price: 69.90,
    oldPrice: null,
    badge: 'ESSENCIAL',
    badgeType: 'default',
    image: 'assets/bone-preto.jpg',
    swatches: ['#151515'],
    optionsLabel: 'Tamanho',
    options: ['Único (Ajustável)'],
    isCap: true,
    description:
      'Modelagem dad hat com aba curva natural, sarja 100% algodão macia e bordado frontal ATTA minimalista em alto relevo.',
    specs: [
      'Tecido: Sarja 100% algodão premium',
      'Fecho: Regulador metálico fosco discreto',
      'Circunferência: 55 cm a 61 cm (tamanho único)',
      'Produto de teste — loja ATTA'
    ]
  }
];

const FREE_SHIPPING_THRESHOLD = 149;

let state = {
  category: 'todos',
  sort: 'featured',
  cart: []
};

const formatBRL = (value) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// Elements
const productGrid = document.getElementById('productGrid');
const filterPills = document.getElementById('filterPills');
const sortSelect = document.getElementById('sortSelect');
const cartDrawer = document.getElementById('cartDrawer');
const cartBackdrop = document.getElementById('cartBackdrop');
const openCartBtn = document.getElementById('openCartBtn');
const closeCartBtn = document.getElementById('closeCartBtn');
const cartItemsEl = document.getElementById('cartItems');
const cartBadge = document.getElementById('cartBadge');
const cartCountTitle = document.getElementById('cartCountTitle');
const cartSubtotalEl = document.getElementById('cartSubtotal');
const cartAutoDiscountRow = document.getElementById('cartAutoDiscountRow');
const cartAutoDiscountLabel = document.getElementById('cartAutoDiscountLabel');
const cartAutoDiscountValue = document.getElementById('cartAutoDiscountValue');
const cartPixTotalEl = document.getElementById('cartPixTotal');
const cartTotalEl = document.getElementById('cartTotal');
const freeShippingText = document.getElementById('freeShippingText');
const freeShippingFill = document.getElementById('freeShippingFill');
const modalBackdrop = document.getElementById('productModalBackdrop');
const modalBody = document.getElementById('productModalBody');
const closeProductModalBtn = document.getElementById('closeProductModal');
const toastEl = document.getElementById('toast');
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mainNav = document.getElementById('mainNav');

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
}

function renderProducts() {
  let list = [...PRODUCTS];
  if (state.category !== 'todos') {
    list = list.filter((p) => p.category === state.category);
  }
  if (state.sort === 'price-asc') {
    list.sort((a, b) => a.price - b.price);
  } else if (state.sort === 'price-desc') {
    list.sort((a, b) => b.price - a.price);
  }

  productGrid.innerHTML = list
    .map((p) => {
      const pixPrice = p.price * 0.95;
      const badgeHtml = p.badge
        ? `<span class="product-badge ${p.badgeType === 'accent' ? 'accent' : ''}">${p.badge}</span>`
        : '';
      const oldPriceHtml = p.oldPrice
        ? `<span class="price-old">${formatBRL(p.oldPrice)}</span>`
        : '';
      const swatchesHtml = p.swatches
        .map((hex) => `<span class="swatch" style="background:${hex}"></span>`)
        .join('');

      return `
        <article class="product-card">
          <div class="product-img-wrap" data-open-product="${p.id}">
            ${badgeHtml}
            <img src="${p.image}" alt="${p.name}" loading="lazy" />
          </div>
          <div class="product-info">
            <span class="product-category">${p.categoryLabel}</span>
            <h3 class="product-title" data-open-product="${p.id}">${p.name}</h3>
            <div class="product-swatches">${swatchesHtml}</div>
            <div class="product-pricing">
              <div class="price-line">
                <span class="price-current">${formatBRL(p.price)}</span>
                ${oldPriceHtml}
              </div>
              <span class="price-pix">${formatBRL(pixPrice)} no Pix (5% OFF)</span>
            </div>
            <div class="card-actions">
              <button class="btn btn-dark btn-card-add" data-quick-add="${p.id}">Adicionar</button>
              <button class="btn-card-view" data-open-product="${p.id}">Detalhes</button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function openProductModal(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  let selectedOption = product.options[0];
  const pixPrice = product.price * 0.95;

  modalBody.innerHTML = `
    <div class="modal-img-col">
      <img src="${product.image}" alt="${product.name}" />
    </div>
    <div class="modal-info-col">
      <span class="section-eyebrow">${product.categoryLabel}</span>
      <h3 id="modalTitle">${product.name}</h3>
      <div class="price-line">
        <span class="price-current">${formatBRL(product.price)}</span>
        ${product.oldPrice ? `<span class="price-old">${formatBRL(product.oldPrice)}</span>` : ''}
      </div>
      <span class="price-pix">${formatBRL(pixPrice)} no Pix • ou 3x de ${formatBRL(product.price / 3)} sem juros</span>
      <p class="modal-desc">${product.description}</p>
      <div class="option-group">
        <label>${product.optionsLabel}</label>
        <div class="option-pills" id="modalOptionPills">
          ${product.options
            .map(
              (opt, idx) =>
                `<button type="button" class="opt-pill ${idx === 0 ? 'active' : ''}" data-opt="${opt}">${opt}</button>`
            )
            .join('')}
        </div>
      </div>
      <ul class="modal-specs">
        ${product.specs.map((s) => `<li>• ${s}</li>`).join('')}
      </ul>
      <button class="btn btn-dark btn-full" id="modalAddBtn">Adicionar à Sacola</button>
    </div>
  `;

  modalBody.querySelectorAll('.opt-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalBody.querySelectorAll('.opt-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      selectedOption = btn.dataset.opt;
    });
  });

  document.getElementById('modalAddBtn').addEventListener('click', () => {
    addToCart(product.id, selectedOption);
    closeProductModal();
    openCart();
  });

  modalBackdrop.classList.add('open');
  modalBackdrop.setAttribute('aria-hidden', 'false');
}

function closeProductModal() {
  modalBackdrop.classList.remove('open');
  modalBackdrop.setAttribute('aria-hidden', 'true');
}

function addToCart(productId, option = null) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  const chosenOption = option || product.options[0];
  const existing = state.cart.find(
    (item) => item.id === productId && item.option === chosenOption
  );

  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      option: chosenOption,
      isCap: product.isCap,
      qty: 1
    });
  }

  renderCart();
  showToast(`"${product.name}" adicionado à sacola.`);
}

function updateCartQty(index, delta) {
  const item = state.cart[index];
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    state.cart.splice(index, 1);
  }
  renderCart();
}

function renderCart() {
  const totalCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
  cartBadge.textContent = totalCount;
  cartCountTitle.textContent = totalCount;

  if (state.cart.length === 0) {
    cartItemsEl.innerHTML = `
      <div class="cart-empty">
        <p><strong>Sua sacola está vazia.</strong></p>
        <p>Explore os bonés essenciais da ATTA e monte seu kit com desconto automático.</p>
      </div>
    `;
  } else {
    cartItemsEl.innerHTML = state.cart
      .map(
        (item, idx) => `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.name}" />
          <div>
            <p class="cart-item-title">${item.name}</p>
            <div class="cart-item-variant">${item.option}</div>
            <div class="cart-item-bottom">
              <div class="qty-box">
                <button type="button" data-qty-dec="${idx}" aria-label="Diminuir quantidade">−</button>
                <span>${item.qty}</span>
                <button type="button" data-qty-inc="${idx}" aria-label="Aumentar quantidade">+</button>
              </div>
              <strong>${formatBRL(item.price * item.qty)}</strong>
            </div>
            <button type="button" class="remove-item-btn" data-remove-idx="${idx}">Remover</button>
          </div>
        </div>
      `
      )
      .join('');
  }

  const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  // Desconto progressivo automático em bonés avulsos
  const capUnits = state.cart.reduce((sum, item) => sum + (item.isCap ? item.qty : 0), 0);
  const capSubtotal = state.cart.reduce(
    (sum, item) => sum + (item.isCap ? item.price * item.qty : 0),
    0
  );

  let discountRate = 0;
  let discountLabel = '';
  if (capUnits >= 3) {
    discountRate = 0.18;
    discountLabel = 'Kit 3+ Bonés (18% OFF)';
  } else if (capUnits === 2) {
    discountRate = 0.12;
    discountLabel = 'Kit 2 Bonés (12% OFF)';
  }

  const autoDiscount = capSubtotal * discountRate;
  const total = Math.max(0, subtotal - autoDiscount);
  const pixTotal = total * 0.95;

  cartSubtotalEl.textContent = formatBRL(subtotal);
  if (autoDiscount > 0) {
    cartAutoDiscountRow.style.display = 'flex';
    cartAutoDiscountLabel.textContent = discountLabel;
    cartAutoDiscountValue.textContent = `- ${formatBRL(autoDiscount)}`;
  } else {
    cartAutoDiscountRow.style.display = 'none';
  }
  cartTotalEl.textContent = formatBRL(total);
  cartPixTotalEl.textContent = formatBRL(pixTotal);

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - total);
  const pct = Math.min(100, (total / FREE_SHIPPING_THRESHOLD) * 100);
  freeShippingFill.style.width = `${pct}%`;

  if (total >= FREE_SHIPPING_THRESHOLD) {
    freeShippingText.innerHTML = '🎉 <strong>Parabéns!</strong> Você ganhou <strong>Frete Grátis</strong>.';
  } else {
    freeShippingText.innerHTML = `Faltam <strong>${formatBRL(remaining)}</strong> para <strong>Frete Grátis</strong>`;
  }
}

function openCart() {
  cartDrawer.classList.add('open');
  cartBackdrop.classList.add('open');
  cartDrawer.setAttribute('aria-hidden', 'false');
}

function closeCart() {
  cartDrawer.classList.remove('open');
  cartBackdrop.classList.remove('open');
  cartDrawer.setAttribute('aria-hidden', 'true');
}

// Event Listeners
filterPills.addEventListener('click', (e) => {
  const btn = e.target.closest('.pill');
  if (!btn) return;
  filterPills.querySelectorAll('.pill').forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  state.category = btn.dataset.category;
  renderProducts();
});

document.querySelectorAll('[data-filter-link]').forEach((link) => {
  link.addEventListener('click', () => {
    const cat = link.dataset.filterLink;
    state.category = cat;
    filterPills.querySelectorAll('.pill').forEach((b) => {
      b.classList.toggle('active', b.dataset.category === cat);
    });
    renderProducts();
    mainNav.classList.remove('open');
  });
});

sortSelect.addEventListener('change', (e) => {
  state.sort = e.target.value;
  renderProducts();
});

productGrid.addEventListener('click', (e) => {
  const quickBtn = e.target.closest('[data-quick-add]');
  if (quickBtn) {
    addToCart(quickBtn.dataset.quickAdd);
    return;
  }
  const openTarget = e.target.closest('[data-open-product]');
  if (openTarget) {
    openProductModal(openTarget.dataset.openProduct);
  }
});

cartItemsEl.addEventListener('click', (e) => {
  const inc = e.target.closest('[data-qty-inc]');
  if (inc) updateCartQty(Number(inc.dataset.qtyInc), 1);
  const dec = e.target.closest('[data-qty-dec]');
  if (dec) updateCartQty(Number(dec.dataset.qtyDec), -1);
  const rem = e.target.closest('[data-remove-idx]');
  if (rem) {
    state.cart.splice(Number(rem.dataset.removeIdx), 1);
    renderCart();
  }
});

const addStarterKitBtn = document.getElementById('addStarterKitBtn');
if (addStarterKitBtn) {
  addStarterKitBtn.addEventListener('click', () => {
    addToCart('bone-atta-preto');
    openCart();
  });
}

document.getElementById('checkoutDemoBtn').addEventListener('click', () => {
  if (state.cart.length === 0) {
    showToast('Adicione pelo menos 1 produto na sacola primeiro.');
    return;
  }
  const totalText = cartTotalEl.textContent;
  alert(
    `✅ Pedido Simulado ATTA (${totalText})\n\nEste é o protótipo visual com produtos fictícios.\nQuando a loja estiver pronta para vender de verdade, este botão pode levar para o checkout da Nuvemshop, Mercado Pago, Shopee ou WhatsApp!`
  );
});

openCartBtn.addEventListener('click', openCart);
closeCartBtn.addEventListener('click', closeCart);
cartBackdrop.addEventListener('click', closeCart);
closeProductModalBtn.addEventListener('click', closeProductModal);
modalBackdrop.addEventListener('click', (e) => {
  if (e.target === modalBackdrop) closeProductModal();
});

mobileMenuBtn.addEventListener('click', () => {
  mainNav.classList.toggle('open');
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeProductModal();
    closeCart();
  }
});

// Init
renderProducts();
renderCart();
