
import React from 'react';
import { LucideProps } from 'lucide-react';

interface IconProps {
  icon: React.ElementType;
}

const Icon: React.FC<IconProps & LucideProps> = ({ icon: IconComponent, ...props }) => {
  return <IconComponent {...props} />;
};

export default Icon;
