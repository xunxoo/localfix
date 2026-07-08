import { BLINDSPOT_MODE } from "../../data/blindspotMode";
import { DENSITY_SCALE, BLINDSPOT_SCALE } from "../../data/regionColors";
import "./BlindspotLegend.css";

const LEGEND_CONFIG = {
    [BLINDSPOT_MODE.DENSITY]: {
        scale: DENSITY_SCALE,
        leftLabel: "신고 적음",
        rightLabel: "신고 많음"
    },
    [BLINDSPOT_MODE.BLINDSPOT]: {
        scale: BLINDSPOT_SCALE,
        leftLabel: "사각지대 아님",
        rightLabel: "사각지대 심함"
    }
};

function BlindspotLegend({ mode }) {

    const { scale, leftLabel, rightLabel } = LEGEND_CONFIG[mode];

    return (

        <div className="blindspot-legend">

            <span className="blindspot-legend-label">
                {leftLabel}
            </span>

            <div
                className="blindspot-legend-bar"
                style={{ background: `linear-gradient(to right, ${scale.join(", ")})` }}
            />

            <span className="blindspot-legend-label">
                {rightLabel}
            </span>

        </div>

    );

}

export default BlindspotLegend;
