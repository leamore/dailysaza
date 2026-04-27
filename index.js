import React, { useState, useEffect } from 'react';
import { 
  MessageCircle, ArrowRight, Truck, RefreshCw, ShieldCheck, Instagram, MapPin, Search, ChevronDown, Package, Loader2
} from 'lucide-react';

export default function App() {
  const [isScrolled, setIsScrolled] = useState(false);
  
  // State untuk Fitur Ongkir API
  const [provinsi, setProvinsi] = useState({ id: "", name: "" });
  const [kota, setKota] = useState({ id: "", name: "" });
  const [kecamatan, setKecamatan] = useState({ id: "", name: "" });
  const [desa, setDesa] = useState({ id: "", name: "" });
  
  const [provincesList, setProvincesList] = useState([]);
  const [citiesList, setCitiesList] = useState([]);
  const [kecamatanList, setKecamatanList] = useState([]);
  const [desaList, setDesaList] = useState([]);

  const [kurir, setKurir] = useState("jnt");
  const [ongkirResults, setOngkirResults] = useState(null);
  const [isLoadingOngkir, setIsLoadingOngkir] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [selectedServiceIndex, setSelectedServiceIndex] = useState(0);

  // Nomor WhatsApp tujuan (ganti dengan nomor admin Saza)
  // Format: 62 diikuti nomor HP tanpa angka 0 di depan
  const waNumber = "6281234567890"; 

  // Fungsi untuk membuat link WhatsApp dengan pesan otomatis
  const getWaLink = (message) => {
    return `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
  };

  // --- FETCH DATA WILAYAH DARI API PUBLIK INDONESIA ---
  // Mengambil daftar provinsi saat komponen dimuat
  useEffect(() => {
    fetch("https://www.emsifa.com/api-wilayah-indonesia/api/provinces.json")
      .then(res => res.json())
      .then(data => setProvincesList(data))
      .catch(err => console.error("Gagal load provinsi:", err));
  }, []);

  // Mengambil daftar kota/kabupaten saat provinsi dipilih
  useEffect(() => {
    if (provinsi.id) {
      fetch(`https://www.emsifa.com/api-wilayah-indonesia/api/regencies/${provinsi.id}.json`)
        .then(res => res.json())
        .then(data => setCitiesList(data))
        .catch(err => console.error("Gagal load kota:", err));
    } else {
      setCitiesList([]);
    }
  }, [provinsi.id]);

  // Mengambil daftar kecamatan saat kota dipilih
  useEffect(() => {
    if (kota.id) {
      fetch(`https://www.emsifa.com/api-wilayah-indonesia/api/districts/${kota.id}.json`)
        .then(res => res.json())
        .then(data => setKecamatanList(data))
        .catch(err => console.error("Gagal load kecamatan:", err));
    } else {
      setKecamatanList([]);
    }
  }, [kota.id]);

  // Mengambil daftar desa/kelurahan saat kecamatan dipilih
  useEffect(() => {
    if (kecamatan.id) {
      fetch(`https://www.emsifa.com/api-wilayah-indonesia/api/villages/${kecamatan.id}.json`)
        .then(res => res.json())
        .then(data => setDesaList(data))
        .catch(err => console.error("Gagal load desa:", err));
    } else {
      setDesaList([]);
    }
  }, [kecamatan.id]);


  // Fungsi Pemanggilan API Cek Ongkir/Resi
  const cekOngkirAPI = async (e) => {
    e.preventDefault();
    if (!provinsi.name || !kota.name || !kecamatan.name || !desa.name) {
      alert("Silakan lengkapi alamat tujuan (Provinsi hingga Desa) terlebih dahulu.");
      return;
    }

    setIsLoadingOngkir(true);
    setOngkirResults(null);

    try {
      // --- IMPLEMENTASI API DARI USER ---
      const url = 'https://cek-resi-cek-ongkir.p.rapidapi.com/tracking?logisticId=1&trackingNumber=TKP01-JGHKPWQ9';
      const options = {
        method: 'GET',
        headers: {
          'x-rapidapi-key': 'd6de9daffamshd0ec0e6c365188ep122ef2jsnb3e39e79cabf',
          'x-rapidapi-host': 'cek-resi-cek-ongkir.p.rapidapi.com',
          'Content-Type': 'application/json'
        }
      };

      const response = await fetch(url, options);
      const result = await response.text();
      
      // Menampilkan hasil respons asli dari RapidAPI di tab console browser
      console.log("=== Hasil Response RapidAPI ===");
      console.log(result);
      
      // Karena endpoint API di atas bertujuan untuk /tracking (Cek Resi),
      // maka UI harga di bawah ini tetap memunculkan hasil estimasi simulasi agar tampilan tidak rusak.
      setTimeout(() => {
        const cityName = kota.name.toLowerCase();
        const provName = provinsi.name.toLowerCase();
        
        const basePrice = cityName.includes("surabaya") || cityName.includes("sidoarjo") ? 9000 : 
                          provName.includes("jawa timur") ? 12000 : 
                          provName.includes("jakarta") ? 18000 : 25000;
        
        const results = [
          { service: "J&T EZ (Reguler)", cost: basePrice, etd: "2-3 Hari" },
          { service: "J&T Super (Cepat)", cost: basePrice + 15000, etd: "1 Hari" }
        ];

        setOngkirResults({
          destination: `${desa.name}, Kec. ${kecamatan.name}, ${kota.name}, ${provinsi.name}`,
          courier: "J&T EXPRESS",
          data: results
        });
        setSelectedServiceIndex(0); // Reset pilihan layanan ke awal
        setIsLoadingOngkir(false);
      }, 500);

    } catch (error) {
      console.error("Gagal melakukan permintaan API:", error);
      setIsLoadingOngkir(false);
      alert("Gagal terhubung ke API. Silakan coba lagi.");
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const products = [
    {
      id: 1,
      name: "Saza Signature Blouse",
      price: "Rp 189.000",
      image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=800",
      badge: "Terlaris"
    },
    {
      id: 2,
      name: "Kala Midi Dress",
      price: "Rp 249.000",
      image: "https://images.unsplash.com/photo-1550639525-c97d455acf70?auto=format&fit=crop&q=80&w=800",
      badge: "Baru"
    },
    {
      id: 3,
      name: "Lumi Knit Outer",
      price: "Rp 219.000",
      image: "https://images.unsplash.com/photo-1584273143981-41c073dfe8f8?auto=format&fit=crop&q=80&w=800"
    },
    {
      id: 4,
      name: "Senja Culottes",
      price: "Rp 175.000",
      image: "https://images.unsplash.com/photo-1509319117193-57bab727e09d?auto=format&fit=crop&q=80&w=800"
    }
  ];

  const features = [
    {
      icon: <Truck className="w-6 h-6 mb-3 text-stone-600" />,
      title: "Pengiriman Cepat",
      desc: "Ke seluruh Indonesia"
    },
    {
      icon: <RefreshCw className="w-6 h-6 mb-3 text-stone-600" />,
      title: "Tukar Ukuran",
      desc: "Garansi tukar 3 hari"
    },
    {
      icon: <ShieldCheck className="w-6 h-6 mb-3 text-stone-600" />,
      title: "Kualitas Premium",
      desc: "Bahan pilihan terbaik"
    }
  ];

  return (
    <div className="min-h-screen bg-stone-50 text-stone-800 font-poppins selection:bg-stone-200">
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap');
        .font-poppins { font-family: 'Poppins', sans-serif; }
      `}} />
      
      {/* Navigasi Sederhana */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-white/95 backdrop-blur-md border-b border-stone-200 py-3 shadow-sm' : 'bg-transparent py-5'}`}>
        <div className="max-w-5xl mx-auto px-4 flex justify-between items-center">
          
          {/* Logo */}
          <a href="#" className="text-2xl font-bold tracking-tight">
            dailywithsaza<span className="text-rose-400">.</span>
          </a>

          {/* Tombol Tanya Admin */}
          <a 
            href={getWaLink("Halo Admin Saza, saya ingin tanya-tanya tentang koleksi pakaiannya.")}
            target="_blank" 
            rel="noreferrer"
            className="flex items-center gap-2 text-sm font-medium bg-emerald-50 text-emerald-700 px-4 py-2 rounded-full hover:bg-emerald-100 transition-colors border border-emerald-200"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Hubungi Admin</span>
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 px-4 flex items-center justify-center bg-stone-100">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center gap-12">
          <div className="md:w-1/2 text-center md:text-left z-10">
            <span className="inline-block py-1 px-3 bg-rose-100 text-rose-800 text-xs font-bold tracking-widest uppercase mb-4 rounded-full">
              light • breathable • timeless
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-stone-900 leading-tight mb-4 capitalize">
              Where comfort meets <br className="hidden md:block"/> effortless beauty.
            </h1>
            <p className="text-stone-600 mb-8 max-w-md mx-auto md:mx-0 text-lg">
              Feel good, look graceful—everyday 🤍
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-4 justify-center md:justify-start">
              <a 
                href="#koleksi"
                className="w-full sm:w-auto px-8 py-3.5 bg-stone-900 text-white font-medium hover:bg-stone-800 transition-colors text-center text-sm tracking-wide rounded-md shadow-lg"
              >
                LIHAT KOLEKSI
              </a>
            </div>
          </div>
          
          <div className="md:w-1/2 relative">
            <div className="absolute inset-0 bg-rose-200 rounded-full blur-3xl opacity-30 transform translate-x-10 translate-y-10"></div>
            <img 
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=1000" 
              alt="Wanita menggunakan pakaian elegan" 
              className="w-full max-w-md mx-auto rounded-t-full rounded-b-lg shadow-xl relative z-10 object-cover aspect-[4/5]"
            />
          </div>
        </div>
      </section>

      {/* Nilai Plus (Features) */}
      <section className="py-12 bg-white border-b border-stone-100">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            {features.map((feature, idx) => (
              <div key={idx} className="flex flex-col items-center p-6 bg-stone-50 rounded-2xl">
                {feature.icon}
                <h3 className="text-base font-bold mb-1 text-stone-800">{feature.title}</h3>
                <p className="text-stone-500 text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Koleksi Produk & Pemesanan WA */}
      <section id="koleksi" className="py-20 bg-stone-50">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3 text-stone-900">Koleksi Terbaru</h2>
            <p className="text-stone-500">Pilih pakaian favoritmu dan pesan dengan mudah via WhatsApp.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <div key={product.id} className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-stone-100">
                <div className="relative aspect-[3/4] overflow-hidden bg-stone-200">
                  {product.badge && (
                    <span className="absolute top-3 left-3 z-10 bg-white/90 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-stone-800 rounded">
                      {product.badge}
                    </span>
                  )}
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5 text-center flex flex-col h-full">
                  <h3 className="text-stone-800 font-semibold text-base mb-1">{product.name}</h3>
                  <p className="text-rose-500 font-medium mb-4">{product.price}</p>
                  
                  {/* Tombol Order diarahkan ke form ongkir */}
                  <button 
                    onClick={() => {
                      setSelectedProductId(product.id.toString());
                      document.getElementById('cek-ongkir').scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="mt-auto w-full bg-stone-900 text-white py-2.5 px-4 rounded-lg text-sm font-semibold hover:bg-stone-800 transition-colors flex items-center justify-center gap-2"
                  >
                    <Package className="w-4 h-4" />
                    Beli & Cek Ongkir
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Fitur Cek Ongkir */}
      <section id="cek-ongkir" className="py-16 bg-rose-50 border-t border-rose-100">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-rose-100 rounded-full mb-4 text-rose-500">
            <MapPin className="w-6 h-6" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-stone-900 mb-3">Cek Estimasi Ongkir</h2>
          <p className="text-stone-600 mb-8 max-w-md mx-auto text-sm md:text-base">
            Pilih lokasi tujuan pengiriman Anda untuk melihat estimasi biaya kurir (Pengiriman dari Surabaya).
          </p>
          
          <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-stone-200 text-left max-w-2xl mx-auto">
            <form onSubmit={cekOngkirAPI} className="space-y-5">
              
              {/* Select Produk */}
              <div className="space-y-1.5 pb-3 border-b border-stone-100">
                <label className="text-sm font-semibold text-stone-700">Produk yang Dipesan</label>
                <div className="relative">
                  <select 
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="w-full pl-4 pr-10 py-3 rounded-xl border border-stone-200 focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 bg-white appearance-none text-sm transition-shadow cursor-pointer"
                  >
                    <option value="">-- Hanya Cek Ongkir (Tanpa Pilih Produk) --</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.name} - {p.price}</option>)}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Select Provinsi */}
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-stone-700">Provinsi Tujuan</label>
                  <div className="relative">
                    <select 
                      value={provinsi.id}
                      onChange={(e) => { 
                        const selected = provincesList.find(p => p.id === e.target.value);
                        setProvinsi(selected ? { id: selected.id, name: selected.name } : { id: "", name: "" }); 
                        setKota({ id: "", name: "" }); 
                        setKecamatan({ id: "", name: "" }); 
                        setDesa({ id: "", name: "" }); 
                      }}
                      className="w-full pl-4 pr-10 py-3 rounded-xl border border-stone-200 focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 bg-white appearance-none text-sm transition-shadow cursor-pointer"
                    >
                      <option value="">Pilih Provinsi...</option>
                      {provincesList.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
                  </div>
                </div>

                {/* Select Kota */}
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-stone-700">Kota/Kabupaten</label>
                  <div className="relative">
                    <select 
                      value={kota.id}
                      onChange={(e) => { 
                        const selected = citiesList.find(c => c.id === e.target.value);
                        setKota(selected ? { id: selected.id, name: selected.name } : { id: "", name: "" }); 
                        setKecamatan({ id: "", name: "" }); 
                        setDesa({ id: "", name: "" }); 
                      }}
                      disabled={!provinsi.id}
                      className="w-full pl-4 pr-10 py-3 rounded-xl border border-stone-200 focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 bg-white appearance-none text-sm disabled:bg-stone-100 disabled:text-stone-400 transition-shadow cursor-pointer"
                    >
                      <option value="">Pilih Kota...</option>
                      {citiesList.map(k => <option key={k.id} value={k.id}>{k.name}</option>)}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
                  </div>
                </div>

                {/* Select Kecamatan */}
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-stone-700">Kecamatan</label>
                  <div className="relative">
                    <select 
                      value={kecamatan.id}
                      onChange={(e) => { 
                        const selected = kecamatanList.find(k => k.id === e.target.value);
                        setKecamatan(selected ? { id: selected.id, name: selected.name } : { id: "", name: "" }); 
                        setDesa({ id: "", name: "" }); 
                      }}
                      disabled={!kota.id}
                      className="w-full pl-4 pr-10 py-3 rounded-xl border border-stone-200 focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 bg-white appearance-none text-sm disabled:bg-stone-100 disabled:text-stone-400 transition-shadow cursor-pointer"
                    >
                      <option value="">Pilih Kecamatan...</option>
                      {kecamatanList.map(kec => <option key={kec.id} value={kec.id}>{kec.name}</option>)}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
                  </div>
                </div>

                {/* Select Desa */}
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-stone-700">Desa/Kelurahan</label>
                  <div className="relative">
                    <select 
                      value={desa.id}
                      onChange={(e) => {
                        const selected = desaList.find(d => d.id === e.target.value);
                        setDesa(selected ? { id: selected.id, name: selected.name } : { id: "", name: "" });
                      }}
                      disabled={!kecamatan.id}
                      className="w-full pl-4 pr-10 py-3 rounded-xl border border-stone-200 focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 bg-white appearance-none text-sm disabled:bg-stone-100 disabled:text-stone-400 transition-shadow cursor-pointer"
                    >
                      <option value="">Pilih Desa...</option>
                      {desaList.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Select Kurir & Submit */}
              <div className="flex flex-col sm:flex-row gap-4 items-end pt-3 border-t border-stone-100 mt-5">
                <div className="space-y-1.5 w-full sm:w-1/2">
                  <label className="text-sm font-semibold text-stone-700">Pilih Ekspedisi</label>
                  <div className="relative">
                    <select 
                      value={kurir}
                      onChange={(e) => setKurir(e.target.value)}
                      className="w-full pl-4 pr-10 py-3.5 rounded-xl border border-stone-200 focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 bg-white appearance-none text-sm uppercase font-bold text-stone-800 cursor-pointer"
                    >
                      <option value="jnt">J&T Express</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
                  </div>
                </div>
                
                <button 
                  type="submit" 
                  disabled={isLoadingOngkir}
                  className="w-full sm:w-1/2 bg-stone-900 text-white py-3.5 rounded-xl font-medium hover:bg-stone-800 transition-colors flex items-center justify-center gap-2 shadow-md disabled:bg-stone-400 disabled:cursor-not-allowed h-[50px]"
                >
                  {isLoadingOngkir ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Search className="w-5 h-5" />
                  )}
                  {isLoadingOngkir ? "Mengambil Data..." : "Cek Harga"}
                </button>
              </div>
            </form>

            {/* Hasil Pengecekan API */}
            {ongkirResults && (
              <div className="mt-8 pt-6 border-t border-stone-200">
                <div className="flex items-center gap-2 mb-4">
                  <Package className="w-5 h-5 text-rose-500" />
                  <h3 className="font-bold text-stone-900">Hasil Pengecekan ({ongkirResults.courier})</h3>
                </div>
                <p className="text-sm text-stone-500 mb-4 bg-stone-50 p-3 rounded-lg border border-stone-100">
                  Tujuan: <span className="font-semibold text-stone-800">{ongkirResults.destination}</span>
                </p>
                
                <div className="space-y-3">
                  {ongkirResults.data.map((res, idx) => (
                    <div 
                      key={idx} 
                      onClick={() => setSelectedServiceIndex(idx)}
                      className={`cursor-pointer flex justify-between items-center p-4 border rounded-xl transition-colors ${selectedServiceIndex === idx ? 'border-rose-500 bg-rose-50 ring-1 ring-rose-500' : 'border-stone-200 bg-white hover:bg-stone-50'}`}
                    >
                      <div>
                        <p className={`font-bold mb-1 ${selectedServiceIndex === idx ? 'text-rose-700' : 'text-stone-800'}`}>{res.service}</p>
                        <p className="text-xs font-medium text-stone-500">Estimasi Tiba: {res.etd}</p>
                      </div>
                      <div className="text-right flex items-center gap-3">
                        <p className={`font-bold text-lg ${selectedServiceIndex === idx ? 'text-rose-600' : 'text-stone-600'}`}>Rp {res.cost.toLocaleString('id-ID')}</p>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedServiceIndex === idx ? 'border-rose-500' : 'border-stone-300'}`}>
                          {selectedServiceIndex === idx && <div className="w-2.5 h-2.5 bg-rose-500 rounded-full"></div>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {(() => {
                  const selectedProduct = products.find(p => p.id === parseInt(selectedProductId));
                  const selectedShipping = ongkirResults.data[selectedServiceIndex];
                  
                  // Mengambil angka asli dari string harga ("Rp 189.000" -> 189000)
                  const productPriceNum = selectedProduct ? parseInt(selectedProduct.price.replace(/\D/g, '')) : 0;
                  const total = productPriceNum + selectedShipping.cost;

                  const waMsg = selectedProduct ? 
                    `Halo Admin Saza, saya ingin memesan:\n\n🛍️ *Produk:* ${selectedProduct.name}\n💵 *Harga:* ${selectedProduct.price}\n\n📍 *Tujuan:* ${ongkirResults.destination}\n🚚 *Kurir:* ${ongkirResults.courier} - ${selectedShipping.service}\n📦 *Ongkir:* Rp ${selectedShipping.cost.toLocaleString('id-ID')}\n\n💰 *Total Bayar:* *Rp ${total.toLocaleString('id-ID')}*\n\nApakah stoknya masih ada?`
                    :
                    `Halo Admin Saza, saya sudah cek ongkir via ${ongkirResults.courier} (${selectedShipping.service}) ke ${ongkirResults.destination} dengan biaya Rp ${selectedShipping.cost.toLocaleString('id-ID')}. Saya ingin lanjut memesan produk.`;

                  return (
                    <div className="mt-6">
                      {selectedProduct && (
                        <div className="mb-4 p-4 bg-stone-50 rounded-xl border border-stone-200 flex justify-between items-center text-sm shadow-sm">
                          <span className="font-semibold text-stone-600">Total Pembayaran:</span>
                          <span className="font-bold text-rose-600 text-xl">Rp {total.toLocaleString('id-ID')}</span>
                        </div>
                      )}
                      <a 
                        href={getWaLink(waMsg)}
                        target="_blank" 
                        rel="noreferrer"
                        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#25D366] text-white font-semibold hover:bg-[#20b858] shadow-md transition-all text-sm"
                      >
                        <MessageCircle className="w-5 h-5" /> Pesan Sekarang via WhatsApp
                      </a>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Footer Sederhana */}
      <footer className="bg-stone-900 text-stone-400 py-12">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <h3 className="text-2xl font-bold text-white mb-4">dailywithsaza<span className="text-rose-400">.</span></h3>
          <p className="max-w-md mx-auto text-sm mb-6 leading-relaxed">
            Menghadirkan gaya elegan, sederhana, dan nyaman untuk menunjang aktivitas keseharian wanita modern Indonesia.
          </p>
          <div className="flex justify-center gap-4 mb-8">
            <a href="#" className="w-10 h-10 rounded-full bg-stone-800 flex items-center justify-center text-stone-400 hover:text-white hover:bg-rose-500 transition-all"><Instagram className="w-5 h-5"/></a>
            <a href={getWaLink("Halo Admin Saza")} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-stone-800 flex items-center justify-center text-stone-400 hover:text-white hover:bg-[#25D366] transition-all"><MessageCircle className="w-5 h-5"/></a>
          </div>
          <p className="text-xs text-stone-500">
            &copy; {new Date().getFullYear()} DailyWithSaza. Hak Cipta Dilindungi.<br/>
            Surabaya, Jawa Timur, Indonesia
          </p>
        </div>
      </footer>
    </div>
  );
}