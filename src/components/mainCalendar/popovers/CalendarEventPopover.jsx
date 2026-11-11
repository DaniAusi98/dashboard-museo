import GuidedVisitPopover from './GuidedVisitPopover';
import SelfGuidedVisitPopover from './SelfGuidedVisitPopover';
import ExternalEventPopover from './ExternalEventPopover';
import EducationalActivityPopover from './EducationalActivityPopover';
import ExhibitionPopover from './ExhibitionPopover';
import SpecialEventPopover from './SpecialEventPopover';

export default function CalendarEventPopover({
  open,
  position,
  activity,
  slot,
  onClose,
}) {
  if (!activity) return null;

  const props = {
    open,
    position,
    activity,
    slot,
    onClose,
  };

  switch (activity.tipoActividad) {
    case 'VisitaGrupalGuiada':
      return <GuidedVisitPopover {...props} />;

    case 'VisitaGrupalAutoguiada':
      return <SelfGuidedVisitPopover {...props} />;

    case 'EventoActividadExterna':
      return <ExternalEventPopover {...props} />;

    case 'ActividadEducativa':
      return <EducationalActivityPopover {...props} />;

    case 'MuestraExposicionTemporal':
      return <ExhibitionPopover {...props} />;

    case 'EventoEspecial':
      return <SpecialEventPopover {...props} />;

    default:
      return null;
  }
}
