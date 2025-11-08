import React, { useState, useEffect, useRef, useCallback } from 'react';
import './ImageCarousel.css';

interface ImageCarouselProps {
  images: string[];
  interval?: number; // Intervalo de auto-deslizamiento en ms
}

export default function ImageCarousel({ images, interval = 5000 }: ImageCarouselProps) {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [prevSlideIndex, setPrevSlideIndex] = useState(-1); // Para rastrear la imagen que está saliendo
  const [animatingDirection, setAnimatingDirection] = useState<'left' | 'right'>('left');
  const [isTransitioning, setIsTransitioning] = useState(false); // Indica si una transición está en curso

  const autoSlideTimerRef = useRef<NodeJS.Timeout | null>(null);

  const startTransition = useCallback((newIndex: number, direction: 'left' | 'right') => {
    if (isTransitioning || newIndex === currentSlideIndex) return;

    setIsTransitioning(true);
    setAnimatingDirection(direction);
    setPrevSlideIndex(currentSlideIndex); // La imagen actual se convierte en la que sale
    setCurrentSlideIndex(newIndex); // La nueva imagen se convierte en la actual (entrante)
  }, [isTransitioning, currentSlideIndex]);

  const advanceSlide = useCallback(() => {
    const nextIndex = (currentSlideIndex + 1) % images.length;
    const direction = animatingDirection === 'left' ? 'right' : 'left'; // Alternar dirección
    startTransition(nextIndex, direction);
  }, [currentSlideIndex, images.length, animatingDirection, startTransition]);

  useEffect(() => {
    if (autoSlideTimerRef.current) {
      clearInterval(autoSlideTimerRef.current);
    }
    // Solo establecer el intervalo si no hay una transición en curso
    if (!isTransitioning) {
      autoSlideTimerRef.current = setInterval(advanceSlide, interval);
    }
    return () => {
      if (autoSlideTimerRef.current) {
        clearInterval(autoSlideTimerRef.current);
      }
    };
  }, [advanceSlide, interval, isTransitioning]); // Re-ejecutar efecto si isTransitioning cambia

  const handleEnteringAnimationEnd = useCallback(() => {
    setIsTransitioning(false);
    setPrevSlideIndex(-1); // Limpiar el índice de la imagen anterior una vez que la nueva está completamente en su lugar
  }, []);

  // Determinar las clases para la imagen actual (entrante) y la anterior (saliente)
  const currentSlideClasses = `carousel-image ${isTransitioning ? `enter-${animatingDirection}` : ''}`;
  const prevSlideClasses = `carousel-image exit-${animatingDirection}`;

  return (
    <div className="image-carousel-container">
      <div className="carousel-track">
        {/* Renderizar la imagen anterior si existe y estamos en transición */}
        {isTransitioning && prevSlideIndex !== -1 && (
          <img
            key={`exiting-${prevSlideIndex}-${animatingDirection}`} // Clave única para la imagen saliente
            src={images[prevSlideIndex]}
            alt={`Slide ${prevSlideIndex + 1}`}
            className={prevSlideClasses}
          />
        )}
        {/* Siempre renderizar la imagen actual */}
        <img
          key={`current-${currentSlideIndex}-${animatingDirection}`} // Clave única para la imagen actual
          src={images[currentSlideIndex]}
          alt={`Slide ${currentSlideIndex + 1}`}
          className={currentSlideClasses}
          onAnimationEnd={handleEnteringAnimationEnd}
        />
      </div>
      <div className="carousel-dots">
        {images.map((_, idx) => (
          <span
            key={idx}
            className={`dot ${idx === currentSlideIndex ? 'active' : ''}`}
            onClick={() => {
              if (isTransitioning || idx === currentSlideIndex) return;
              const direction = idx > currentSlideIndex ? 'left' : 'right'; // Dirección para navegación manual
              startTransition(idx, direction);
            }}
          ></span>
        ))}
      </div>
    </div>
  );
}
