import { useCampaignSpread } from '../hooks/useCampaignSpread';
import GraphicBanner from './GraphicBanner';
import LookbookBanner from './LookbookBanner';
import './CampaignSpread.css';

export default function CampaignSpread({ graphicMedia, lookbookMedia, onShopGraphic, onExploreLookbook }) {
  const spreadRef = useCampaignSpread();

  return (
    <div className="campaign-spread" ref={spreadRef}>
      <GraphicBanner graphicMedia={graphicMedia} onShopGraphic={onShopGraphic} />
      <div className="campaign-spread__seam" data-campaign-seam aria-hidden="true" />
      <LookbookBanner lookbookMedia={lookbookMedia} onExploreLookbook={onExploreLookbook} />
    </div>
  );
}
