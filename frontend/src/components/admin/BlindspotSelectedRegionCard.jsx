import { BLINDSPOT_MODE } from "../../data/blindspotMode";
import { getRankedRegions } from "../../data/regionRanking";
import { BLINDSPOT_LIGHT_HEX, BLINDSPOT_DARK_HEX } from "../../data/regionColors";
import "./BlindspotSelectedRegionCard.css";

function buildStatusLine(region, mode, rank, totalCount) {

    if (mode === BLINDSPOT_MODE.DENSITY) {
        return `신고 밀집도 기준 ${totalCount}개 시군구 중 ${rank}위입니다.`;
    }

    return region.isBlindspot
        ? "인구 대비 신고율이 하위 30%에 속하는 사각지대입니다."
        : "신고율이 양호한 수준으로, 사각지대에 해당하지 않습니다.";

}

function BlindspotSelectedRegionCard({ regions, emptyMessage, selectedRegionKey, mode }) {

    const region = regions && selectedRegionKey ? regions[selectedRegionKey] : null;

    const ranked = regions ? getRankedRegions(regions, mode) : [];
    const rankedEntry = ranked.find(r => r.name === selectedRegionKey);

    return (

        <div className="blindspot-card">

            <h2 className="blindspot-card-title">
                선택한 지역
            </h2>

            {!region && (
                <p className="blindspot-selected-empty">
                    {regions
                        ? "지도에서 시군을 클릭하거나, 아래 순위 목록에서 지역을 선택하세요."
                        : emptyMessage}
                </p>
            )}

            {region && (

                <div className="blindspot-selected">

                    <div className="blindspot-selected-header">

                        <span className="blindspot-selected-name">
                            {region.name}
                        </span>

                        <span
                            className={
                                region.isBlindspot
                                    ? "blindspot-badge blindspot"
                                    : "blindspot-badge normal"
                            }
                            style={
                                region.isBlindspot
                                    ? {
                                        "--blindspot-badge-bg": BLINDSPOT_LIGHT_HEX,
                                        "--blindspot-badge-text": BLINDSPOT_DARK_HEX
                                    }
                                    : undefined
                            }
                        >
                            {region.isBlindspot ? "⚠ 신고 사각지대" : "양호"}
                        </span>

                    </div>

                    <dl className="blindspot-selected-stats">

                        <div className="blindspot-stat">
                            <dt>인구</dt>
                            <dd className="mono-figure">
                                {region.population.toLocaleString()}명
                            </dd>
                        </div>

                        <div className="blindspot-stat">
                            <dt>신고 건수</dt>
                            <dd className="mono-figure">
                                {region.reportCount.toLocaleString()}건
                            </dd>
                        </div>

                        <div className="blindspot-stat">
                            <dt>만 명당 신고율</dt>
                            <dd className="mono-figure">
                                {region.reportRate.toFixed(2)}
                            </dd>
                        </div>

                        <div className="blindspot-stat">
                            <dt>순위</dt>
                            <dd className="mono-figure">
                                {rankedEntry
                                    ? `${rankedEntry.rank}/${rankedEntry.totalCount}위`
                                    : "-"}
                            </dd>
                        </div>

                    </dl>

                    <p className="blindspot-selected-status">
                        {buildStatusLine(
                            region,
                            mode,
                            rankedEntry ? rankedEntry.rank : "-",
                            rankedEntry ? rankedEntry.totalCount : ranked.length
                        )}
                    </p>

                </div>

            )}

        </div>

    );

}

export default BlindspotSelectedRegionCard;
