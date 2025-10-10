import React, { useState, useEffect, useRef } from 'react';
import { Camera, Bluetooth, MapPin, Volume2, Magnet, Key, Moon, Sun } from 'lucide-react';

const DonKeyLanding = () => {
  const [scrollY, setScrollY] = useState(0);
  const [selectedColor, setSelectedColor] = useState('white');
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [autoRotate, setAutoRotate] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [isPinching, setIsPinching] = useState(false);
  const [initialPinchDistance, setInitialPinchDistance] = useState(0);
  const heroRef = useRef(null);
  const modelRef = useRef(null);
  const modelContainerRef = useRef(null);
  const audioRef = useRef(null);


  //Sound effect for "Play Sound" button
  useEffect(() => {
    // Inisialisasi audio hanya sekali
    audioRef.current = new Audio('/sounds/aahhkk-ahhk-with-echo.mp3');
    audioRef.current.volume = 1.0;
  }, []);

  // Prevent scroll only on 3D model area when using wheel
  useEffect(() => {
    const modelContainer = modelContainerRef.current;
    if (!modelContainer) return;

    const handleWheelEvent = (e) => {
      e.preventDefault();
      e.stopPropagation();
      handleWheelZoom(e);
    };

    // Add passive: false to override browser's default behavior
    modelContainer.addEventListener('wheel', handleWheelEvent, { passive: false });

    return () => {
      modelContainer.removeEventListener('wheel', handleWheelEvent);
    };
  }, [zoom]);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (autoRotate) {
      const interval = setInterval(() => {
        setRotation(prev => ({ x: prev.x, y: (prev.y + 0.5) % 360 }));
      }, 30);
      return () => clearInterval(interval);
    }
  }, [autoRotate]);

  // Mouse/Touch drag handlers
  const handlePointerDown = (e) => {
    // Check if it's a pinch gesture (2 touches)
    if (e.touches && e.touches.length === 2) {
      setIsPinching(true);
      setAutoRotate(false);
      const distance = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      setInitialPinchDistance(distance);
      e.preventDefault();
      return;
    }

    setIsDragging(true);
    setAutoRotate(false);
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    setDragStart({ x: clientX, y: clientY });
    e.preventDefault();
  };

  const handlePointerMove = (e) => {
    // Handle pinch zoom
    if (isPinching && e.touches && e.touches.length === 2) {
      const distance = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const scale = distance / initialPinchDistance;
      setZoom(prev => Math.max(0.5, Math.min(2, prev * scale)));
      setInitialPinchDistance(distance);
      e.preventDefault();
      return;
    }

    if (!isDragging) return;
    
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    const deltaX = clientX - dragStart.x;
    const deltaY = clientY - dragStart.y;
    
    setRotation(prev => ({
      x: (prev.x + deltaY * 0.3) % 360,
      y: (prev.y + deltaX * 0.5) % 360
    }));
    
    setDragStart({ x: clientX, y: clientY });
    e.preventDefault();
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    setIsPinching(false);
    setTimeout(() => setAutoRotate(true), 2000);
  };

  // Wheel zoom handler - now called from useEffect listener
  const handleWheelZoom = (e) => {
    const delta = e.deltaY * -0.002;
    setZoom(prev => Math.max(0.5, Math.min(2, prev + delta)));
    setAutoRotate(false);
    setTimeout(() => setAutoRotate(true), 1000);
  };

  // Global event listeners for drag
  useEffect(() => {
    if (isDragging || isPinching) {
      const handleMove = (e) => handlePointerMove(e);
      const handleUp = () => handlePointerUp();
      
      window.addEventListener('mousemove', handleMove);
      window.addEventListener('mouseup', handleUp);
      window.addEventListener('touchmove', handleMove, { passive: false });
      window.addEventListener('touchend', handleUp);
      
      return () => {
        window.removeEventListener('mousemove', handleMove);
        window.removeEventListener('mouseup', handleUp);
        window.removeEventListener('touchmove', handleMove);
        window.removeEventListener('touchend', handleUp);
      };
    }
  }, [isDragging, isPinching, dragStart.x, dragStart.y, initialPinchDistance]);

  const colors = {
    white: { bg: '#E8E8ED', accent: '#CACAD0', text: 'Putih' },
    black: { bg: '#2D2D2F', accent: '#1D1D1F', text: 'Hitam' },
    blue: { bg: '#5A9FDB', accent: '#4A7FB8', text: 'Biru' }
  };

  const features = [
    {
      icon: <Bluetooth className="w-8 h-8" />,
      title: "Bluetooth Connection",
      description: "Terhubung real-time ke smartphone untuk pelacakan akurat"
    },
    {
      icon: <Volume2 className="w-8 h-8" />,
      title: "Sound Alert",
      description: "Bunyi beep membantu menemukan barang dengan cepat"
    },
    {
      icon: <MapPin className="w-8 h-8" />,
      title: "Last Location",
      description: "Tampilkan lokasi terakhir di peta saat koneksi terputus"
    },
    {
      icon: <Magnet className="w-8 h-8" />,
      title: "Magnetic Back",
      description: "Magnet kuat untuk menempel pada benda logam"
    },
    {
      icon: <Key className="w-8 h-8" />,
      title: "Keychain Loop",
      description: "Lubang stainless untuk dikaitkan ke kunci motor"
    },
    {
      icon: <Camera className="w-8 h-8" />,
      title: "Smart Cover",
      description: "Penutup magnet opsional untuk fleksibilitas maksimal"
    }
  ];

  const opacity = Math.max(0, 1 - scrollY / 400);
  const scale = Math.max(0.7, 1 - scrollY / 1000);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  // Dynamic styles based on darkMode
  const bgPrimary = darkMode ? '#111827' : '#FFFFFF';
  const bgSecondary = darkMode ? '#1F2937' : '#F9FAFB';
  const textPrimary = darkMode ? '#FFFFFF' : '#111827';
  const textSecondary = darkMode ? '#9CA3AF' : '#6B7280';
  const borderColor = darkMode ? '#374151' : '#E5E7EB';
  const cardBg = darkMode ? '#1F2937' : '#FFFFFF';
  const navBg = darkMode ? 'rgba(31, 41, 55, 0.8)' : 'rgba(255, 255, 255, 0.8)';

  return (
    <div 
      style={{ 
        backgroundColor: bgPrimary, 
        color: textPrimary,
        transition: 'background-color 0.5s ease, color 0.5s ease'
      }} 
      className="font-sans overflow-x-hidden min-h-screen"
    >
      {/* Navigation */}
      <nav 
        className="fixed top-0 w-full backdrop-blur-xl z-50"
        style={{
          backgroundColor: navBg,
          borderBottom: `1px solid ${borderColor}`,
          transition: 'all 0.5s ease'
        }}
      >
        <div className="max-w-7xl mx-auto  px-6 py-3 sm:py-4 lg:py-8 flex justify-between items-center">
          <div className="text-3xl font-bold tracking-tight" style={{ color: textPrimary }}>
            DonKey
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden md:flex space-x-8 text-medium font-medium">
              <a href="#showcase" className="hover:text-blue-500 transition" style={{ color: textPrimary }}>Showcase</a>
              <a href="#features" className="hover:text-blue-500 transition" style={{ color: textPrimary }}>Features</a>
              <a href="#howto" className="hover:text-blue-500 transition" style={{ color: textPrimary }}>How It Works</a>
              <a href="#buy" className="hover:text-blue-500 transition" style={{ color: textPrimary }}>Buy</a>
            </div>
            
            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className="relative w-16 h-8 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              style={{
                backgroundColor: darkMode ? '#4B5563' : '#D1D5DB',
                boxShadow: darkMode ? '0 2px 8px rgba(59, 130, 246, 0.3)' : '0 2px 8px rgba(0, 0, 0, 0.1)'
              }}
              aria-label="Toggle Dark Mode"
            >
              <div 
                className="absolute top-1 w-6 h-6 rounded-full shadow-lg transform transition-all duration-300 flex items-center justify-center"
                style={{
                  left: darkMode ? 'calc(100% - 28px)' : '4px',
                  backgroundColor: darkMode ? '#1F2937' : '#FFFFFF'
                }}
              >
                {darkMode ? (
                  <Moon className="w-4 h-4 text-blue-400" />
                ) : (
                  <Sun className="w-4 h-4 text-yellow-500" />
                )}
              </div>
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section 
        id="showcase"
        ref={heroRef}
        className="relative min-h-screen flex flex-col items-center justify-center px-6 pt-20"
        style={{ 
          opacity, 
          transform: `scale(${scale})`,
          backgroundColor: bgPrimary,
          transition: 'background-color 0.5s ease'
        }}
      >
        <div className="text-center mb-12 space-y-4 pointer-events-none">
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-tight" style={{ color: textPrimary }}>
            Never lose what matters
          </h1>
          <p className="text-xl md:text-2xl max-w-2xl mx-auto" style={{ color: textSecondary }}>
            DonKey keeps your essentials within reach.
          </p>
        </div>

        {/* 3D Product Mockup */}
        <div 
          ref={modelContainerRef}
          className="relative w-80 h-80 md:w-96 md:h-96 mb-8"
          style={{
            cursor: isDragging ? 'grabbing' : 'grab',
            touchAction: 'none'
          }}
          onMouseDown={handlePointerDown}
          onTouchStart={handlePointerDown}
        >
          <div 
            className="absolute inset-0 rounded-full transition-all duration-700"
            style={{
              background: `radial-gradient(circle, ${colors[selectedColor].accent}40 0%, transparent 70%)`,
              transform: `rotate(${rotation.y}deg)`
            }}
          />
          <div 
            ref={modelRef}
            className="absolute inset-0 flex items-center justify-center select-none pointer-events-none"
            style={{ 
              transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg) scale(${zoom})`,
              transformStyle: 'preserve-3d',
              transition: isDragging || isPinching ? 'none' : 'transform 0.1s ease-out'
            }}
          >
            {/* Main Tag Body - Rounded Square */}
            <div 
              className="relative shadow-2xl flex items-center justify-center"
              style={{ 
                width: '220px',
                height: '220px',
                backgroundColor: colors[selectedColor].bg,
                borderRadius: '32px',
                boxShadow: `
                  0 30px 60px -15px ${colors[selectedColor].accent}90,
                  inset 0 2px 4px rgba(255, 255, 255, 0.3),
                  inset 0 -2px 4px rgba(0, 0, 0, 0.2)
                `,
                transform: 'translateZ(15px)',
                border: `2px solid ${colors[selectedColor].accent}40`
              }}
            >
              {/* Central Button/Circle */}
              <div 
                className="absolute rounded-full"
                style={{
                  width: '68px',
                  height: '68px',
                  top: '20%',
                  right: '10px',
                  transform: 'translateY(-50%) translateZ(3px)',
                  background: `linear-gradient(135deg, ${colors[selectedColor].accent}60, ${colors[selectedColor].accent}40)`,
                  border: `3px solid ${colors[selectedColor].accent}80`,
                  boxShadow: 'inset 0 2px 8px rgba(255, 255, 255, 0.15), 0 2px 8px rgba(0, 0, 0, 0.1)'
                }}
              />

              {/* Inner Rectangle Detail */}
              <div 
                className="absolute"
                style={{
                  width: '110px',
                  height: '140px',
                  top: '40px',
                  left: '28px',
                  borderRadius: '16px',
                  background: `linear-gradient(180deg, ${colors[selectedColor].accent}30, ${colors[selectedColor].accent}20)`,
                  border: `2px solid ${colors[selectedColor].accent}50`,
                  transform: 'translateZ(2px)',
                  boxShadow: 'inset 0 2px 4px rgba(255, 255, 255, 0.1)'
                }}
              />
              
              {/* Keychain Hole */}
              <div 
                className="absolute rounded-full"
                style={{
                  bottom: '10px',
                  left: '10px',
                  width: '20px',
                  height: '20px',
                  background: 'radial-gradient(circle, rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0.1))',
                  border: `3px solid ${colors[selectedColor].accent}90`,
                  boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.3), 0 2px 4px rgba(255, 255, 255, 0.2)',
                  transform: 'translateZ(3px)'
                }}
              >
                <div 
                  className="absolute rounded-full"
                  style={{
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: '10px',
                    height: '10px',
                    background: 'rgba(255, 255, 255, 1)',
                    boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.5)'
                  }}
                />
              </div>

              {/* Logo Text */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span 
                  className="text-xs font-bold opacity-20"
                  style={{
                    color: selectedColor === 'black' ? '#FFFFFF' : '#000000',
                    textShadow: selectedColor === 'black' ?
                      '0 1px 2px rgba(184, 184, 184, 1)' :
                      '0 1px 2px rgba(0, 0, 0, 0.1)',
                    transform: 'translateZ(2px)'
                  }}
                >
                  DonKey
                </span>
              </div>
            </div>

            {/* Side/Depth Layer 1 */}
            <div 
              className="absolute"
              style={{
                width: '220px',
                height: '220px',
                borderRadius: '32px',
                backgroundColor: colors[selectedColor].accent,
                transform: 'translateZ(5px)',
                opacity: 0.5,
                filter: 'blur(1px)'
              }}
            />

            {/* Side/Depth Layer 2 */}
            <div 
              className="absolute"
              style={{
                width: '220px',
                height: '220px',
                borderRadius: '32px',
                backgroundColor: colors[selectedColor].accent,
                transform: 'translateZ(-5px)',
                opacity: 0.4,
                filter: 'blur(2px)'
              }}
            />
          </div>
        </div>


        {/* Color Selector */}
        <div className="flex gap-4 mb-8 pointer-events-auto">
          {Object.entries(colors).map(([key, value]) => (
            <button
              key={key}
              onClick={() => setSelectedColor(key)}
              className="w-12 h-12 rounded-full border-2 transition-all"
              style={{
                backgroundColor: value.bg,
                borderColor: selectedColor === key ? '#3B82F6' : borderColor,
                transform: selectedColor === key ? 'scale(1.1)' : 'scale(1)',
                boxShadow: selectedColor === key ? '0 0 0 4px rgba(59, 130, 246, 0.2)' : 'none'
              }}
              aria-label={value.text}
            />
          ))}
        </div>

        <p className="text-sm pointer-events-none" style={{ color: textSecondary }}>
          3.5 cm × 3.5 cm × 0.6 cm • Premium Matte Finish
        </p>
      </section>

      {/* Features Section */}
      <section 
        id="features" 
        className="py-24"
        style={{
          backgroundColor: bgSecondary,
          transition: 'background-color 0.5s ease'
        }}
      >
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-16" style={{ color: textPrimary }}>
            Designed for everyday
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <div 
                key={idx}
                className="p-8 rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2"
                style={{
                  backgroundColor: cardBg,
                  border: `1px solid ${borderColor}`,
                  animation: `fadeInUp 0.6s ease-out ${idx * 0.1}s both`
                }}
              >
                <div className="text-blue-500 mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold mb-2" style={{ color: textPrimary }}>{feature.title}</h3>
                <p style={{ color: textSecondary }}>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section 
        id="howto" 
        className="py-24"
        style={{
          backgroundColor: bgPrimary,
          transition: 'background-color 0.5s ease'
        }}
      >
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-16" style={{ color: textPrimary }}>
            How it works
          </h2>
          
          {/* Desktop View - Horizontal */}
          <div className="hidden md:flex items-start justify-center gap-4">
            {['Attach Tag', 'Connect Bluetooth', 'Track Real-time', 'Find Anywhere'].map((step, idx) => (
              <React.Fragment key={idx}>
                <div className="flex flex-col items-center" style={{ flex: '0 0 180px' }}>
                  <div 
                    className="w-20 h-20 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-xl mb-4"
                    style={{
                      boxShadow: darkMode ? '0 10px 30px rgba(59, 130, 246, 0.3)' : '0 10px 30px rgba(59, 130, 246, 0.2)'
                    }}
                  >
                    {idx + 1}
                  </div>
                  <h3 className="font-semibold text-lg mb-2 text-center" style={{ color: textPrimary }}>{step}</h3>
                  <p className="text-sm text-center" style={{ color: textSecondary }}>
                    {idx === 0 && "Kaitkan DonKey ke barang penting"}
                    {idx === 1 && "Hubungkan ke aplikasi via Bluetooth"}
                    {idx === 2 && "Pantau lokasi barang secara real-time"}
                    {idx === 3 && "Lihat lokasi terakhir di peta"}
                  </p>
                </div>
                
                {/* Connecting Line */}
                {idx < 3 && (
                  <div className="flex items-center" style={{ flex: '0 0 80px', paddingTop: '40px' }}>
                    <div 
                      style={{ 
                        width: '100%', 
                        height: '3px', 
                        background: darkMode ? '#60A5FA' : '#3B82F6',
                        borderRadius: '2px'
                      }} 
                    />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Mobile View - Vertical */}
          <div className="md:hidden flex flex-col items-center gap-6">
            {['Attach Tag', 'Connect Bluetooth', 'Track Real-time', 'Find Anywhere'].map((step, idx) => (
              <React.Fragment key={idx}>
                <div className="flex flex-col items-center max-w-xs">
                  <div 
                    className="w-20 h-20 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-xl mb-4"
                    style={{
                      boxShadow: darkMode ? '0 10px 30px rgba(59, 130, 246, 0.3)' : '0 10px 30px rgba(59, 130, 246, 0.2)'
                    }}
                  >
                    {idx + 1}
                  </div>
                  <h3 className="font-semibold text-lg mb-2 text-center" style={{ color: textPrimary }}>{step}</h3>
                  <p className="text-sm text-center" style={{ color: textSecondary }}>
                    {idx === 0 && "Kaitkan DonKey ke barang penting"}
                    {idx === 1 && "Hubungkan ke aplikasi via Bluetooth"}
                    {idx === 2 && "Pantau lokasi barang secara real-time"}
                    {idx === 3 && "Lihat lokasi terakhir di peta"}
                  </p>
                </div>
                
                {/* Vertical Connecting Line */}
                {idx < 3 && (
                  <div className="flex justify-center">
                    <div 
                      style={{ 
                        width: '3px', 
                        height: '40px', 
                        background: darkMode ? '#60A5FA' : '#3B82F6',
                        borderRadius: '2px'
                      }} 
                    />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section 
        className="py-24"
        style={{
          backgroundColor: bgSecondary,
          transition: 'background-color 0.5s ease'
        }}
      >
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-8" style={{ color: textPrimary }}>
            Find My Tag
          </h2>
          <p className="text-center mb-12 max-w-2xl mx-auto" style={{ color: textSecondary }}>
            Lihat lokasi terakhir barang Anda di peta interaktif dengan akurasi tinggi
          </p>
          <div 
            className="rounded-3xl shadow-2xl overflow-hidden transition-all duration-500"
            style={{
              backgroundColor: cardBg,
              border: `1px solid ${borderColor}`
            }}
          >
            <div 
              className="relative h-96 flex items-center justify-center"
              style={{
                background: darkMode 
                  ? 'linear-gradient(to bottom right, rgba(30, 64, 175, 0.2), rgba(30, 58, 138, 0.2))'
                  : 'linear-gradient(to bottom right, #DBEAFE, #BFDBFE)'
              }}
            >
              <MapPin className="w-16 h-16 text-blue-500 animate-bounce" />
              <div 
                className="absolute inset-0" 
                style={{
                  backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(59, 130, 246, 0.1) 0%, transparent 50%)',
                  backgroundSize: '50px 50px'
                }} 
              />
            </div>
            <div className="p-8 flex flex-col md:flex-row justify-between items-center gap-4">
              <div>
                <p className="text-sm" style={{ color: textSecondary }}>Last seen</p>
                <p className="font-semibold text-lg" style={{ color: textPrimary }}>Jakarta, Indonesia</p>
                <p className="text-sm" style={{ color: textSecondary }}>2 minutes ago</p>
              </div>
              <button 
                onClick={() => {
                  if (!isPlaying) {
                    audioRef.current.play();
                    setIsPlaying(true);
                    audioRef.current.onended = () => setIsPlaying(false);
                  } else {
                    audioRef.current.pause();
                    audioRef.current.currentTime = 0;
                    setIsPlaying(false);
                  }
                }}
                className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-4 rounded-full font-semibold flex items-center gap-2 transition-all shadow-lg hover:shadow-xl"
              >
                <Volume2 className={isPlaying ? 'animate-pulse' : ''} />
                {isPlaying ? 'Playing Sound...' : 'Play Sound'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section 
        id="buy" 
        className="py-32 text-white"
        style={{
          background: darkMode 
            ? 'linear-gradient(to bottom right, #1E40AF, #1E3A8A)'
            : 'linear-gradient(to bottom right, #3B82F6, #1D4ED8)'
        }}
      >
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-5xl md:text-6xl font-bold mb-6">
            Ready to never lose again?
          </h2>
          <p className="text-xl mb-12 opacity-90">
            Pre-order DonKey sekarang dan dapatkan diskon early bird 30%
          </p>
          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <button className="bg-white text-blue-600 px-10 py-5 rounded-full font-bold text-lg hover:bg-gray-100 transition-all shadow-2xl hover:scale-105">
              Pre-Order Now - Rp 1XX.XXX
            </button>
            <button className="bg-transparent border-2 border-white px-10 py-5 rounded-full font-bold text-lg hover:bg-white/10 transition-all">
              Learn More
            </button>
          </div>
          <p className="text-sm mt-8 opacity-75">Free shipping • 1-year warranty • 30-day returns</p>
        </div>
      </section>

      {/* Footer */}
      <footer 
        className="py-12"
        style={{
          backgroundColor: darkMode ? '#000000' : '#111827',
          color: darkMode ? '#6B7280' : '#9CA3AF',
          transition: 'background-color 0.5s ease'
        }}
      >
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="text-2xl font-bold text-white mb-4">DonKey</div>
          <p className="text-sm mb-4">Premium Smart Tracker for Your Essentials</p>
          <p className="text-xs">© 2025 DonKey. All rights reserved.</p>
        </div>
      </footer>

      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1) translateZ(5px);
          }
          50% {
            opacity: 0.7;
            transform: scale(1.1) translateZ(5px);
          }
        }
      `}</style>
    </div>
  );
};

export default DonKeyLanding;