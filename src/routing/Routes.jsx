import { BrowserRouter, Routes, Route } from 'react-router-dom';

import DashboardLayout from '../layout/Layout';
import ProtectedRoute from './ProtectedRoute';

// ==========================================
// CALENDARIO GENERAL
// ==========================================
import MainCalendarPage from '../pages/MainCalendarPage';

// ==========================================
// VISITAS GRUPALES
// ==========================================
import GroupVisitsPage from '../pages/GroupVisitsPage';
import GroupVisitDetailsPage from '../pages/GroupVisitDetailsPage';
import SelfGuidedDetailsPage from '../pages/SelfGuidedDetailsPage';
import ReprogramGuidedTourPage from '../pages/ReprogramGuidedTourPage';
import ReprogramSelfGuidedTourPage from '../pages/ReprogramSelfGuidedTourPage';
import { GuidedTourFormPage } from '../pages/GuidedTourFormPage';
import GroupVisitConfigurationPage from '../pages/GroupVisitConfigurationPage';
import GuidedVisitsConfiguration from '../components/education/groupVisitConfiguration/GroupVisitConfiguration';
import SelfGuidedVisitsConfiguration from '../components/education/groupVisitConfiguration/Self-GuidedVisitConfiguration';

// ==========================================
// EVENTOS Y MUESTRAS
// ==========================================
import EventsActivitiesPage from '../pages/EventsActivitiesPage';
import EventFormPage from '../pages/EventFormPage';
import EventDetailsPage from '../pages/EventDetailsPage';
import ReprogramEventPage from '../pages/ReprogramEventPage';
import ExhibitionPage from '../pages/ExhibitionPage';
import ExhibitionFormPage from '../pages/ExhibitionFormPage';
import MuestraDetailsPage from '../pages/DetallesMuestraPage';
import ReprogramarMuestraPage from '../pages/ReprogramarMuestraPage';

// ==========================================
// PROPUESTAS DE EVENTOS Y MUESTRAS
// ==========================================
import EventProposalPage from '../pages/EventProposalPage';
import EventProposalFormPage from '../pages/EventProposalFormPage';
import ExhibitionProposalFormPage from '../pages/ExhibitionProposalFormPage';
import PropuestaMuestraDetallesPage from '../pages/PropuestaMuestraDetalle';
import PropuestaEventoDetallesPage from '../pages/PropuestaEventoDetallesPage';

// ==========================================
// EDUCACIÓN - ACTIVIDADES EDUCATIVAS
// ==========================================
import EducationPage from '../pages/EducationPage';
import ActividadEducativaFormPage from '../pages/ActividadEducativaFormPage';
import ActividadEducativaDetailsPage from '../pages/ActividadEducativaDetailsPage';
import ReprogramActividadEducativaPage from '../pages/ReprogramarActividadEducativaPage';
import EducationalActivitiesByProjectPage from '../pages/EducationalActivitiesReportPage';
// ==========================================
// GUÍAS Y DISPONIBILIDAD
// ==========================================
import GuidesPage from '../pages/GuidesPage';
import GuideDetailsPage from '../pages/GuiaDetailsPage';
import RegistrarGuiaPage from '../pages/RegistrarGuiaPage';
import ActualizarGuiaPage from '../pages/ActualizarGuiaPage';
import GuideAvailabilityPage from '../pages/GuideAvailabilityPage';
import RegistrarAusenciaGuiaPage from '../pages/RegistrarAusenciaGuiaPage';

// ==========================================
// REPORTES
// ==========================================
import ReportsPage from '../pages/ReportsPage';
import GroupVisitsReportPage from '../pages/GroupVisitsReportPage';
import EventReportPage from '../pages/EventReportPage';

// ==========================================
// CONFIGURACIÓN DEL MUSEO
// ==========================================
import MuseumHoursPage from '../pages/MuseumHoursPage';
import ClosyngFormPage from '../pages/ClosyngDayFormPage';

// ==========================================
// SALAS Y RECURSOS
// ==========================================
import RoomsAndResourcesPage from '../pages/RoomsAndResourcesPage';
import CreateRoomPage from '../pages/CreateRoomPage';
import CreateResourcePage from '../pages/CreateResourcePage';

// ==========================================
// ADMINISTRACIÓN DE USUARIOS Y PERSONAL
// ==========================================
import UserManagementPage from '../pages/AdminitracionUsuarioPage';
import PersonalMuseoDetailPage from '../pages/PersonalMuseoDetailPage';
import EditPersonalMuseoPage from '../pages/EditPersonalMuseoPage';
import CambiarEmailPage from '../pages/CambiarEmailPage';
import RegistrarUsuarioPage from '../pages/RegistrarUsuarioPage';
import CuentaPage from '../pages/usuarios/CuentaPage';
import CambiarContraseñaPage from '../pages/usuarios/CambiarContraseñaPage';

// ==========================================
// RUTAS PÚBLICAS
// ==========================================
import { LoginPage } from '../pages/LoginPage';
import ConfirmUser from '../pages/ConfirmUserPage';
import ConfirmChangeEmailPage from '../pages/ConfirmChangeEmailPage';
import CompletarFormularioEventoPage from '../pages/CompletarFormularioEventoPage';
import CompletarMuestraPage from '../pages/CompletarMuestraPage';
import AccessDeniedPage from '../pages/AccessDeniedPage';

export const RoutesApp = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* ========================================== */}
        {/* RUTAS PROTEGIDAS POR AUTENTICACIÓN */}
        {/* ========================================== */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/mi-cuenta" element={<CuentaPage />} />
            <Route
              path="/mi-cuenta/cambiar-email"
              element={<CuentaPage action="email" />}
            />
            <Route
              path="/mi-cuenta/cambiar-contraseña"
              element={<CambiarContraseñaPage />}
            />

            {/* CALENDARIO GENERAL */}
            <Route path="/" element={<MainCalendarPage />} />

            {/* ====================================== */}
            {/* VISITAS GRUPALES */}
            {/* ====================================== */}

            {/* La pantalla muestra visitas guiadas y autoguiadas */}
            <Route
              element={
                <ProtectedRoute
                  permissions={['GuidedVisits.View', 'SelfGuidedVisits.View']}
                />
              }
            >
              <Route path="/groupVisits" element={<GroupVisitsPage />} />
            </Route>

            <Route element={<ProtectedRoute permission="GuidedVisits.View" />}>
              <Route
                path="/groupVisits/:id"
                element={<GroupVisitDetailsPage />}
              />
            </Route>

            <Route
              element={<ProtectedRoute permission="SelfGuidedVisits.View" />}
            >
              <Route
                path="/selfGuidedVisits/:id"
                element={<SelfGuidedDetailsPage />}
              />
            </Route>

            <Route
              element={<ProtectedRoute permission="GuidedVisits.Create" />}
            >
              <Route path="/guidedTourForm" element={<GuidedTourFormPage />} />
            </Route>

            <Route
              element={<ProtectedRoute permission="GuidedVisits.Reschedule" />}
            >
              <Route
                path="/groupVisits/:id/reprogramar"
                element={<ReprogramGuidedTourPage />}
              />
            </Route>

            <Route
              element={
                <ProtectedRoute permission="SelfGuidedVisits.Reschedule" />
              }
            >
              <Route
                path="/selfGuidedVisits/:id/reprogramar"
                element={<ReprogramSelfGuidedTourPage />}
              />
            </Route>

            <Route
              element={
                <ProtectedRoute
                  permissions={[
                    'GuidedVisitsConfiguration.View',
                    'SelfGuidedVisitsConfiguration.View',
                  ]}
                />
              }
            >
              <Route
                path="/groupVisitConfiguration"
                element={<GroupVisitConfigurationPage />}
              />
            </Route>

            <Route
              element={
                <ProtectedRoute permission="GuidedVisitsConfiguration.View" />
              }
            >
              <Route
                path="/guidedVisitsConfiguration"
                element={<GuidedVisitsConfiguration />}
              />
            </Route>

            <Route
              element={
                <ProtectedRoute permission="SelfGuidedVisitsConfiguration.View" />
              }
            >
              <Route
                path="/selfGuidedVisitsConfiguration"
                element={<SelfGuidedVisitsConfiguration />}
              />
            </Route>

            {/* ====================================== */}
            {/* EVENTOS Y MUESTRAS */}
            {/* ====================================== */}

            {/* Pantalla que reúne eventos y muestras */}
            <Route
              element={
                <ProtectedRoute
                  permissions={['Events.View', 'TemporaryExhibitions.View']}
                />
              }
            >
              <Route
                path="/eventsActivities"
                element={<EventsActivitiesPage />}
              />
            </Route>

            <Route element={<ProtectedRoute permission="Events.Create" />}>
              <Route path="/eventForm" element={<EventFormPage />} />
            </Route>

            <Route element={<ProtectedRoute permission="Events.View" />}>
              <Route path="/event-details/:id" element={<EventDetailsPage />} />
            </Route>

            <Route element={<ProtectedRoute permission="Events.Reschedule" />}>
              <Route
                path="/events/:id/reprogramar"
                element={<ReprogramEventPage />}
              />
            </Route>

            <Route
              element={
                <ProtectedRoute permission="TemporaryExhibitions.View" />
              }
            >
              <Route path="/exhibition" element={<ExhibitionPage />} />
              <Route
                path="/exhibition-details/:id"
                element={<MuestraDetailsPage />}
              />
            </Route>

            <Route
              element={
                <ProtectedRoute permission="TemporaryExhibitions.Create" />
              }
            >
              <Route path="/exhibitions/new" element={<ExhibitionFormPage />} />
            </Route>

            <Route
              element={
                <ProtectedRoute permission="TemporaryExhibitions.Reschedule" />
              }
            >
              <Route
                path="/exhibition-details/:id/reprogramar"
                element={<ReprogramarMuestraPage />}
              />
            </Route>

            {/* ====================================== */}
            {/* PROPUESTAS DE EVENTOS Y MUESTRAS */}
            {/* ====================================== */}

            <Route element={<ProtectedRoute permission="Proposals.View" />}>
              <Route path="/eventProposal" element={<EventProposalPage />} />

              <Route
                path="eventProposal/detalle/:id"
                element={<PropuestaEventoDetallesPage />}
              />

              <Route
                path="eventProposal/detalle-muestra/:id"
                element={<PropuestaMuestraDetallesPage />}
              />
            </Route>

            <Route element={<ProtectedRoute permission="Proposals.Create" />}>
              <Route
                path="/eventProposalForm"
                element={<EventProposalFormPage />}
              />

              <Route
                path="/exhibition-proposal-form"
                element={<ExhibitionProposalFormPage />}
              />
            </Route>

            {/* ====================================== */}
            {/* EDUCACIÓN - ACTIVIDADES EDUCATIVAS */}
            {/* ====================================== */}

            <Route
              element={
                <ProtectedRoute
                  permissions={[
                    'EducationalActivities.View',
                    'GuidedVisits.View',
                  ]}
                />
              }
            >
              <Route path="/education" element={<EducationPage />} />
            </Route>

            <Route
              element={
                <ProtectedRoute permission="EducationalActivities.Create" />
              }
            >
              <Route
                path="/education/activityForm"
                element={<ActividadEducativaFormPage />}
              />
            </Route>

            <Route
              element={
                <ProtectedRoute permission="EducationalActivities.View" />
              }
            >
              <Route
                path="/education/activity-details/:id"
                element={<ActividadEducativaDetailsPage />}
              />
            </Route>

            <Route
              element={
                <ProtectedRoute permission="EducationalActivities.Reschedule" />
              }
            >
              <Route
                path="/education/activities/:id/reprogramar"
                element={<ReprogramActividadEducativaPage />}
              />
            </Route>

            {/* ====================================== */}
            {/* GUÍAS Y DISPONIBILIDAD */}
            {/* ====================================== */}

            <Route element={<ProtectedRoute permission="Guides.View" />}>
              <Route path="/guides" element={<GuidesPage />} />
              <Route path="/guides/:id" element={<GuideDetailsPage />} />
            </Route>

            <Route element={<ProtectedRoute permission="Guides.Create" />}>
              <Route path="/guides/register" element={<RegistrarGuiaPage />} />
            </Route>

            <Route element={<ProtectedRoute permission="Guides.Edit" />}>
              <Route path="/guides/:id/edit" element={<ActualizarGuiaPage />} />
            </Route>

            <Route
              element={
                <ProtectedRoute
                  permissions={[
                    'GuideAbsences.ViewOwn',
                    'GuideAbsences.ViewAll',
                  ]}
                />
              }
            >
              <Route
                path="/guideAvailability"
                element={<GuideAvailabilityPage />}
              />
            </Route>

            <Route
              element={
                <ProtectedRoute
                  permissions={[
                    'GuideAbsences.CreateOwn',
                    'GuideAbsences.CreateAll',
                  ]}
                />
              }
            >
              <Route
                path="/guides/absences/register"
                element={<RegistrarAusenciaGuiaPage />}
              />
            </Route>

            {/* ====================================== */}
            {/* REPORTES */}
            {/* ====================================== */}

            <Route element={<ProtectedRoute permission="Reports.View" />}>
              <Route path="/reports" element={<ReportsPage />} />
              <Route
                path="/reports/groupVisits"
                element={<GroupVisitsReportPage />}
              />

              <Route
                path="/reports/educationalActivities"
                element={<EducationalActivitiesByProjectPage />}
              />
              <Route path="/reports/events" element={<EventReportPage />} />
            </Route>

            {/* ====================================== */}
            {/* CONFIGURACIÓN DEL MUSEO */}
            {/* ====================================== */}

            <Route
              element={<ProtectedRoute permission="MuseumSchedules.View" />}
            >
              <Route path="/museumHours" element={<MuseumHoursPage />} />
            </Route>

            <Route
              element={<ProtectedRoute permission="MuseumClosures.Create" />}
            >
              <Route path="/closyngDayForm" element={<ClosyngFormPage />} />
            </Route>

            {/* ====================================== */}
            {/* SALAS Y RECURSOS */}
            {/* ====================================== */}

            <Route
              element={
                <ProtectedRoute
                  permissions={['Rooms.View', 'Resources.View']}
                />
              }
            >
              <Route
                path="/roomsAndResources"
                element={<RoomsAndResourcesPage />}
              />
            </Route>

            <Route element={<ProtectedRoute permission="Rooms.Create" />}>
              <Route
                path="/roomsAndResources/create-room"
                element={<CreateRoomPage />}
              />
            </Route>

            <Route element={<ProtectedRoute permission="Resources.Create" />}>
              <Route
                path="/roomsAndResources/create-resource"
                element={<CreateResourcePage />}
              />
            </Route>

            {/* ====================================== */}
            {/* ADMINISTRACIÓN DE USUARIOS Y PERSONAL */}
            {/* ====================================== */}

            <Route element={<ProtectedRoute permission="Users.View" />}>
              <Route path="/usersManagement" element={<UserManagementPage />} />

              <Route
                path="/personal-museo/:id"
                element={<PersonalMuseoDetailPage />}
              />
            </Route>

            {/* CREAR USUARIOS */}
            <Route element={<ProtectedRoute permission="Users.Create" />}>
              <Route
                path="/registrarUsuario"
                element={<RegistrarUsuarioPage />}
              />
            </Route>

            <Route element={<ProtectedRoute permission="Users.Edit" />}>
              <Route
                path="/personal-museo/:id/editar"
                element={<EditPersonalMuseoPage />}
              />

              <Route
                path="/personal-museo/:id/cambiar-email"
                element={<CambiarEmailPage />}
              />
            </Route>
          </Route>
        </Route>

        {/* ========================================== */}
        {/* RUTAS PÚBLICAS */}
        {/* ========================================== */}

        <Route path="/login" element={<LoginPage />} />

        <Route path="/acceso-denegado" element={<AccessDeniedPage />} />

        <Route
          path="/confirm-change-email"
          element={<ConfirmChangeEmailPage />}
        />

        <Route path="/confirm-user" element={<ConfirmUser />} />

        {/* FORMULARIOS PÚBLICOS DE PROPUESTAS */}
        <Route
          path="/eventos/formulario/:id"
          element={<CompletarFormularioEventoPage />}
        />

        <Route
          path="/muestras/formulario/:id"
          element={<CompletarMuestraPage />}
        />
      </Routes>
    </BrowserRouter>
  );
};
