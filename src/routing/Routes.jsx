import { BrowserRouter, Routes, Route } from 'react-router-dom';

import DashboardLayout from '../layout/Layout';

import MainCalendarPage from '../pages/MainCalendarPage';

import GroupVisitsPage from '../pages/GroupVisitsPage';
import EventsActivitiesPage from '../pages/EventsActivitiesPage';
import EducationPage from '../pages/EducationPage';
import EventPage from '../pages/EventPage';
import ReportsPage from '../pages/ReportsPage';
import GroupVisitsReportPage from '../pages/GroupVisitsReportPage';
import { LoginPage } from '../pages/LoginPage';
import EventReportPage from '../pages/EventReportPage';
import GuideAvailabilityPage from '../pages/GuideAvailabilityPage';
import GroupVisitDetailsPage from '../pages/GroupVisitDetailsPage';
import EventDetailsPage from '../pages/EventDetailsPage';
import SelfGuidedDetailsPage from '../pages/SelfGuidedDetailsPage';
import RegisterStaffPage from '../pages/RegisterStaffPage';
import MuseumHoursPage from '../pages/MuseumHoursPage';
import ClosyngFormPage from '../pages/ClosyngDayFormPage';
import GroupVisitConfigurationPage from '../pages/GroupVisitConfigurationPage';
import EventProposalPage from '../pages/EventProposalPage';
import ExhibitionProposalFormPage from '../pages/ExhibitionProposalFormPage';
import EventProposalFormPage from '../pages/EventProposalFormPage';
import ActividadEducativaDetailsPage from '../pages/ActividadEducativaDetailsPage';
import MuestraDetailsPage from '../pages/DetallesMuestraPage';
import GuideDetailsPage from '../pages/GuiaDetailsPage';
import RegistrarAusenciaGuiaPage from '../pages/RegistrarAusenciaGuiaPage';
import ReprogramGuidedTourPage from '../pages/ReprogramGuidedTourPage';
import ReprogramSelfGuidedTourPage from '../pages/ReprogramSelfGuidedTourPage';
import ReprogramarMuestraPage from '../pages/ReprogramarMuestraPage';

import RegistrarGuiaPage from '../pages/RegistrarGuiaPage';
import ActualizarGuiaPage from '../pages/ActualizarGuiaPage';

import CompletarFormularioEventoPage from '../pages/CompletarFormularioEventoPage';
import CompletarMuestraPage from '../pages/CompletarMuestraPage';
import ActividadEducativaFormPage from '../pages/ActividadEducativaFormPage';
import ExhibitionPage from '../pages/ExhibitionPage';
import GuidesPage from '../pages/GuidesPage';
import ExhibitionFormPage from '../pages/ExhibitionFormPage';
import { GuidedTourFormPage } from '../pages/GuidedTourFormPage';
import ReprogramActividadEducativaPage from '../pages/ReprogramarActividadEducativaPage';
import ReprogramEventPage from '../pages/ReprogramEventPage';

export const RoutesApp = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<MainCalendarPage />} />
          <Route path="/login" element={<LoginPage />} />

          <Route path="/groupVisits" element={<GroupVisitsPage />} />
          <Route
            path="/groupVisits/:id/reprogramar"
            element={<ReprogramGuidedTourPage />}
          />
          <Route
            path="/education/activities/:id/reprogramar"
            element={<ReprogramActividadEducativaPage />}
          />
          <Route
            path="/selfGuidedVisits/:id/reprogramar"
            element={<ReprogramSelfGuidedTourPage />}
          />
          <Route path="/eventsActivities" element={<EventsActivitiesPage />} />

          <Route path="/event-details/:id" element={<EventDetailsPage />} />
          <Route
            path="/exhibition-details/:id"
            element={<MuestraDetailsPage />}
          />

          <Route
            path="/events/:id/reprogramar"
            element={<ReprogramEventPage />}
          />
          <Route
            path="/exhibition-details/:id/reprogramar"
            element={<ReprogramarMuestraPage />}
          />
          <Route path="/eventProposal" element={<EventProposalPage />} />
          <Route path="/exhibitions/new" element={<ExhibitionFormPage />} />
          <Route
            path="/eventProposalForm"
            element={<EventProposalFormPage />}
          />
          <Route path="/guidedTourForm" element={<GuidedTourFormPage />} />
          <Route
            path="/exhibition-proposal-form"
            element={<ExhibitionProposalFormPage />}
          />
          <Route path="/exhibition" element={<ExhibitionPage />} />

          {/* Educación */}
          <Route path="/education" element={<EducationPage />} />
          <Route
            path="/education/activityForm"
            element={<ActividadEducativaFormPage />}
          />
          <Route path="/guides/register" element={<RegistrarGuiaPage />} />

          <Route path="/guides" element={<GuidesPage />} />
          <Route path="/guides/:id/edit" element={<ActualizarGuiaPage />} />
          <Route
            path="/guides/absences/register"
            element={<RegistrarAusenciaGuiaPage />}
          />

          <Route
            path="/education/activity-details/:id"
            element={<ActividadEducativaDetailsPage />}
          />
          <Route
            path="/guideAvailability"
            element={<GuideAvailabilityPage />}
          />
          <Route path="/guides/:id" element={<GuideDetailsPage />} />
          <Route
            path="/groupVisitConfiguration"
            element={<GroupVisitConfigurationPage />}
          />

          <Route path="/eventForm" element={<EventPage />} />

          {/* Reportes */}
          <Route path="/reports" element={<ReportsPage />} />
          <Route
            path="/reports/groupVisits"
            element={<GroupVisitsReportPage />}
          />
          <Route path="/reports/events" element={<EventReportPage />} />

          {/* Detalles de visitas */}
          <Route path="/groupVisits/:id" element={<GroupVisitDetailsPage />} />
          <Route
            path="/selfGuidedVisits/:id"
            element={<SelfGuidedDetailsPage />}
          />

          {/* Configuración del museo */}
          <Route path="/museumHours" element={<MuseumHoursPage />} />
          <Route path="/closyngDayForm" element={<ClosyngFormPage />} />

          {/* Usuarios */}
          <Route path="/registerStaff" element={<RegisterStaffPage />} />
        </Route>
        {/* FUERA DEL LAYOUT */}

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
