import char01Male from '../assets/images/avatars/char_01_male.jpg';
import char02Female from '../assets/images/avatars/char_02_female.jpg';
import char03Gamer from '../assets/images/avatars/char_03_gamer.jpg';
import char04Creator from '../assets/images/avatars/char_04_creator.jpg';
import char05Programmer from '../assets/images/avatars/char_05_programmer.jpg';
import char06Designer from '../assets/images/avatars/char_06_designer.jpg';
import char07Animator from '../assets/images/avatars/char_07_animator.jpg';
import char08Astronaut from '../assets/images/avatars/char_08_astronaut.jpg';
import char09Cyberpunk from '../assets/images/avatars/char_09_cyberpunk.jpg';
import char10Robot from '../assets/images/avatars/char_10_robot.jpg';
import char11Scientist from '../assets/images/avatars/char_11_scientist.jpg';
import char12Explorer from '../assets/images/avatars/char_12_explorer.jpg';

export interface ProfileCharacter {
  id: string;
  name: string;
  role: string;
  imageSrc: string;
}

export const DEFAULT_PROFILE_CHARACTER_ID = 'char-04';

export const PROFILE_CHARACTERS: ProfileCharacter[] = [
  {
    id: 'char-01',
    name: 'Aero Cyber',
    role: 'Futuristic Male',
    imageSrc: char01Male,
  },
  {
    id: 'char-02',
    name: 'Nova Pulse',
    role: 'Futuristic Female',
    imageSrc: char02Female,
  },
  {
    id: 'char-03',
    name: 'Kira Apex',
    role: 'Pro Gamer',
    imageSrc: char03Gamer,
  },
  {
    id: 'char-04',
    name: 'Zion Holo',
    role: 'Kreator Multimedia',
    imageSrc: char04Creator,
  },
  {
    id: 'char-05',
    name: 'Liam Code',
    role: 'Programmer',
    imageSrc: char05Programmer,
  },
  {
    id: 'char-06',
    name: 'Rina Pixel',
    role: 'Desainer Grafis',
    imageSrc: char06Designer,
  },
  {
    id: 'char-07',
    name: 'Arka Render',
    role: 'Animator 3D',
    imageSrc: char07Animator,
  },
  {
    id: 'char-08',
    name: 'Sora Orbit',
    role: 'Astronaut',
    imageSrc: char08Astronaut,
  },
  {
    id: 'char-09',
    name: 'Vex Neon',
    role: 'Cyberpunk',
    imageSrc: char09Cyberpunk,
  },
  {
    id: 'char-10',
    name: 'Unit-X9',
    role: 'Robot Futuristik',
    imageSrc: char10Robot,
  },
  {
    id: 'char-11',
    name: 'Dr. Elena',
    role: 'Ilmuwan Teknologi',
    imageSrc: char11Scientist,
  },
  {
    id: 'char-12',
    name: 'Vega Star',
    role: 'Explorer Angkasa',
    imageSrc: char12Explorer,
  },
];

export function getProfileCharacterById(id?: string): ProfileCharacter {
  return (
    PROFILE_CHARACTERS.find((item) => item.id === id) ??
    PROFILE_CHARACTERS.find((item) => item.id === DEFAULT_PROFILE_CHARACTER_ID) ??
    PROFILE_CHARACTERS[0]
  );
}
