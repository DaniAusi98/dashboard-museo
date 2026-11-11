import GuideScheduleCalendar from '../components/education/guideavailability/GuideScheduleCalendar';
import FormularioAusenciaGuia from '../components/education/guideavailability/AbsencesForm';
import GuideAbsencesList from '../components/education/guideavailability/GuideAbsencesList';

export default function GuideAvailabilityPage() {
  return (
    <>
      <GuideScheduleCalendar />
      <FormularioAusenciaGuia />
      <GuideAbsencesList />
    </>
  );
}
