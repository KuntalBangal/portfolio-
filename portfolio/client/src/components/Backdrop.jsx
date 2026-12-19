import DesignImage from './DesignImage.jsx';
import EarthBackground from './EarthBackground.jsx';

export default function Backdrop({ theme }) {
  const ring = (which, size) => `/design/ring-${which}-${size}-${theme}.svg`;
  return (
    <div className="backdrop" aria-hidden="true">
      <div className="canvas">
        <EarthBackground theme={theme} />
        {['outer', 'inner'].map((which) => (
          <DesignImage
            key={which}
            className={`ring ring-${which}`}
            src={ring(which, 'desktop')}
            tablet={ring(which, 'tablet')}
            mobile={ring(which, 'mobile')}
          />
        ))}
      </div>
    </div>
  );
}