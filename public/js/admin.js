// public/js/admin.js

document.addEventListener('DOMContentLoaded', () => {

  // =============================================
  // == LOGIKA BARU UNTUK SIDEBAR RESPONSIVE ==
  // =============================================
  
  const sidebar = document.getElementById('admin-sidebar');
  const toggleBtn = document.getElementById('admin-sidebar-toggle');
  const closeBtn = document.getElementById('admin-sidebar-close');
  const overlay = document.getElementById('admin-sidebar-overlay');

  const openSidebar = () => {
    if (sidebar) sidebar.classList.remove('-translate-x-full');
    if (overlay) overlay.classList.remove('opacity-0', 'pointer-events-none');
  };

  const closeSidebar = () => {
    if (sidebar) sidebar.classList.add('-translate-x-full');
    if (overlay) overlay.classList.add('opacity-0', 'pointer-events-none');
  };

  if (toggleBtn) {
    toggleBtn.addEventListener('click', openSidebar);
  }
  
  if (closeBtn) {
    closeBtn.addEventListener('click', closeSidebar);
  }
  
  if (overlay) {
    overlay.addEventListener('click', closeSidebar);
  }

  // --- Logika Modal Update Stok (Tetap Sama) ---
  
  const stockModal = document.getElementById('updateStockModal');
  const stockForm = document.getElementById('stockUpdateForm');
  const productNameEl = document.getElementById('stockModalProductName');
  const productIdEl = document.getElementById('stockModalProductId');
  const currentStockEl = document.getElementById('currentStock');
  const newStockEl = document.getElementById('newStock');
  const apiErrorEl = document.getElementById('stockApiError');
  const submitButton = document.getElementById('stockSubmitButton');
  
  // Fungsi untuk membuka modal
  window.openStockModal = (buttonElement) => {
    if (stockModal) {
      const id = buttonElement.getAttribute('data-id');
      const name = buttonElement.getAttribute('data-name');
      const currentStock = buttonElement.getAttribute('data-stock');
      
      productNameEl.textContent = name;
      productIdEl.value = id;
      currentStockEl.value = currentStock;
      newStockEl.value = currentStock; 
      apiErrorEl.classList.add('hidden'); 
      apiErrorEl.textContent = '';
      stockModal.classList.remove('hidden'); 
    }
  };

  // Fungsi untuk menutup modal
  window.closeStockModal = () => {
    if (stockModal) {
      stockModal.classList.add('hidden');
    }
  };

  // Handle submit form stok
  if (stockForm) {
    stockForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const productId = productIdEl.value;
      const newStock = newStockEl.value;
      
      submitButton.disabled = true;
      submitButton.textContent = 'Menyimpan...';
      apiErrorEl.classList.add('hidden');

      try {
        const response = await fetch('/api/products/stock', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId, newStock })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Gagal terhubung ke server.');
        }

        alert('Stok berhasil diperbarui!');
        window.location.reload(); 

      } catch (error) {
        apiErrorEl.textContent = error.message;
        apiErrorEl.classList.remove('hidden');
        submitButton.disabled = false;
        submitButton.textContent = 'Update Stok';
      }
    });
  }
  
});