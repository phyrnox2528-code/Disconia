import { Link } from 'react-router-dom';

import '../styles/notFound.css';

export default function NotFound({ user }) {

    return (

        <main className="not-found">

            <h1>404</h1>

            <h2>Página no encontrada</h2>

            <p>
                La página que estás buscando no existe
                o fue eliminada.
            </p>

            <Link
                className="not-found-button"
                to={user ? '/' : '/login'}
            >

                {user
                    ? 'Volver al dashboard'
                    : 'Iniciar sesión'}

            </Link>

        </main>
    );
}