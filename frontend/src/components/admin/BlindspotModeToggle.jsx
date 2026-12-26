import { BLINDSPOT_MODE } from "../../data/blindspotMode";
import { DENSITY_TAB_ACTIVE_HEX, BLINDSPOT_TAB_ACTIVE_HEX } from "../../data/regionColors";
import "./BlindspotModeToggle.css";

const MODE_DESCRIPTION = {
    [BLINDSPOT_MODE.DENSITY]: "색이 진할수록 신고가 많은 지역 — 대개 인구 많은 도시",
    [BLINDSPOT_MODE.BLINDSPOT]: "색이 진할수록 인구 대비 신고가 적은 사각지대 — 대개 고령·농촌 지역"
};

function BlindspotModeToggle({ mode, onModeChange }) {

    return (

        <div className="blindspot-toggle">

            <div className="blindspot-toggle-buttons">

                <button
                    type="button"
                    className={
                        mode === BLINDSPOT_MODE.DENSITY
                            ? "blindspot-toggle-btn active"
                            : "blindspot-toggle-btn"
                    }
                    style={{ "--toggle-active-color": DENSITY_TAB_ACTIVE_HEX }}
                    onClick={() => onModeChange(BLINDSPOT_MODE.DENSITY)}
                >
                    신고 밀집도
                </button>

                <button
                    type="button"
                    className={
                        mode === BLINDSPOT_MODE.BLINDSPOT
                            ? "blindspot-toggle-btn active"
                            : "blindspot-toggle-btn"
                    }
                    style={{ "--toggle-active-color": BLINDSPOT_TAB_ACTIVE_HEX }}
                    onClick={() => onModeChange(BLINDSPOT_MODE.BLINDSPOT)}
                >
                    신고 사각지대
                </button>

            </div>

            <p className="blindspot-toggle-description">
                {MODE_DESCRIPTION[mode]}
            </p>

        </div>

    );

}

export default BlindspotModeToggle;
