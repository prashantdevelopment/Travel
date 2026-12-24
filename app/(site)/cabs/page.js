import CabsPage from '@/components/CabsPage';

export const metadata = { title: 'Outstation cabs from Zirakpur and Chandigarh', description: 'One way and round trip cabs from Zirakpur, Chandigarh, Mohali and Panchkula with the fare for every route.' };

export default function Cabs() {
  return <CabsPage title="Cabs from the tricity" text="One way, round trip and daily rides from Zirakpur, Chandigarh, Mohali and Panchkula." trail={[['Cabs']]} />;
}
