import { Box } from '@mui/material';

import ActivitiesByRoomReportPage from '../components/report/reportActivities/ActivitiesbyRoomReport';
import ActivitiesReport from '../components/report/reportActivities/ActivityReport';

export default function ReportsPage() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <ActivitiesReport />
      <ActivitiesByRoomReportPage />
    </Box>
  );
}
