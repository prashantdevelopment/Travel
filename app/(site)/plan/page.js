import Planner from '@/components/Planner';

export const metadata = { title: 'Plan a trip', description: 'Choose the places, dates, people, car, hotel and budget. We send back a plan and one price.' };

export default async function Plan({ searchParams }) {
  const { step, package: packageId } = await searchParams;
  return <Planner step={Math.min(5, Math.max(1, parseInt(step, 10) || 1))} packageId={packageId} />;
}
