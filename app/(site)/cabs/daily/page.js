import CabsPage from '@/components/CabsPage';

export const metadata = { title: 'Daily pick and drop in Chandigarh tricity', description: 'Regular rides to office or college across Chandigarh, Mohali, Panchkula and Zirakpur.' };

export default function Daily() {
  return <CabsPage daily title="Daily pick and drop" text="Regular rides to office, college or anywhere across Chandigarh, Mohali, Panchkula and Zirakpur." trail={[['Cabs', '/cabs'], ['Daily rides']]} />;
}
