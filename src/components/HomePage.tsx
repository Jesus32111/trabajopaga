import './HomePage.css';
import ChatWidget from './ChatWidget';
import ImageCarousel from './ImageCarousel'; // Importar el nuevo componente

interface HomePageProps {
  user: {
    nombre: string;
    email: string;
  };
  onLogout: () => void;
}

export default function HomePage({ user, onLogout }: HomePageProps) {
  const carouselImages = [
    "https://images.pexels.com/photos/3184433/pexels-photo-3184433.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2", // Colaboración en equipo
    "https://images.pexels.com/photos/3184360/pexels-photo-3184360.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2", // Reunión
    "https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2", // Trabajo con laptop
    "https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2", // Brainstorming
  ];

  return (
    <div className="homepage-container">
      <header className="homepage-header">
        <img src="/assets/logo.png" alt="Crece +Perú Logo" className="homepage-logo" />
        <div className="user-info">
          <span>{user.nombre}</span>
          <button onClick={onLogout} className="logout-button">Cerrar Sesión</button>
        </div>
      </header>
      <main className="homepage-main">
        <h1>Bienvenido de nuevo, {user.nombre.split(' ')[0]}!</h1>
        <p>Este es tu panel principal. Pronto agregaremos más funcionalidades.</p>
        <ImageCarousel images={carouselImages} /> {/* Integrar el carrusel de imágenes */}
      </main>
      <ChatWidget />
    </div>
  );
}
