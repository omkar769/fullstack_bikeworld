/**
 * BIKE WORLD — Motorcycle Collection Page (bikes.html)
 * Fetches motorcycles dynamically from MongoDB with search, quick brand pills, filters, and sorting.
 */
document.addEventListener('DOMContentLoaded', () => {
  const bikesGrid = document.getElementById('collectionBikesGrid');
  const resultsCount = document.getElementById('resultsCount');
  const searchInput = document.getElementById('searchInput');
  const brandFilter = document.getElementById('brandFilter');
  const ccFilter = document.getElementById('ccFilter');
  const priceFilter = document.getElementById('priceFilter');
  const categoryFilter = document.getElementById('categoryFilter');
  const sortSelect = document.getElementById('sortSelect');
  const resetBtn = document.getElementById('resetFiltersBtn');
  const quickPills = document.querySelectorAll('#quickBrandStrip .quick-pill');

  if (!bikesGrid) return;

  /**
   * Match <select> option case-insensitively so ?brand=ktm or ?brand=KTM both select KTM
   */
  const selectOptionCaseInsensitive = (selectEl, value) => {
    if (!selectEl || !value) return;
    const normalized = value.trim().toLowerCase();
    const match = Array.from(selectEl.options).find(
      (opt) => opt.value.toLowerCase() === normalized
    );
    if (match) {
      selectEl.value = match.value;
    }
  };

  const syncQuickPills = (activeBrand) => {
    const normalized = (activeBrand || 'all').toLowerCase();
    quickPills.forEach((pill) => {
      const pillBrand = (pill.getAttribute('data-brand') || '').toLowerCase();
      pill.classList.toggle('active', pillBrand === normalized);
    });
  };

  // Hydrate filters from URL parameters
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('brand')) {
    selectOptionCaseInsensitive(brandFilter, urlParams.get('brand'));
  }
  if (urlParams.get('category')) {
    selectOptionCaseInsensitive(categoryFilter, urlParams.get('category'));
  }
  if (urlParams.get('sort')) {
    selectOptionCaseInsensitive(sortSelect, urlParams.get('sort'));
  }
  if (urlParams.get('search') && searchInput) {
    searchInput.value = urlParams.get('search');
  }
  syncQuickPills(brandFilter?.value || 'all');

  let debounceTimer = null;

  const buildQueryParams = () => {
    const params = new URLSearchParams();

    const search = searchInput?.value.trim();
    if (search) params.set('search', search);

    const brand = brandFilter?.value;
    if (brand && brand !== 'all') params.set('brand', brand);

    const category = categoryFilter?.value;
    if (category && category !== 'all') params.set('category', category);

    const ccRange = ccFilter?.value;
    if (ccRange && ccRange !== 'all') {
      const [minCC, maxCC] = ccRange.split('-');
      if (minCC) params.set('minCC', minCC);
      if (maxCC) params.set('maxCC', maxCC);
    }

    const priceRange = priceFilter?.value;
    if (priceRange && priceRange !== 'all') {
      const [minPrice, maxPrice] = priceRange.split('-');
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
    }

    const sort = sortSelect?.value;
    if (sort) params.set('sort', sort);

    return params.toString();
  };

  const syncBrowserUrl = () => {
    const url = new URL(window.location.href);
    url.search = '';
    if (searchInput?.value.trim()) url.searchParams.set('search', searchInput.value.trim());
    if (brandFilter?.value && brandFilter.value !== 'all') {
      url.searchParams.set('brand', brandFilter.value);
    }
    if (categoryFilter?.value && categoryFilter.value !== 'all') {
      url.searchParams.set('category', categoryFilter.value);
    }
    if (sortSelect?.value && sortSelect.value !== 'featured') {
      url.searchParams.set('sort', sortSelect.value);
    }
    window.history.replaceState({}, '', url.pathname + url.search);
  };

  const resetFilters = () => {
    if (searchInput) searchInput.value = '';
    if (brandFilter) brandFilter.value = 'all';
    if (ccFilter) ccFilter.value = 'all';
    if (priceFilter) priceFilter.value = 'all';
    if (categoryFilter) categoryFilter.value = 'all';
    if (sortSelect) sortSelect.value = 'featured';
    syncQuickPills('all');
    window.history.replaceState({}, '', 'bikes.html');
    fetchAndRenderBikes();
  };

  const fetchAndRenderBikes = async () => {
    syncQuickPills(brandFilter?.value || 'all');
    syncBrowserUrl();
    bikesGrid.innerHTML = BikeWorld.renderSkeletonCards(6);

    try {
      const queryString = buildQueryParams();
      const endpoint = searchInput?.value.trim()
        ? `${BikeWorld.API_BASE_URL}/bikes/search?${queryString}`
        : `${BikeWorld.API_BASE_URL}/bikes?${queryString}`;

      const response = await fetch(endpoint);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Could not load motorcycles.');
      }

      const bikes = result.data || [];
      const activeBrandText =
        brandFilter?.value && brandFilter.value !== 'all'
          ? ` ${BikeWorld.escapeHTML(brandFilter.value)}`
          : '';

      if (resultsCount) {
        resultsCount.innerHTML = `Showing <strong>${bikes.length}</strong>${activeBrandText} ${
          bikes.length === 1 ? 'motorcycle' : 'motorcycles'
        }`;
      }

      if (bikes.length === 0) {
        bikesGrid.innerHTML = `
          <div class="empty-state" style="grid-column: 1 / -1;">
            <i class="fa-solid fa-motorcycle text-accent" style="font-size: 2.6rem; margin-bottom: 14px;"></i>
            <h3>No Motorcycles Matched Your Filters</h3>
            <p style="color: var(--text-secondary); margin: 10px 0 22px;">
              Try clearing one of the filters or searching a different model name.
            </p>
            <button type="button" id="inlineResetBtn" class="btn btn-primary btn-sm">
              Reset All Filters
            </button>
          </div>
        `;
        document.getElementById('inlineResetBtn')?.addEventListener('click', resetFilters);
        return;
      }

      bikesGrid.innerHTML = bikes.map(BikeWorld.renderBikeCard).join('');
    } catch (error) {
      if (resultsCount) {
        resultsCount.textContent = 'Unable to connect to catalog API';
      }
      bikesGrid.innerHTML = `
        <div class="error-state" style="grid-column: 1 / -1;">
          <i class="fa-solid fa-triangle-exclamation text-accent" style="font-size: 2.4rem; margin-bottom: 12px;"></i>
          <h3>Failed to Load Bike Collection</h3>
          <p style="color: var(--text-secondary); margin-top: 8px;">
            ${BikeWorld.escapeHTML(error.message)}
          </p>
        </div>
      `;
    }
  };

  quickPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const targetBrand = pill.getAttribute('data-brand') || 'all';
      if (brandFilter) {
        brandFilter.value = targetBrand;
      }
      fetchAndRenderBikes();
    });
  });

  searchInput?.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(fetchAndRenderBikes, 280);
  });

  [brandFilter, ccFilter, priceFilter, categoryFilter, sortSelect].forEach((el) => {
    el?.addEventListener('change', fetchAndRenderBikes);
  });

  resetBtn?.addEventListener('click', resetFilters);

  fetchAndRenderBikes();
});
