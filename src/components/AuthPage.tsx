import { useState, useEffect } from 'react';
import './AuthPage.css';

interface FormData {
  nombre?: string;
  email: string;
  password: string;
  confirmPassword?: string;
}

interface FormErrors {
  nombre?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

interface AuthPageProps {
  onLoginSuccess: (user: { nombre: string; email: string }) => void;
}

export default function AuthPage({ onLoginSuccess }: AuthPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);
  const [formData, setFormData] = useState<FormData>({
    nombre: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isVisible, setIsVisible] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showRegistrationSuccess, setShowRegistrationSuccess] = useState(false); // Nuevo estado para el mensaje de éxito

  const images = [
    '/assets/transicion1.jpg',
    '/assets/transicion2.jpg',
    '/assets/transicion3.jpg',
    '/assets/transicion4.jpg'
  ];

  useEffect(() => {
    setIsVisible(true);
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % images.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [images.length]);

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!isLogin && !formData.nombre?.trim()) {
      newErrors.nombre = 'El nombre es requerido';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'El email es requerido';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Email inválido';
    }

    if (!formData.password) {
      newErrors.password = 'La contraseña es requerida';
    } else if (formData.password.length < 6) {
      newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
    }

    if (!isLogin) {
      if (!formData.confirmPassword) {
        newErrors.confirmPassword = 'Confirma tu contraseña';
      } else if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Las contraseñas no coinciden';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);

    if (validateForm()) {
      setIsLoading(true);
      if (isLogin) {
        try {
          const response = await fetch(`http://localhost:3001/users?email=${formData.email}&password=${formData.password}`);
          if (!response.ok) {
            throw new Error('Error en el servidor. Inténtalo de nuevo.');
          }
          const users = await response.json();
          if (users.length > 0) {
            // alert('Inicio de sesión exitoso'); // Eliminado
            onLoginSuccess({ nombre: users[0].nombre, email: users[0].email });
          } else {
            setApiError('Email o contraseña incorrectos.');
          }
        } catch (error) {
          setApiError('No se pudo conectar con el servidor. Verifica que esté corriendo.');
        } finally {
          setIsLoading(false);
        }
      } else {
        try {
          const checkUserResponse = await fetch(`http://localhost:3001/users?email=${formData.email}`);
          const existingUsers = await checkUserResponse.json();

          if (existingUsers.length > 0) {
            setApiError('Este correo electrónico ya está registrado.');
            setIsLoading(false);
            return;
          }

          const newUser = {
            nombre: formData.nombre,
            email: formData.email,
            password: formData.password,
          };

          const createUserResponse = await fetch('http://localhost:3001/users', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(newUser),
          });

          if (!createUserResponse.ok) {
            throw new Error('No se pudo crear el usuario.');
          }

          // alert('Registro exitoso. Ahora puedes iniciar sesión.'); // Eliminado
          setShowRegistrationSuccess(true); // Mostrar mensaje de éxito
          setTimeout(() => {
            setShowRegistrationSuccess(false); // Ocultar mensaje
            setIsLogin(true); // Cambiar a la vista de inicio de sesión
            setFormData({ nombre: '', email: '', password: '', confirmPassword: '' });
            setErrors({});
          }, 3500); // Duración total de la animación (0.5s entrada + 2.5s visible + 0.5s salida)

        } catch (error) {
          setApiError('Ocurrió un error durante el registro.');
        } finally {
          setIsLoading(false);
        }
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const toggleForm = () => {
    setIsLogin(!isLogin);
    setFormData({ nombre: '', email: '', password: '', confirmPassword: '' });
    setErrors({});
    setApiError(null);
    setShowRegistrationSuccess(false); // Asegurarse de ocultar el mensaje si se cambia de formulario
  };

  return (
    <div className={`auth-container ${isVisible ? 'visible' : ''}`}>
      {showRegistrationSuccess && (
        <div className="registration-success-message">
          Registro exitoso
        </div>
      )}
      <div className="auth-card">
        <div className="logo-container">
          <img src="/assets/logo.png" alt="Crece +Perú Logo" className="logo" />
        </div>

        <h2 className="auth-title">{isLogin ? 'Iniciar Sesión' : 'Crear Cuenta'}</h2>
        <p className="auth-subtitle">
          {isLogin ? 'Bienvenido de nuevo' : 'Únete a Crece +Perú'}
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          {!isLogin && (
            <div className="form-group">
              <input
                type="text"
                name="nombre"
                placeholder="Nombre completo"
                value={formData.nombre}
                onChange={handleInputChange}
                className={errors.nombre ? 'error' : ''}
              />
              {errors.nombre && <span className="error-message">{errors.nombre}</span>}
            </div>
          )}

          <div className="form-group">
            <input
              type="email"
              name="email"
              placeholder="Correo electrónico"
              value={formData.email}
              onChange={handleInputChange}
              className={errors.email ? 'error' : ''}
            />
            {errors.email && <span className="error-message">{errors.email}</span>}
          </div>

          <div className="form-group">
            <input
              type="password"
              name="password"
              placeholder="Contraseña"
              value={formData.password}
              onChange={handleInputChange}
              className={errors.password ? 'error' : ''}
            />
            {errors.password && <span className="error-message">{errors.password}</span>}
          </div>

          {!isLogin && (
            <div className="form-group">
              <input
                type="password"
                name="confirmPassword"
                placeholder="Confirmar contraseña"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className={errors.confirmPassword ? 'error' : ''}
              />
              {errors.confirmPassword && (
                <span className="error-message">{errors.confirmPassword}</span>
              )}
            </div>
          )}
          
          {apiError && <p className="error-message api-error">{apiError}</p>}

          <button type="submit" className="submit-button" disabled={isLoading}>
            {isLoading ? 'Procesando...' : (isLogin ? 'Iniciar Sesión' : 'Registrarse')}
          </button>
        </form>

        <div className="auth-toggle">
          <p>
            {isLogin ? '¿No tienes una cuenta?' : '¿Ya tienes una cuenta?'}
            <button onClick={toggleForm} className="toggle-button">
              {isLogin ? 'Regístrate' : 'Inicia Sesión'}
            </button>
          </p>
        </div>
      </div>

      <div className="carousel-container">
        {images.map((image, index) => (
          <div
            key={index}
            className={`carousel-image ${index === currentImage ? 'active' : ''}`}
            style={{ backgroundImage: `url(${image})` }}
          />
        ))}
      </div>
    </div>
  );
}
