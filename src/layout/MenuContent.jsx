import { NavLink, useLocation } from 'react-router-dom';

import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';

import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import EventRoundedIcon from '@mui/icons-material/EventRounded';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';
import AssessmentRoundedIcon from '@mui/icons-material/AssessmentRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';

import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded';

import MeetingRoomRoundedIcon from '@mui/icons-material/MeetingRoomRounded';
import ManageAccountsRoundedIcon from '@mui/icons-material/ManageAccountsRounded';
import { useAuth } from '../auth/AuthContext';

const mainListItems = [
  {
    text: 'Calendario General',
    path: '/',
    icon: <CalendarMonthRoundedIcon />,
  },
  {
    text: 'Visitas Grupales',
    path: '/groupVisits',
    icon: <GroupsRoundedIcon />,
    permissions: ['GuidedVisits.View', 'SelfGuidedVisits.View'],
  },
  {
    text: 'Eventos y Actividades',
    path: '/eventsActivities',
    icon: <EventRoundedIcon />,
    permissions: ['Events.View', 'TemporaryExhibitions.View'],
  },
  {
    text: 'Educación',
    path: '/education',
    icon: <SchoolRoundedIcon />,
    permissions: ['EducationalActivities.View', 'GuidedVisits.View'],
  },

  {
    text: 'Propuestas de eventos',
    path: '/eventProposal',
    icon: <DescriptionRoundedIcon />,
    permissions: ['Proposals.View'],
  },

  {
    text: 'Reportes',
    path: '/reports',
    icon: <AssessmentRoundedIcon />,
    permissions: ['Reports.View'],
  },
];

const educationListItems = [
  {
    text: 'Actividades educativas',
    path: '/education',
    icon: <SchoolRoundedIcon />,
    permissions: ['EducationalActivities.View'],
  },
  {
    text: 'Guías',
    path: '/guides',
    icon: <GroupsRoundedIcon />,
    permissions: ['Guides.View'],
  },
  {
    text: 'Disponibilidad de guías',
    path: '/guideAvailability',
    icon: <CalendarMonthRoundedIcon />,
    permissions: ['GuideAbsences.ViewAll', 'GuideAbsences.ViewOwn'],
  },
];

const scheduleConfigurationListItems = [
  {
    text: 'Horarios de apertura del museo',
    path: '/museumHours',
    icon: <ScheduleRoundedIcon />,
    permissions: ['MuseumSchedules.View'],
  },
  {
    text: 'Configuración de visitas guiadas',
    path: '/guidedVisitsConfiguration',
    icon: <SettingsRoundedIcon />,
    permissions: ['GuidedVisitsConfiguration.View'],
  },
  {
    text: 'Configuración de visitas autoguiadas',
    path: '/selfGuidedVisitsConfiguration',
    icon: <SettingsRoundedIcon />,
    permissions: ['SelfGuidedVisitsConfiguration.View'],
  },
];

const eventsListItems = [
  {
    text: 'Eventos',
    path: '/eventsActivities',
    icon: <EventRoundedIcon />,
    permissions: ['Events.View'],
  },
  {
    text: 'Muestras y Exhibiciones Temporales',
    path: '/exhibition',
    icon: <EventRoundedIcon />,
    permissions: ['TemporaryExhibitions.View'],
  },
  {
    text: 'Propuestas de eventos',
    path: '/eventProposal',
    icon: <DescriptionRoundedIcon />,
    permissions: ['Proposals.View'],
  },
];

const secondaryListItems = [
  {
    text: 'Salas y Recursos',
    path: '/roomsAndResources',
    icon: <MeetingRoomRoundedIcon />,
    permissions: ['Rooms.View', 'Resources.View'],
  },
  {
    text: 'Configuración de horarios y disponibilidad',
    path: '/museumHours',
    icon: <ScheduleRoundedIcon />,
    permissions: [
      'MuseumSchedules.View',
      'GuidedVisitsConfiguration.View',
      'SelfGuidedVisitsConfiguration.View',
    ],
  },
  {
    text: 'Administración de usuarios',
    path: '/usersManagement',
    icon: <ManageAccountsRoundedIcon />,
    permissions: ['Users.View'],
  },
];

const reportsListItems = [
  {
    text: 'Reporte Actividades',
    path: '/reports',
    icon: <GroupsRoundedIcon />,
    permissions: ['Reports.View'],
  },
  {
    text: 'Visitas Grupales',
    path: '/reports/groupVisits',
    icon: <GroupsRoundedIcon />,
    permissions: ['Reports.View'],
  },
  {
    text: 'Eventos',
    path: '/reports/events',
    icon: <EventRoundedIcon />,
    permissions: ['Reports.View'],
  },
  {
    text: 'Actividades Educativas',
    path: '/reports/educationalActivities',
    icon: <SchoolRoundedIcon />,
    permissions: ['Reports.View'],
  },
];

export default function MenuContent({ onNavigate }) {
  const location = useLocation();
  const { hasPermission } = useAuth();

  // Un elemento sin permisos configurados es visible para todos.
  const filterByPermissions = (items) =>
    items.filter(
      (item) =>
        !item.permissions ||
        item.permissions.some((permission) => hasPermission(permission))
    );

  const isReportsMenu = location.pathname.startsWith('/reports');

  const isScheduleConfigurationMenu =
    location.pathname.startsWith('/museumHours') ||
    location.pathname.startsWith('/guidedVisitsConfiguration') ||
    location.pathname.startsWith('/selfGuidedVisitsConfiguration') ||
    location.pathname.startsWith('/groupVisitConfiguration');

  const isEducationMenu =
    location.pathname.startsWith('/education') ||
    location.pathname.startsWith('/guides') ||
    location.pathname.startsWith('/guideAvailability');

  const isEventsMenu =
    location.pathname.startsWith('/eventsActivities') ||
    location.pathname.startsWith('/eventProposal') ||
    location.pathname.startsWith('/eventsCalendar') ||
    location.pathname.startsWith('/exhibition') ||
    location.pathname.startsWith('/eventos');

  const currentList = isReportsMenu
    ? reportsListItems
    : isScheduleConfigurationMenu
      ? scheduleConfigurationListItems
      : isEducationMenu
        ? educationListItems
        : isEventsMenu
          ? eventsListItems
          : mainListItems;

  const listItems = filterByPermissions(currentList);
  const secondaryItems = filterByPermissions(secondaryListItems).filter(
    (item) =>
      !isScheduleConfigurationMenu ||
      item.text !== 'Configuración de horarios y disponibilidad'
  );

  const isSubMenu =
    isReportsMenu ||
    isScheduleConfigurationMenu ||
    isEducationMenu ||
    isEventsMenu;

  const configurationPath = hasPermission('MuseumSchedules.View')
    ? '/museumHours'
    : hasPermission('GuidedVisitsConfiguration.View')
      ? '/guidedVisitsConfiguration'
      : '/selfGuidedVisitsConfiguration';

  return (
    <Stack
      sx={{
        flexGrow: 1,
        p: 1,
        justifyContent: 'space-between',
      }}
    >
      <List dense>
        {isSubMenu && (
          <ListItem disablePadding sx={{ display: 'block' }}>
            <ListItemButton component={NavLink} to="/" onClick={onNavigate}>
              <ListItemIcon>
                <ArrowBackRoundedIcon />
              </ListItemIcon>
              <ListItemText primary="Volver" />
            </ListItemButton>
          </ListItem>
        )}

        {listItems.map((item) => (
          <ListItem key={item.text} disablePadding sx={{ display: 'block' }}>
            <ListItemButton
              component={NavLink}
              to={
                item.text === 'Configuración de horarios y disponibilidad'
                  ? configurationPath
                  : item.path
              }
              onClick={onNavigate}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      <List dense>
        {secondaryItems.map((item) => (
          <ListItem key={item.text} disablePadding sx={{ display: 'block' }}>
            <ListItemButton
              component={NavLink}
              to={item.path}
              onClick={onNavigate}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Stack>
  );
}
