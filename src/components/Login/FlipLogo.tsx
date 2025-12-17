import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import animationData from '../../assets/images/ApiIcontwo.png';
import logo from "../../assets/images/sun.png";

const FlipLogo = () => {
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsFlipped(prev => !prev);
    }, 5000); // Flip every 2 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="perspective-1000 w-20 h-20">
      <motion.div
        className="relative w-full h-full preserve-3d"
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{
          duration: 0.6,
          ease: "easeInOut"
        }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Front Side (Logo) */}
        <div 
          className="absolute w-full h-full backface-hidden bg-transparent"
          style={{ 
            backfaceVisibility: 'hidden',
            transform: 'rotateY(0deg) translateZ(1px)'
          }}
        >
          <img 
            src={logo} 
            alt="Company Logo" 
            className="w-full h-full object-contain bg-none" 
          />
        </div>
        
        {/* Back Side (Animation) */}
        <div 
          className="absolute w-full h-full backface-hidden bg-transparent"
          style={{ 
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg) translateZ(1px)'
          }}
        >
          <img 
            src={animationData} 
            alt="Loading Animation"
            className="w-full h-full object-contain bg-none"
          />
        </div>
      </motion.div>
    </div>
  );
};

export default FlipLogo;