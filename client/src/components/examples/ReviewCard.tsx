import ReviewCard, { ReviewItem } from '../ReviewCard';
import { User } from 'lucide-react';

export default function ReviewCardExample() {
  return (
    <ReviewCard 
      icon={User} 
      title="About You" 
      onEdit={() => console.log('Edit clicked')}
    >
      <ReviewItem label="Name" value="John Doe" />
      <ReviewItem label="Mobile" value="+91 98765 43210" />
    </ReviewCard>
  );
}
