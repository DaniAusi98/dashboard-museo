import GuidedGroupVisitPopover from './GuidedGroupVisitPopover';
import SelfGuidedGroupVisitPopover from './SelfGuidedGroupVisitPopover';

export default function GroupVisitsCalendarPopover({
  open,
  position,
  visit,
  onClose,
}) {
  if (!visit) return null;

  const props = {
    open,
    position,
    visit,
    onClose,
  };

  switch (visit.tipoActividad) {
    case 'VisitaGrupalGuiada':
      return <GuidedGroupVisitPopover {...props} />;

    case 'VisitaGrupalAutoguiada':
      return <SelfGuidedGroupVisitPopover {...props} />;

    default:
      return null;
  }
}
