import { useState } from 'react';

// Shows an image exported from Figma. If the file has not been downloaded yet
// (`npm run assets`), the wrapper gets `is-missing` and CSS draws a plain stand-in.
function Inner({ className, src, tablet, mobile, alt = '' }) {
  const [missing, setMissing] = useState(false);
  return (
    <span className={`design-image ${className}${missing ? ' is-missing' : ''}`}>
      <picture>
        {mobile && <source media="(max-width: 699px)" srcSet={mobile} />}
        {tablet && <source media="(max-width: 1199px)" srcSet={tablet} />}
        <img src={src} alt={alt} onError={() => setMissing(true)} />
      </picture>
    </span>
  );
}

export default function DesignImage(props) {
  return <Inner key={props.src} {...props} />;
}
