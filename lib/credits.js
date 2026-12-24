// Photos whose licence asks for the author's name. Every other photo is CC0, public domain or from the
// client. Remove a line when its photo is replaced; when the list is empty, delete /credits too (plan R5).
const commons = 'https://commons.wikimedia.org/wiki/File:';

export const photoCredits = [
  { label: 'Shimla', pic: 'shimla', author: 'Ryan from Toronto, Canada', license: 'CC BY 2.0', source: `${commons}Shimla_town_(5726333362).jpg` },
  { label: 'India Gate, Delhi', pic: 'delhi', author: 'Vyacheslav Argenberg', license: 'CC BY 4.0', source: `${commons}Delhi,_India,_India_Gate.jpg` },
  { label: 'Parvati Valley', pic: 'kasol', author: 'Methemfetamine', license: 'CC BY 3.0', source: `${commons}Parvati_Valley_from_Ratocha_Village.jpg` },
  { label: 'Kasol milestone', pic: 'milestone', author: 'Pinakpani', license: 'CC BY 4.0', source: `${commons}Milestone_of_Kasol,_Himachal_Pradesh.jpg` },
  { label: 'Toyota Innova Crysta', pic: 'car-innova', author: 'Premnath Kudva', license: 'CC BY-SA 4.0', source: `${commons}Toyota_Innova_Crysta_2.4_Z_front_right.jpg` },
  { label: 'Toyota Innova Hycross', pic: 'car-hycross', author: 'Ethan Llamas', license: 'CC BY-SA 4.0', source: `${commons}Toyota_Zenix_2.0_V_Silver_Metallic.jpg` },
  { label: 'Toyota Etios', pic: 'car-etios', author: 'Lingeswaran Marimuthukumar', license: 'CC BY 2.0', source: `${commons}Toyota_Etios_top_left_front.jpg` },
  { label: 'Swift Dzire', pic: 'car-dzire', author: 'Biswarup Ganguly', license: 'CC BY 3.0', source: `${commons}Maruti_Suzuki_Dzire_VXi_VVT_(front).JPG` },
  { label: 'Tempo Traveller', pic: 'car-tempo', author: 'Yann Forget', license: 'CC BY-SA 3.0', source: `${commons}Force_Traveller,_Leh-Manali_Highway.jpg` },
];
