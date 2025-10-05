import { useEffect, useState, useCallback } from 'react';
import { getProducts } from '../services/api';
import { Navigation, Pagination, Scrollbar, A11y } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/scrollbar';
import LoadingScreen from './loadingScreen';

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [selectedColors, setSelectedColors] = useState({});
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    minPopularity: '',
    maxPopularity: ''
  });

  // Ürünleri çekme
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const productsData = await getProducts();
        if (productsData && productsData.length > 0) {
          setProducts(productsData);
          const initialColors = {};
          productsData.forEach((_, index) => {
            initialColors[index] = 'yellow';
          });
          setSelectedColors(initialColors);
          setLoading(false); 
        } else {
          console.warn("Veri alınamadı, backend henüz yanıt vermiyor.");
          setTimeout(fetchProducts, 2000);
        }
      } catch (error) {
        console.error("Sunucu uykuda olabilir, yeniden deneniyor...");
        setTimeout(fetchProducts, 2000); 
      }
    };
  
    fetchProducts();
  }, []);
  
  // Filtreleme fonksiyonu
  const filterProducts = useCallback(() => {
    let filtered = [...products];

    // Fiyat filtreleme
    if (filters.minPrice) {
      filtered = filtered.filter(
        product => product.price >= parseFloat(filters.minPrice)
      );
    }
    if (filters.maxPrice) {
      filtered = filtered.filter(
        product => product.price <= parseFloat(filters.maxPrice)
      );
    }

    // Popülerlik filtreleme (popularityScore 0-1 arası)
    if (filters.minPopularity) {
      filtered = filtered.filter(
        product => product.popularityScore * 5 >= parseFloat(filters.minPopularity)
      );
    }
    if (filters.maxPopularity) {
      filtered = filtered.filter(
        product => product.popularityScore * 5 <= parseFloat(filters.maxPopularity)
      );
    }

    setFilteredProducts(filtered);
  }, [filters, products]);

  // Filtreler değiştiğinde veya ürünler değiştiğinde uygulanacak
  useEffect(() => {
    filterProducts();
  }, [filterProducts]);

  const handleColorChange = (index, color) => {
    setSelectedColors(prev => ({ ...prev, [index]: color }));
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const clearFilters = () => {
    setFilters({
      minPrice: '',
      maxPrice: '',
      minPopularity: '',
      maxPopularity: ''
    });
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2 className='title'>Product List</h2>
      
      <div className="filters-container">
        <div className="filter-group">
          <h3>Fiyat Filtreleme</h3>
          <div className="input-group">
            <input
              type="number"
              name="minPrice"
              placeholder="Min Fiyat"
              value={filters.minPrice}
              onChange={handleFilterChange}
            />
            <input
              type="number"
              name="maxPrice"
              placeholder="Max Fiyat"
              value={filters.maxPrice}
              onChange={handleFilterChange}
            />
          </div>
        </div>

        <div className="filter-group">
          <h3>Popülerlik Filtreleme (1-5)</h3>
          <div className="input-group">
            <input
              type="number"
              name="minPopularity"
              placeholder="Min Popülerlik"
              min="1"
              max="5"
              value={filters.minPopularity}
              onChange={handleFilterChange}
            />
            <input
              type="number"
              name="maxPopularity"
              placeholder="Max Popülerlik"
              min="1"
              max="5"
              value={filters.maxPopularity}
              onChange={handleFilterChange}
            />
          </div>
        </div>

        <div className='button-clr'>
          <button className="clear-btn" onClick={clearFilters}>
            Filtreleri Temizle
          </button>
        </div>
      </div>

      <div style={{ margin: '10px 0', color: '#666' }}>
        {filteredProducts.length} ürün bulundu
      </div>

      {/* LoadingScreen Component Kullanımı */}
      <LoadingScreen 
        isLoading={loading}
        message="Ürünler Yükleniyor"
        subMessage="Lütfen bekleyin, premium ürünlerimiz hazırlanıyor"
        hint="🎯 En kaliteli ürünler sizler için seçiliyor"
      />

      {!loading && (
        <Swiper
          modules={[Navigation, Pagination, Scrollbar, A11y]}
          spaceBetween={30}
          navigation
          pagination={{ clickable: true }}
          scrollbar={{ draggable: true }}
          breakpoints={{
            320: { slidesPerView: 2, spaceBetween: 10 },
            640: { slidesPerView: 3, spaceBetween: 20 },
            1024: { slidesPerView: 4, spaceBetween: 30 },
          }}
        >
          {filteredProducts.map((item, index) => {
            const selectedColor = selectedColors[index] || 'yellow';
            const rating = Math.round(item.popularityScore * 5 * 2) / 2;

            return (
              <SwiperSlide key={index}>
                <div className="product-card">
                  <img
                    src={item.images[selectedColor]}
                    alt={item.title}
                    className="product-image"
                  />
                  <h3 className="product-title">{item.name || "Product Title"}</h3>
                  <p className="product-price">${item.price} USD</p>

                  <div className="product-colors">
                    <span
                      className={`color-circle yellow-gold ${selectedColor === "yellow" ? "selected" : ""}`}
                      onClick={() => handleColorChange(index, "yellow")}
                    ></span>
                    <span
                      className={`color-circle white-gold ${selectedColor === "white" ? "selected" : ""}`}
                      onClick={() => handleColorChange(index, "white")}
                    ></span>
                    <span
                      className={`color-circle rose-gold ${selectedColor === "rose" ? "selected" : ""}`}
                      onClick={() => handleColorChange(index, "rose")}
                    ></span>
                  </div>
                  <p className="color-label">
                    {selectedColor === "yellow"
                      ? "Yellow Gold"
                      : selectedColor === "white"
                      ? "White Gold"
                      : "Rose Gold"}
                  </p>

                  <div className="product-rating">
                    {[1, 2, 3, 4, 5].map((star) => {
                      let className = "star";
                      if (star <= Math.floor(rating)) className += " filled";
                      else if (star === Math.ceil(rating) && rating % 1 !== 0)
                        className += " half";
                      return <span key={star} className={className}>★</span>;
                    })}
                    <span style={{ marginLeft: "5px" }}>{rating}/5</span>
                  </div>
                </div>
              </SwiperSlide>
            );
          })}
        </Swiper>
      )}
    </div>
  );
}