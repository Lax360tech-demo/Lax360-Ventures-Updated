import { PageShell } from '../components/common/MotionPrimitives';
import InteractiveServicesSection from '../components/services/InteractiveServicesSection';

export default function Services() {
  return (
    <PageShell>
      <InteractiveServicesSection isOverview={false} />
    </PageShell>
  );
}
