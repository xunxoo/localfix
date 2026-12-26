import { BLINDSPOT_MODE } from "../../data/blindspotMode";
import { getRankedRegions } from "../../data/regionRanking";
import { getDensityColor, getBlindspotColor } from "../../data/regionColors";
import "./BlindspotRegionRankingCard.css";

function formatValue(region, mode) {

    if (mode === BLINDSPOT_MODE.DENSITY) {
        return `${region.reportCount.toLocaleString()}건`;
    }

    return region.reportRate.toFixed(2);

}

function BlindspotRegionRankingCard({ regions, emptyMessage, mode, selectedRegionKey, onSelect }) {

    if (!regions) {
        return (
            <div className="blindspot-card">
                <h2 className="blindspot-card-title">순위</h2>
                <p className="blindspot-selected-empty">{emptyMessage}</p>
            </div>
        );
    }

    const ranked = getRankedRegions(regions, mode);

    const reportCountValues = Object.values(regions).map(r => r.reportCount);
    const minCount = Math.min(...reportCountValues);
    const maxCount = Math.max(...reportCountValues);

    const reportRateValues = Object.values(regions).map(r => r.reportRate);
    const minRate = Math.min(...reportRateValues);
    const maxRate = Math.max(...reportRateValues);

    return (

        <div className="blindspot-card">

            <h2 className="blindspot-card-title">
                순위
            </h2>

            <ul className="blindspot-ranking-list">

                {ranked.map(region => {

                    const swatchColor = mode === BLINDSPOT_MODE.DENSITY
                        ? getDensityColor(region.reportCount, minCount, maxCount)
                        : getBlindspotColor(region.reportRate, minRate, maxRate);

                    const isSelected = region.name === selectedRegionKey;

                    return (

                        <li key={region.name}>

                            <button
                                type="button"
                                className={
                                    isSelected
                                        ? "blindspot-ranking-row selected"
                                        : "blindspot-ranking-row"
                                }
                                onClick={() => onSelect(region.name)}
                            >

                                <span className="blindspot-ranking-rank mono-figure">
                                    {String(region.rank).padStart(2, "0")}
                                </span>

                                <span
                                    className="blindspot-ranking-swatch"
                                    style={{ background: swatchColor }}
                                />

                                <span className="blindspot-ranking-name">
                                    {region.name}
                                </span>

                                <span className="blindspot-ranking-value mono-figure">
                                    {formatValue(region, mode)}
                                </span>

                            </button>

                        </li>

                    );

                })}

            </ul>

        </div>

    );

}

export default BlindspotRegionRankingCard;
