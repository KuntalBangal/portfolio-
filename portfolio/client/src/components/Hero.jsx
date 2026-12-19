import DesignImage from './DesignImage.jsx';
import EarthBackground from './EarthBackground.jsx';
import PortraitCard from './PortraitCard.jsx';
import myPhoto from '../me.jpg';
export default function Hero({ content, theme }) {
  const { quote } = content;
  return (
    <>
      <style>{`
        @media (max-width:699px){.idc{display:none!important}}
        @media (min-width:700px){.portrait-mobile{display:none!important}}
      `}</style>
      <div className="intro">
        <div className="intro-text">
          <p className="eyebrow">{content.eyebrow}</p>
          <h1>
            <span>{content.greeting}</span>
            <em>{content.name}.</em>
          </h1>
          <p className="bio">{content.bio}</p>
          <a className="button" href="#work">View my work <span aria-hidden="true">↗</span></a>
        </div>
        <figure className="portrait portrait-mobile">
          <div className="portrait-stage">
            <EarthBackground theme={theme} />
            <div className="portrait-frame">
              <DesignImage className="portrait-photo" src="/design/portrait.png" alt={`Portrait of ${content.name}`} />
            </div>
          </div>
          <figcaption className="mono">
            <span>{content.portraitCaption}</span>
            <span className="accent">{content.portraitStatus}</span>
          </figcaption>
        </figure>
        <PortraitCard theme={theme} photo={myPhoto} name={content.name}>
          <EarthBackground theme={theme} />
        </PortraitCard>
      </div>

      <div className="quote-row">
        <figure className="quote-card">
          <p className="quote-label mono accent">
            <DesignImage className="quote-dot" src={`/design/dot-${theme}.svg`} />
            DAILY QUOTATION
          </p>
          <blockquote>“{quote.text}”</blockquote>
          <figcaption className="mono">{quote.credit}</figcaption>
        </figure>
      </div>

      <div className="hero-footer mono">
        <span>01 / INTRODUCTION</span>
        <span>{theme.toUpperCase()} MODE</span>
      </div>
    </>
  );
}