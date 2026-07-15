import { getInitial, avColor } from '@/lib/utils';

interface AvatarProps {
  name?: string;
  index?: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeClasses = { sm: 'w-8 h-8 text-sm', md: 'w-10 h-10 text-base', lg: 'w-12 h-12 text-lg', xl: 'w-16 h-16 text-xl' };

export function Avatar({ name, index = 0, size = 'md', className = '' }: AvatarProps) {
  return (
    <div className={`flex items-center justify-center rounded-full bg-gradient-to-br font-display font-bold text-white flex-shrink-0 ${avColor(index)} ${sizeClasses[size]} ${className}`}>
      {getInitial(name)}
    </div>
  );
}
