/**
 * BIKE WORLD — Individual Motorcycle Details Page (bike-details.html)
 * Fetches a unique motorcycle from MongoDB by its _id and renders premium 2026 specification cards.
 */
document.addEventListener('DOMContentLoaded', async () => {
  const detailsContainer = document.getElementById('bikeDetailsContainer');
  const similarContainer = document.getElementById('similarBikesGrid');
  const similarSection = document.getElementById('similarBikesSection');

  if (!detailsContainer) return;

  const params = new URLSearchParams(window.location.search);
  const bikeId = params.get('id');

  if (!bikeId) {
    detailsContainer.innerHTML = `
      <div class="error-state">
        <i class="fa-solid fa-circle-exclamation text-accent" style="font-size: 2.6rem; margin-bottom: 12px;"></i>
        <h2>No Motorcycle Selected</h2>
        <p style="color: var(--text-secondary); margin: 10px 0 22px;">
          Please choose a motorcycle from our collection to inspect its complete specifications.
        </p>
        <a href="bikes.html" class="btn btn-primary">Back to Collection</a>
      </div>
    `;
    return;
  }

  const renderSpecTile = (label, value, isWide = false) => `
    <div class="spec-tile ${isWide ? 'spec-tile-wide' : ''}">
      <div class="spec-tile-label">${BikeWorld.escapeHTML(label)}</div>
      <div class="spec-tile-value">${BikeWorld.escapeHTML(value || 'Not specified')}</div>
    </div>
  `;

  try {
    const response = await fetch(`${BikeWorld.API_BASE_URL}/bikes/${encodeURIComponent(bikeId)}`);
    const result = await response.json();

    if (!response.ok || !result.success || !result.data) {
      throw new Error(result.message || 'Motorcycle details could not be found.');
    }

    const bike = result.data;
    const similarBikes = result.similarBikes || [];
    const esc = BikeWorld.escapeHTML;
    const fallback = BikeWorld.FALLBACK_IMAGE;

    document.title = `${bike.name} (${bike.brand}) | BIKE WORLD`;

    const galleryImages =
      Array.isArray(bike.images) && bike.images.length > 0
        ? [...new Set([bike.image, ...bike.images].filter(Boolean))]
        : [bike.image || fallback];

    const shortDesc =
      bike.description && bike.description.length > 180
        ? `${bike.description.slice(0, 177).trim()}...`
        : bike.description;

    detailsContainer.innerHTML = `
      <div class="details-breadcrumb">
        <a href="bikes.html" class="btn btn-outline btn-sm">
          <i class="fa-solid fa-arrow-left"></i> Back to Collection
        </a>
        <div style="color: var(--text-muted); font-size: 0.88rem;">
          <a href="index.html">Home</a> /
          <a href="bikes.html">Explore Bikes</a> /
          <a href="bikes.html?brand=${encodeURIComponent(bike.brand)}">${esc(bike.brand)}</a> /
          <span style="color: var(--accent-bright);">${esc(bike.name)}</span>
        </div>
      </div>

      <!-- Hero Showcase: Left HD Gallery + Right Summary Card -->
      <div class="details-hero">
        <div>
          <div class="gallery-main">
            <img
              id="mainBikeImage"
              src="${esc(galleryImages[0])}"
              alt="${esc(bike.name)}"
              onerror="this.onerror=null;this.src='${fallback}';"
            />
            <span class="gallery-badge-overlay">
              <i class="fa-solid fa-layer-group text-accent"></i> ${esc(bike.category)} &bull; ${esc(bike.year)}
            </span>
          </div>

          <div class="gallery-thumbs" id="galleryThumbs">
            ${galleryImages
              .map(
                (imgUrl, index) => `
                <div class="gallery-thumb ${index === 0 ? 'active' : ''}" data-img="${esc(imgUrl)}">
                  <img
                    src="${esc(imgUrl)}"
                    alt="${esc(bike.name)} gallery view ${index + 1}"
                    onerror="this.onerror=null;this.src='${fallback}';"
                  />
                </div>
              `
              )
              .join('')}
          </div>
        </div>

        <div class="details-summary-card">
          <div class="section-eyebrow">${esc(bike.brand)} &bull; ${esc(bike.category)}</div>
          <h1 style="font-family: var(--font-display); font-size: clamp(2.1rem, 3.6vw, 2.9rem); line-height: 1.03; text-transform: uppercase;">
            ${esc(bike.name)}
          </h1>
          <p style="color: var(--text-secondary); margin-top: 8px; font-size: 0.92rem;">
            Model: <strong style="color:#fff;">${esc(bike.model)}</strong> &bull; Year: <strong style="color:#fff;">${esc(bike.year)}</strong>
          </p>

          <div class="details-price-box">
            <div style="font-size: 0.74rem; text-transform: uppercase; letter-spacing: 1.2px; color: var(--text-secondary);">
              Ex-Showroom Price (India)
            </div>
            <div class="price-amount">${BikeWorld.formatINR(bike.price)}</div>
          </div>

          <div class="basic-info-grid">
            <div class="info-chip">
              <div class="info-chip-label">Brand</div>
              <div class="info-chip-value">${esc(bike.brand)}</div>
            </div>
            <div class="info-chip">
              <div class="info-chip-label">Engine CC</div>
              <div class="info-chip-value">${esc(bike.engineCC)} cc</div>
            </div>
            <div class="info-chip">
              <div class="info-chip-label">Mileage</div>
              <div class="info-chip-value">${esc(bike.mileage)}</div>
            </div>
            <div class="info-chip">
              <div class="info-chip-label">Peak Power</div>
              <div class="info-chip-value">${esc(bike.power)}</div>
            </div>
          </div>

          <p style="color: var(--text-secondary); font-size: 0.94rem; line-height: 1.7; margin-bottom: 22px;">
            ${esc(shortDesc)}
          </p>

          <div style="display: flex; gap: 12px; flex-wrap: wrap;">
            <a href="#specificationsSection" class="btn btn-primary" style="flex: 1;">
              <i class="fa-solid fa-sliders"></i> Explore Specifications
            </a>
            <a href="contact.html?subject=${encodeURIComponent('Inquiry about ' + bike.name)}" class="btn btn-outline">
              <i class="fa-solid fa-envelope"></i> Enquire
            </a>
          </div>
        </div>
      </div>

      <!-- Full Overview Card -->
      <div class="spec-card" style="margin-bottom: 30px;" id="specificationsSection">
        <div class="spec-card-header">
          <i class="fa-solid fa-book-open"></i>
          <span>Overview &amp; Engineering Philosophy</span>
        </div>
        <div style="padding: 24px; color: var(--text-secondary); font-size: 1.02rem; line-height: 1.8;">
          ${esc(bike.description)}
        </div>
      </div>

      <!-- Premium Specification Cards (Engine, Performance, Dimensions, Braking) -->
      <div class="specs-sections-grid">
        <!-- ENGINE -->
        <div class="spec-card">
          <div class="spec-card-header">
            <i class="fa-solid fa-gears"></i>
            <span>Engine</span>
          </div>
          <div class="spec-tiles-grid">
            ${renderSpecTile('Engine Capacity', `${bike.engineCC} cc`)}
            ${renderSpecTile('Cylinders', `${bike.cylinders}`)}
            ${renderSpecTile('Engine Type', bike.engineType, true)}
            ${renderSpecTile('Max Power', bike.power)}
            ${renderSpecTile('Max Torque', bike.torque)}
            ${renderSpecTile('Cooling System', bike.coolingSystem)}
            ${renderSpecTile('Compression Ratio', bike.compressionRatio || 'Not specified')}
            ${renderSpecTile('Fuel System', bike.fuelSystem, true)}
          </div>
        </div>

        <!-- PERFORMANCE -->
        <div class="spec-card">
          <div class="spec-card-header">
            <i class="fa-solid fa-gauge-high"></i>
            <span>Performance</span>
          </div>
          <div class="spec-tiles-grid">
            ${renderSpecTile('Mileage', bike.mileage)}
            ${renderSpecTile('Top Speed', bike.topSpeed)}
            ${renderSpecTile('Number of Gears', `${bike.gears}-Speed`)}
            ${renderSpecTile('Acceleration', bike.acceleration || 'Not officially rated')}
            ${renderSpecTile('Transmission', bike.transmission, true)}
          </div>
        </div>

        <!-- DIMENSIONS -->
        <div class="spec-card">
          <div class="spec-card-header">
            <i class="fa-solid fa-ruler-combined"></i>
            <span>Dimensions</span>
          </div>
          <div class="spec-tiles-grid">
            ${renderSpecTile('Kerb Weight', bike.kerbWeight)}
            ${renderSpecTile('Seat Height', bike.seatHeight)}
            ${renderSpecTile('Fuel Tank Capacity', bike.fuelTankCapacity)}
            ${renderSpecTile('Ground Clearance', bike.groundClearance)}
            ${renderSpecTile('Wheelbase', bike.wheelbase, true)}
          </div>
        </div>

        <!-- BRAKING -->
        <div class="spec-card">
          <div class="spec-card-header">
            <i class="fa-solid fa-shield-halved"></i>
            <span>Braking</span>
          </div>
          <div class="spec-tiles-grid">
            ${renderSpecTile('Front Brake', bike.frontBrake, true)}
            ${renderSpecTile('Rear Brake', bike.rearBrake, true)}
            ${renderSpecTile('ABS System', bike.abs, true)}
          </div>
        </div>
      </div>

      <!-- ADDITIONAL FEATURES: Suspension, Tyres & Key Features -->
      <div class="spec-card" style="margin-bottom: 30px;">
        <div class="spec-card-header">
          <i class="fa-solid fa-microchip"></i>
          <span>Additional Features &mdash; Suspension, Tyres &amp; Tech</span>
        </div>
        <div class="spec-tiles-grid" style="padding-bottom: 8px;">
          ${renderSpecTile('Front Suspension', bike.frontSuspension)}
          ${renderSpecTile('Rear Suspension', bike.rearSuspension)}
          ${renderSpecTile('Front Tyre', bike.frontTyre)}
          ${renderSpecTile('Rear Tyre', bike.rearTyre)}
        </div>
        <div class="features-pill-list">
          ${(bike.features || [])
            .map(
              (feat) => `
              <div class="feature-pill-item">
                <i class="fa-solid fa-circle-check"></i>
                <span>${esc(feat)}</span>
              </div>
            `
            )
            .join('')}
        </div>
      </div>

      <!-- Pros and Cons -->
      <div class="pros-cons-grid">
        <div class="spec-card">
          <div class="spec-card-header">
            <i class="fa-solid fa-thumbs-up" style="color: var(--success);"></i>
            <span>Pros (What Riders Love)</span>
          </div>
          <ul class="list-items">
            ${(bike.pros || [])
              .map(
                (p) => `
                <li><i class="fa-solid fa-plus-circle pros-icon"></i><span>${esc(p)}</span></li>
              `
              )
              .join('')}
          </ul>
        </div>
        <div class="spec-card">
          <div class="spec-card-header">
            <i class="fa-solid fa-thumbs-down" style="color: var(--warning);"></i>
            <span>Cons (Things to Consider)</span>
          </div>
          <ul class="list-items">
            ${(bike.cons || [])
              .map(
                (c) => `
                <li><i class="fa-solid fa-minus-circle cons-icon"></i><span>${esc(c)}</span></li>
              `
              )
              .join('')}
          </ul>
        </div>
      </div>
    `;

    // Gallery thumbnail switching
    const mainImg = document.getElementById('mainBikeImage');
    document.querySelectorAll('.gallery-thumb').forEach((thumb) => {
      thumb.addEventListener('click', () => {
        const nextUrl = thumb.getAttribute('data-img');
        if (mainImg && nextUrl) {
          mainImg.src = nextUrl;
        }
        document.querySelectorAll('.gallery-thumb').forEach((t) => t.classList.remove('active'));
        thumb.classList.add('active');
      });
    });

    // Render Similar Motorcycles
    if (similarSection && similarContainer && similarBikes.length > 0) {
      similarSection.classList.remove('hidden');
      similarContainer.innerHTML = similarBikes.map(BikeWorld.renderBikeCard).join('');
    }
  } catch (error) {
    detailsContainer.innerHTML = `
      <div class="error-state">
        <i class="fa-solid fa-triangle-exclamation text-accent" style="font-size: 2.5rem; margin-bottom: 12px;"></i>
        <h2>Could Not Load Motorcycle Details</h2>
        <p style="color: var(--text-secondary); margin: 10px 0 22px;">
          ${BikeWorld.escapeHTML(error.message)}
        </p>
        <a href="bikes.html" class="btn btn-primary">Back to Collection</a>
      </div>
    `;
  }
});
