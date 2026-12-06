import { createBrowserRouter, createRoutesFromElements, Route, RouterProvider } from 'react-router-dom'
import Login from '../features/auth/LoginPage'
import ProtectedRoute from '../features/auth/ProtectedRoute'
import Pacientes from '../features/pacientes/PacientesPage'
import AppHeader from './layout/AppHeader'
import Unidades from '../features/unidades/UnidadesPage'
import Origens from '../features/origens/OrigensPage'
import Sobre from '../features/sobre/SobrePage'
import PacientesAlta from '../features/pacientes/PacientesAltaPage'
import NotFound from './NotFoundPage'
import Unidade from '../features/unidades/UnidadePage'
import Paciente from '../features/paciente/PacientePage'
import PacientesUrgencia from '../features/pacientes/PacientesUrgenciaPage'
import ErroRota from './layout/ErroRota'
import Plantao from '../features/plantao/PlantaoPage'

const router = createBrowserRouter(
    createRoutesFromElements(
        <>
            <Route path="/" element={<ProtectedRoute children={<AppHeader />} />} errorElement={<ErroRota />} >
                <Route path="" element={<Pacientes />} />
                <Route path="pacientes/alta" element={<PacientesAlta />} />
                <Route path="pacientes/urgencia" element={<PacientesUrgencia />} />
                <Route path="plantao" element={<Plantao />} />
                <Route path="pacientes/:id" element={<Paciente />} />
                <Route path="unidades" element={<Unidades />} />
                <Route path="origens" element={<Origens />} />
                <Route path="unidades/:id" element={<Unidade />} />
                <Route path="sobre" element={<Sobre />} />
                <Route path="*" element={<NotFound />} />
            </Route>
            <Route path="/login" element={<Login />} errorElement={<ErroRota />} />
            <Route path="*" element={<NotFound />} />
        </>
    ),
    { basename: '/' }
);

const SbarRoutes = () => {
    return <RouterProvider router={router} />
}

export default SbarRoutes
