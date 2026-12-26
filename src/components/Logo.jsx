import { profile } from '@/content/profile';
import { okina } from './RevealText';

export default function Logo({ className }) {
  return <span className={className}>{okina(profile.name)}</span>;
}
